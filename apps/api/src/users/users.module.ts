import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  Patch,
  UseGuards,
} from "@nestjs/common";
import { BADGES, LEVELS, levelForXp, levelProgress, nextLevel } from "@mqr/shared";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, CurrentUser, SupabaseJwtGuard, sanitizeUsername } from "../auth/auth";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { badges: true, rewards: true },
    });
    const level = levelForXp(user.xp);
    return {
      id: user.id,
      username: user.username,
      avatarKey: user.avatarKey,
      accessoryKey: user.accessoryKey,
      backgroundKey: user.backgroundKey,
      frameKey: user.frameKey,
      xp: user.xp,
      stars: user.stars,
      streak: user.streak,
      level: level.level,
      levelName: level.name,
      levelProgress: levelProgress(user.xp),
      nextLevelXp: nextLevel(user.xp)?.minXp ?? null,
      badges: BADGES.map((b) => ({
        ...b,
        unlocked: user.badges.some((ub) => ub.badgeId === b.id),
        unlockedAt: user.badges.find((ub) => ub.badgeId === b.id)?.unlockedAt ?? null,
      })),
      ownedItemIds: user.rewards.map((r) => r.itemId),
      stats: {
        quizzesPlayed: user.quizzesPlayed,
        totalCorrect: user.totalCorrect,
        totalAnswered: user.totalAnswered,
        bestCombo: user.bestCombo,
        perfectQuizzes: user.perfectQuizzes,
      },
      levels: LEVELS,
    };
  }

  async updateMe(userId: string, dto: { username?: string; avatarKey?: string }) {
    const data: Record<string, string> = {};
    if (dto.username) {
      const clean = sanitizeUsername(String(dto.username));
      if (clean.length < 2) throw new BadRequestException("Nama terlalu pendek");
      data.username = clean;
    }
    if (dto.avatarKey) data.avatarKey = String(dto.avatarKey);
    await this.prisma.user.update({ where: { id: userId }, data });
    return this.getMe(userId);
  }
}

@Controller()
@UseGuards(SupabaseJwtGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return this.users.getMe(user.id);
  }

  @Patch("me")
  update(
    @CurrentUser() user: AuthUser,
    @Body() dto: { username?: string; avatarKey?: string }
  ) {
    return this.users.updateMe(user.id, dto);
  }
}

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
