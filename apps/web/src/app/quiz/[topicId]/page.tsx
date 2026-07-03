"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { AnswerRecord, QuestionDef } from "@mqr/shared";
import { xpForAnswer } from "@mqr/shared";
import { getClient } from "@/lib/client";
import type { QuizPayload } from "@/lib/types";
import { GameButton } from "@/components/ui/GameButton";
import { Card } from "@/components/ui/Card";
import { ComboFlame, Hearts, TimerRing } from "@/components/game/hud";
import { Confetti } from "@/components/game/Confetti";
import { Mascot } from "@/components/game/Mascot";

const ANSWER_STYLES = [
  { variant: "answerRed" as const, shape: "▲" },
  { variant: "answerBlue" as const, shape: "◆" },
  { variant: "answerGreen" as const, shape: "●" },
  { variant: "answerYellow" as const, shape: "■" },
];

const PRAISE = [
  "MasyaAllah! 🎉",
  "Hebat! ⭐",
  "Pintar sekali! 🌟",
  "Barakallah! 💚",
  "Keren! 🚀",
];

interface Feedback {
  correct: boolean;
  timedOut: boolean;
  chosenIndex: number;
  xpGained: number;
  question: QuestionDef;
}

export default function QuizPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const router = useRouter();

  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [seconds, setSeconds] = useState(10);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [burst, setBurst] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const answers = useRef<AnswerRecord[]>([]);
  const finishing = useRef(false);

  useEffect(() => {
    getClient()
      .startQuiz(topicId)
      .then((q) => {
        setQuiz(q);
        setHearts(q.config.hearts);
        setSeconds(q.config.secondsPerQuestion);
        localStorage.setItem("mqr-last-topic", topicId);
      })
      .catch(() => setError("Tidak bisa memuat soal. Periksa koneksimu ya!"));
  }, [topicId]);

  const question = quiz?.questions[index];

  const finish = useCallback(async () => {
    if (!quiz || finishing.current) return;
    finishing.current = true;
    try {
      const result = await getClient().submitQuiz(quiz.sessionId, answers.current);
      sessionStorage.setItem(
        "mqr-last-result",
        JSON.stringify({ result, topic: quiz.topic })
      );
      router.replace(`/quiz/${topicId}/result`);
    } catch {
      finishing.current = false;
      setError("Gagal mengirim jawaban. Coba lagi ya!");
    }
  }, [quiz, router, topicId]);

  const answer = useCallback(
    (chosenIndex: number, timedOut = false) => {
      if (!quiz || !question || feedback) return;
      const correct = !timedOut && chosenIndex === question.correctIndex;
      answers.current.push({
        questionId: question.id,
        answerIndex: chosenIndex,
        timedOut,
      });
      const nextCombo = correct ? combo + 1 : 0;
      const xpGained = xpForAnswer(correct, nextCombo);
      setCombo(nextCombo);
      if (correct) {
        setSessionXp((x) => x + xpGained);
        setBurst((b) => b + 1);
      } else {
        setHearts((h) => h - 1);
      }
      setFeedback({ correct, timedOut, chosenIndex, xpGained, question });
    },
    [quiz, question, feedback, combo]
  );

  const next = useCallback(() => {
    if (!quiz || !feedback) return;
    const outOfHearts = !feedback.correct && hearts <= 0;
    const lastQuestion = index + 1 >= quiz.questions.length;
    setFeedback(null);
    if (outOfHearts || lastQuestion) {
      finish();
    } else {
      setIndex((i) => i + 1);
      setSeconds(quiz.config.secondsPerQuestion);
    }
  }, [quiz, feedback, hearts, index, finish]);

  // Countdown (paused during feedback)
  useEffect(() => {
    if (!quiz || feedback || finishing.current) return;
    if (seconds <= 0) {
      answer(-1, true);
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, quiz, feedback, answer]);

  // Correct answers auto-advance; wrong answers wait for "Lanjut"
  useEffect(() => {
    if (feedback?.correct) {
      const t = setTimeout(next, 1400);
      return () => clearTimeout(t);
    }
  }, [feedback, next]);

  if (error) {
    return (
      <main
        data-screen="quiz"
        className="flex min-h-dvh flex-col items-center justify-center gap-4 px-8 text-center"
      >
        <Mascot pose="explain" size={110} />
        <p className="font-extrabold text-white">{error}</p>
        <GameButton onClick={() => router.replace("/adventure")}>
          Kembali ke Peta
        </GameButton>
      </main>
    );
  }

  if (!quiz || !question) {
    return (
      <main
        data-screen="quiz"
        className="flex min-h-dvh flex-col items-center justify-center gap-3"
      >
        <Mascot pose="welcome" size={110} />
        <p className="animate-pulse font-extrabold text-white">Menyiapkan soal…</p>
      </main>
    );
  }

  return (
    <main
      data-screen="quiz"
      className="relative flex min-h-dvh flex-col px-4 pb-6 pt-4"
    >
      <Confetti burstKey={burst} />

      {/* HUD */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setConfirmExit(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-extrabold text-white"
          aria-label="Keluar dari kuis"
        >
          ✕
        </button>
        <span className="rounded-full bg-white/15 px-4 py-1.5 font-extrabold text-white">
          {index + 1} / {quiz.questions.length}
        </span>
        <TimerRing
          secondsLeft={seconds}
          totalSeconds={quiz.config.secondsPerQuestion}
        />
      </div>

      <div className="mt-2 flex items-center justify-between">
        <Hearts total={quiz.config.hearts} left={hearts} />
        <div className="flex items-center gap-2">
          <ComboFlame combo={combo} />
          <span className="rounded-full bg-gold px-3 py-1 text-sm font-extrabold text-white">
            +{sessionXp} XP
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
        <motion.div
          className="h-full rounded-full bg-gold"
          animate={{ width: `${((index + 1) / quiz.questions.length) * 100}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.22 }}
          className="mt-4 flex flex-1 flex-col"
        >
          <Card className="flex flex-col items-center gap-2 px-5 py-6 text-center">
            <motion.span
              className="text-7xl"
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              aria-hidden
            >
              {question.image}
            </motion.span>
            <h2 className="text-lg font-extrabold leading-snug text-slate-800">
              {question.text}
            </h2>
          </Card>

          {/* Answers */}
          <div className="mt-4 flex flex-col gap-3">
            {question.options.map((opt, i) => {
              const style = ANSWER_STYLES[i];
              const showState =
                feedback &&
                (i === feedback.question.correctIndex ||
                  i === feedback.chosenIndex);
              const dimmed = feedback && !showState;
              return (
                <motion.div
                  key={i}
                  animate={
                    feedback && i === feedback.chosenIndex && !feedback.correct
                      ? { x: [0, -6, 6, -6, 0] }
                      : {}
                  }
                  transition={{ duration: 0.4 }}
                >
                  <GameButton
                    variant={style.variant}
                    size="answer"
                    onClick={() => answer(i)}
                    disabled={!!feedback}
                    className={`justify-start text-left ${dimmed ? "opacity-40" : ""} ${
                      feedback && i === feedback.question.correctIndex
                        ? "ring-4 ring-white"
                        : ""
                    }`}
                  >
                    <span className="mr-1 text-xl opacity-80" aria-hidden>
                      {style.shape}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {feedback && i === feedback.question.correctIndex && (
                      <span className="text-xl">✓</span>
                    )}
                  </GameButton>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Correct answer flash */}
      <AnimatePresence>
        {feedback?.correct && (
          <motion.div
            key={`ok-${index}`}
            initial={{ opacity: 0, y: 30, scale: 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 top-1/4 z-50 flex flex-col items-center gap-1"
          >
            <motion.span
              className="text-6xl drop-shadow"
              animate={{ scale: [0, 1.3, 1], rotate: [0, 12, 0] }}
              transition={{ duration: 0.5 }}
              aria-hidden
            >
              🌟
            </motion.span>
            <span className="rounded-full bg-white px-5 py-2 text-lg font-extrabold text-brand-dark shadow-pop">
              {PRAISE[index % PRAISE.length]}
            </span>
            <motion.span
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: -36, opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.2 }}
              className="text-2xl font-extrabold text-gold drop-shadow"
            >
              +{feedback.xpGained} XP
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wrong answer sheet — Barakah explains, no punishment */}
      <AnimatePresence>
        {feedback && !feedback.correct && (
          <motion.div
            key={`wrong-${index}`}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] rounded-t-[28px] bg-white p-5 pb-8"
          >
            <div className="flex items-start gap-3">
              <Mascot pose="explain" size={84} />
              <div className="flex-1">
                <p className="font-extrabold text-slate-800">
                  {feedback.timedOut
                    ? "Waktu habis! Tidak apa-apa 😊"
                    : "Belum tepat, tidak apa-apa! 😊"}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-600">
                  Jawabannya:{" "}
                  <span className="text-brand-dark">
                    {feedback.question.options[feedback.question.correctIndex]}
                  </span>
                </p>
                <p className="mt-1 text-sm font-bold text-slate-500">
                  {feedback.question.explanation}
                </p>
              </div>
            </div>
            <GameButton size="lg" className="mt-4 w-full" onClick={next}>
              {hearts <= 0 || index + 1 >= quiz.questions.length
                ? "Lihat Hasil"
                : "Lanjut!"}
            </GameButton>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit confirm */}
      <AnimatePresence>
        {confirmExit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-8"
          >
            <Card className="flex w-full max-w-xs flex-col items-center gap-3 p-5 text-center">
              <Mascot pose="explain" size={72} />
              <p className="font-extrabold text-slate-700">
                Yakin mau keluar? Progres kuismu akan hilang lho 🥺
              </p>
              <div className="flex w-full gap-2">
                <GameButton
                  variant="ghost"
                  className="flex-1"
                  onClick={() => router.replace("/adventure")}
                >
                  Keluar
                </GameButton>
                <GameButton className="flex-1" onClick={() => setConfirmExit(false)}>
                  Lanjut Main!
                </GameButton>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
