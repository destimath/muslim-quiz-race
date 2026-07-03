import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { UsersModule } from "./users/users.module";
import { WorldsModule } from "./worlds/worlds.module";
import { QuizModule } from "./quiz/quiz.module";
import { ShopModule } from "./shop/shop.module";
import { MissionsModule } from "./missions/missions.module";
import { LeaderboardModule } from "./leaderboard/leaderboard.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    WorldsModule,
    QuizModule,
    ShopModule,
    MissionsModule,
    LeaderboardModule,
  ],
})
export class AppModule {}
