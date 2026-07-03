import {
  BadRequestException,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { MISSION_POOL, dayKey, missionsForDate } from "@mqr/shared";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, CurrentUser, SupabaseJwtGuard } from "../auth/auth";

@Injectable()
export class MissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async today(userId: string) {
    const day = dayKey(new Date());
    const missions = missionsForDate(new Date());
    const rows = await this.prisma.userMission.findMany({
      where: { userId, day },
    });
    return {
      day,
      missions: missions.map((m) => {
        const row = rows.find((r) => r.missionId === m.id);
        return {
          ...m,
          progress: Math.min(m.target, row?.progress ?? 0),
          claimed: row?.claimed ?? false,
          completed: (row?.progress ?? 0) >= m.target,
        };
      }),
    };
  }

  async claim(userId: string, missionId: string) {
    const day = dayKey(new Date());
    const def = MISSION_POOL.find((m) => m.id === missionId);
    if (!def) throw new NotFoundException("Misi tidak ditemukan");
    const row = await this.prisma.userMission.findUnique({
      where: { userId_missionId_day: { userId, missionId, day } },
    });
    if (!row || row.progress < def.target) {
      throw new BadRequestException("Misi belum selesai");
    }
    if (row.claimed) throw new BadRequestException("Hadiah sudah diambil");

    await this.prisma.$transaction([
      this.prisma.userMission.update({
        where: { id: row.id },
        data: { claimed: true },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          xp: { increment: def.rewardXp },
          stars: { increment: def.rewardStars },
        },
      }),
    ]);
    return { claimed: true, rewardXp: def.rewardXp, rewardStars: def.rewardStars };
  }
}

@Controller("missions")
@UseGuards(SupabaseJwtGuard)
export class MissionsController {
  constructor(private readonly missions: MissionsService) {}

  @Get("today")
  today(@CurrentUser() user: AuthUser) {
    return this.missions.today(user.id);
  }

  @Post(":id/claim")
  claim(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.missions.claim(user.id, id);
  }
}

@Module({
  controllers: [MissionsController],
  providers: [MissionsService],
})
export class MissionsModule {}
