import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  AnswerRecord,
  BADGES,
  QUIZ_CONFIG,
  dayKey,
  levelForXp,
  missionsForDate,
  nextStreak,
  scoreQuiz,
  shuffle,
} from "@mqr/shared";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, CurrentUser, SupabaseJwtGuard } from "../auth/auth";

const MADRASAH_TOPICS = ["hijaiyah", "quran"];
const MASJID_TOPICS = ["wudhu", "shalat"];

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Serves 20 random questions for a topic and opens a session.
   * The payload includes correctIndex + explanation so the client can give
   * instant Kahoot-style feedback within the 10s timer even on slow
   * networks; the server independently re-scores on submit and is the only
   * writer of XP/stars.
   */
  async startQuiz(userId: string, topicId: string) {
    const topic = await this.prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) throw new NotFoundException("Topik tidak ditemukan");

    const all = await this.prisma.question.findMany({ where: { topicId } });
    const picked = shuffle(all).slice(0, QUIZ_CONFIG.questionsPerQuiz);

    const session = await this.prisma.quizSession.create({
      data: {
        userId,
        topicId,
        questionIds: picked.map((q) => q.id),
      },
    });

    return {
      sessionId: session.id,
      topic: { id: topic.id, name: topic.name, emoji: topic.emoji },
      config: QUIZ_CONFIG,
      questions: picked.map((q) => ({
        id: q.id,
        text: q.text,
        image: q.image,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      })),
    };
  }

  async submit(userId: string, dto: { sessionId: string; answers: AnswerRecord[] }) {
    if (!dto?.sessionId || !Array.isArray(dto.answers)) {
      throw new BadRequestException("sessionId dan answers wajib diisi");
    }
    const session = await this.prisma.quizSession.findUnique({
      where: { id: dto.sessionId },
    });
    if (!session || session.userId !== userId) {
      throw new NotFoundException("Sesi kuis tidak ditemukan");
    }
    if (session.submitted) {
      throw new BadRequestException("Sesi sudah dinilai");
    }

    const questionIds = session.questionIds as string[];
    const questions = await this.prisma.question.findMany({
      where: { id: { in: questionIds } },
    });
    const byId = new Map(questions.map((q) => [q.id, q]));

    // Score in served order; stop after the 3rd wrong (hearts exhausted).
    const scored: { correct: boolean }[] = [];
    let wrong = 0;
    for (const qid of questionIds) {
      const answer = dto.answers.find((a) => a.questionId === qid);
      if (!answer) break; // unanswered tail (quit or hearts ran out)
      const q = byId.get(qid);
      const correct =
        !!q && !answer.timedOut && answer.answerIndex === q.correctIndex;
      scored.push({ correct });
      if (!correct) {
        wrong += 1;
        if (wrong >= QUIZ_CONFIG.hearts) break;
      }
    }

    const result = scoreQuiz(scored, questionIds.length);
    const today = dayKey(new Date());

    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const levelBefore = levelForXp(user.xp);
    const streak = nextStreak(user.lastPlayedDay, today, user.streak);
    const xpAfter = user.xp + result.xpEarned;
    const levelAfter = levelForXp(xpAfter);

    await this.prisma.$transaction([
      this.prisma.quizSession.update({
        where: { id: session.id },
        data: {
          submitted: true,
          submittedAt: new Date(),
          score: result.correctCount,
          xpEarned: result.xpEarned,
          starsEarned: result.starsEarned,
          maxCombo: result.maxCombo,
          heartsLeft: result.heartsLeft,
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          xp: xpAfter,
          stars: user.stars + result.starsEarned,
          streak,
          lastPlayedDay: today,
          quizzesPlayed: { increment: 1 },
          totalCorrect: { increment: result.correctCount },
          totalAnswered: { increment: result.answeredCount },
          bestCombo: Math.max(user.bestCombo, result.maxCombo),
          perfectQuizzes: { increment: result.perfect ? 1 : 0 },
        },
      }),
    ]);

    const missionTicks = await this.tickMissions(userId, today, result);
    const newBadges = await this.checkBadges(userId, session.topicId, result, {
      streak,
      level: levelAfter.level,
    });

    return {
      ...result,
      streak,
      totalXp: xpAfter,
      level: levelAfter.level,
      levelName: levelAfter.name,
      levelUp: levelAfter.level > levelBefore.level ? levelAfter : null,
      newBadges,
      missionTicks,
    };
  }

  private async tickMissions(
    userId: string,
    day: string,
    result: {
      correctCount: number;
      maxCombo: number;
      heartsLeft: number;
      answeredCount: number;
      totalQuestions: number;
    }
  ) {
    const missions = missionsForDate(new Date());
    const ticks: { missionId: string; progress: number; target: number; completed: boolean }[] = [];

    for (const m of missions) {
      let delta = 0;
      let absolute: number | null = null;
      if (m.type === "play_quizzes") delta = 1;
      if (m.type === "correct_answers") delta = result.correctCount;
      if (m.type === "reach_combo") absolute = result.maxCombo;
      if (
        m.type === "no_heart_lost" &&
        result.heartsLeft === QUIZ_CONFIG.hearts &&
        result.answeredCount === result.totalQuestions
      ) {
        delta = 1;
      }

      const existing = await this.prisma.userMission.upsert({
        where: { userId_missionId_day: { userId, missionId: m.id, day } },
        create: { userId, missionId: m.id, day, progress: 0 },
        update: {},
      });
      const progress =
        absolute !== null
          ? Math.max(existing.progress, absolute)
          : Math.min(m.target, existing.progress + delta);
      if (progress !== existing.progress) {
        await this.prisma.userMission.update({
          where: { id: existing.id },
          data: { progress },
        });
      }
      ticks.push({
        missionId: m.id,
        progress,
        target: m.target,
        completed: progress >= m.target,
      });
    }
    return ticks;
  }

  private async checkBadges(
    userId: string,
    topicId: string,
    result: { correctCount: number },
    ctx: { streak: number; level: number }
  ) {
    const unlocked: string[] = [];
    const has = new Set(
      (
        await this.prisma.userBadge.findMany({ where: { userId } })
      ).map((b) => b.badgeId)
    );

    const award = async (badgeId: string) => {
      if (has.has(badgeId)) return;
      await this.prisma.userBadge.create({ data: { userId, badgeId } });
      unlocked.push(badgeId);
    };

    if (ctx.streak >= 3) await award("rajin-belajar");
    if (topicId === "wudhu" && result.correctCount >= 18) await award("ahli-wudhu");
    if (ctx.level >= 3) await award("anak-shalih");

    if (MADRASAH_TOPICS.includes(topicId)) {
      const count = await this.prisma.quizSession.count({
        where: { userId, submitted: true, topicId: { in: MADRASAH_TOPICS } },
      });
      if (count >= 5) await award("pecinta-quran");
    }
    if (MASJID_TOPICS.includes(topicId)) {
      const played = await this.prisma.quizSession.groupBy({
        by: ["topicId"],
        where: { userId, submitted: true, topicId: { in: MASJID_TOPICS } },
      });
      if (played.length === MASJID_TOPICS.length) await award("penjelajah-masjid");
    }

    return BADGES.filter((b) => unlocked.includes(b.id));
  }
}

@Controller()
@UseGuards(SupabaseJwtGuard)
export class QuizController {
  constructor(private readonly quiz: QuizService) {}

  @Get("topics/:topicId/quiz")
  start(@CurrentUser() user: AuthUser, @Param("topicId") topicId: string) {
    return this.quiz.startQuiz(user.id, topicId);
  }

  @Post("quiz/submit")
  submit(
    @CurrentUser() user: AuthUser,
    @Body() dto: { sessionId: string; answers: AnswerRecord[] }
  ) {
    return this.quiz.submit(user.id, dto);
  }
}

@Module({
  controllers: [QuizController],
  providers: [QuizService],
})
export class QuizModule {}
