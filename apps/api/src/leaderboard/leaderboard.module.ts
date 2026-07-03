import {
  Controller,
  Get,
  Injectable,
  Module,
  Query,
  UseGuards,
} from "@nestjs/common";
import { levelForXp } from "@mqr/shared";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, CurrentUser, SupabaseJwtGuard } from "../auth/auth";

/** Monday 00:00 in Asia/Jakarta (UTC+7, no DST) as a UTC Date */
function startOfWeekJakarta(now = new Date()): Date {
  const jakartaMs = now.getTime() + 7 * 3600_000;
  const jakarta = new Date(jakartaMs);
  const day = (jakarta.getUTCDay() + 6) % 7; // Mon=0
  const monday = Date.UTC(
    jakarta.getUTCFullYear(),
    jakarta.getUTCMonth(),
    jakarta.getUTCDate() - day
  );
  return new Date(monday - 7 * 3600_000);
}

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string, scope: "global" | "weekly") {
    if (scope === "weekly") return this.weekly(userId);
    return this.global(userId);
  }

  private async global(userId: string) {
    const top = await this.prisma.user.findMany({
      orderBy: { xp: "desc" },
      take: 50,
      select: { id: true, username: true, avatarKey: true, frameKey: true, xp: true },
    });
    const me = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const myRank = (await this.prisma.user.count({ where: { xp: { gt: me.xp } } })) + 1;
    return {
      scope: "global",
      entries: top.map((u, i) => ({
        rank: i + 1,
        userId: u.id,
        username: u.username,
        avatarKey: u.avatarKey,
        frameKey: u.frameKey,
        xp: u.xp,
        level: levelForXp(u.xp).level,
        isMe: u.id === userId,
      })),
      me: { rank: myRank, xp: me.xp },
    };
  }

  private async weekly(userId: string) {
    const since = startOfWeekJakarta();
    const grouped = await this.prisma.quizSession.groupBy({
      by: ["userId"],
      where: { submitted: true, submittedAt: { gte: since } },
      _sum: { xpEarned: true },
      orderBy: { _sum: { xpEarned: "desc" } },
      take: 50,
    });
    const users = await this.prisma.user.findMany({
      where: { id: { in: grouped.map((g) => g.userId) } },
      select: { id: true, username: true, avatarKey: true, frameKey: true, xp: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    const myAgg = await this.prisma.quizSession.aggregate({
      where: { submitted: true, submittedAt: { gte: since }, userId },
      _sum: { xpEarned: true },
    });
    const myXp = myAgg._sum.xpEarned ?? 0;
    return {
      scope: "weekly",
      since: since.toISOString(),
      entries: grouped.map((g, i) => {
        const u = byId.get(g.userId);
        return {
          rank: i + 1,
          userId: g.userId,
          username: u?.username ?? "Santri",
          avatarKey: u?.avatarKey ?? "avatar-boy-1",
          frameKey: u?.frameKey ?? null,
          xp: g._sum.xpEarned ?? 0,
          level: levelForXp(u?.xp ?? 0).level,
          isMe: g.userId === userId,
        };
      }),
      me: { xp: myXp },
    };
  }
}

@Controller("leaderboard")
@UseGuards(SupabaseJwtGuard)
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get()
  get(@CurrentUser() user: AuthUser, @Query("scope") scope?: string) {
    return this.leaderboard.get(user.id, scope === "weekly" ? "weekly" : "global");
  }
}

@Module({
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
})
export class LeaderboardModule {}
