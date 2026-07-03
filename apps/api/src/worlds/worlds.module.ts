import { Controller, Get, Injectable, Module, UseGuards } from "@nestjs/common";
import { LOCKED_WORLDS } from "@mqr/shared";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, CurrentUser, SupabaseJwtGuard } from "../auth/auth";

@Injectable()
export class WorldsService {
  constructor(private readonly prisma: PrismaService) {}

  async getWorlds(userId: string) {
    const worlds = await this.prisma.world.findMany({
      orderBy: { order: "asc" },
      include: { topics: true },
    });
    const sessions = await this.prisma.quizSession.groupBy({
      by: ["topicId"],
      where: { userId, submitted: true },
      _count: { _all: true },
      _max: { score: true },
    });
    const progress = new Map(
      sessions.map((s) => [
        s.topicId,
        { plays: s._count._all, bestScore: s._max.score ?? 0 },
      ])
    );
    return {
      worlds: worlds.map((w) => ({
        id: w.id,
        name: w.name,
        emoji: w.emoji,
        tagline: w.tagline,
        order: w.order,
        locked: w.locked,
        topics: w.topics.map((t) => ({
          id: t.id,
          name: t.name,
          emoji: t.emoji,
          description: t.description,
          plays: progress.get(t.id)?.plays ?? 0,
          bestScore: progress.get(t.id)?.bestScore ?? 0,
        })),
      })),
      lockedWorlds: LOCKED_WORLDS,
    };
  }
}

@Controller("worlds")
@UseGuards(SupabaseJwtGuard)
export class WorldsController {
  constructor(private readonly worlds: WorldsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.worlds.getWorlds(user.id);
  }
}

@Module({
  controllers: [WorldsController],
  providers: [WorldsService],
})
export class WorldsModule {}
