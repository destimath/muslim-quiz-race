import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Post,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, CurrentUser, SupabaseJwtGuard } from "../auth/auth";

const EQUIP_FIELD: Record<string, "avatarKey" | "accessoryKey" | "backgroundKey" | "frameKey"> = {
  avatar: "avatarKey",
  accessory: "accessoryKey",
  background: "backgroundKey",
  frame: "frameKey",
};

@Injectable()
export class ShopService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const [items, owned, user] = await Promise.all([
      this.prisma.rewardItem.findMany({ orderBy: [{ category: "asc" }, { price: "asc" }] }),
      this.prisma.userReward.findMany({ where: { userId } }),
      this.prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    ]);
    const ownedIds = new Set(owned.map((o) => o.itemId));
    const equipped = new Set(
      [user.avatarKey, user.accessoryKey, user.backgroundKey, user.frameKey].filter(Boolean)
    );
    return {
      stars: user.stars,
      items: items.map((i) => ({
        ...i,
        owned: ownedIds.has(i.id) || i.price === 0,
        equipped: equipped.has(i.id),
      })),
    };
  }

  async buy(userId: string, itemId: string) {
    const item = await this.prisma.rewardItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException("Barang tidak ditemukan");
    const owned = await this.prisma.userReward.findUnique({
      where: { userId_itemId: { userId, itemId } },
    });
    if (owned || item.price === 0) throw new BadRequestException("Sudah dimiliki");

    // Atomic: only decrement if the user still has enough stars.
    const updated = await this.prisma.user.updateMany({
      where: { id: userId, stars: { gte: item.price } },
      data: { stars: { decrement: item.price } },
    });
    if (updated.count === 0) {
      throw new BadRequestException("Bintang Ilmu belum cukup");
    }
    await this.prisma.userReward.create({ data: { userId, itemId } });
    return this.equip(userId, itemId);
  }

  async equip(userId: string, itemId: string) {
    const item = await this.prisma.rewardItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException("Barang tidak ditemukan");
    if (item.price > 0) {
      const owned = await this.prisma.userReward.findUnique({
        where: { userId_itemId: { userId, itemId } },
      });
      if (!owned) throw new BadRequestException("Belum dimiliki");
    }
    const field = EQUIP_FIELD[item.category];
    if (!field) throw new BadRequestException("Kategori tidak dikenal");
    await this.prisma.user.update({
      where: { id: userId },
      data: { [field]: itemId },
    });
    return this.list(userId);
  }
}

@Controller("shop")
@UseGuards(SupabaseJwtGuard)
export class ShopController {
  constructor(private readonly shop: ShopService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.shop.list(user.id);
  }

  @Post("buy")
  buy(@CurrentUser() user: AuthUser, @Body() dto: { itemId: string }) {
    return this.shop.buy(user.id, String(dto?.itemId ?? ""));
  }

  @Post("equip")
  equip(@CurrentUser() user: AuthUser, @Body() dto: { itemId: string }) {
    return this.shop.equip(user.id, String(dto?.itemId ?? ""));
  }
}

@Module({
  controllers: [ShopController],
  providers: [ShopService],
})
export class ShopModule {}
