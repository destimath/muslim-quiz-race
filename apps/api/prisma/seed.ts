import { PrismaClient } from "@prisma/client";
import { BADGES, QUESTION_BANK, SHOP_ITEMS, WORLDS } from "@mqr/shared";

const prisma = new PrismaClient();

async function main() {
  for (const world of WORLDS) {
    await prisma.world.upsert({
      where: { id: world.id },
      create: {
        id: world.id,
        name: world.name,
        emoji: world.emoji,
        tagline: world.tagline,
        order: world.order,
        locked: world.locked,
      },
      update: { name: world.name, tagline: world.tagline, order: world.order },
    });
    for (const topic of world.topics) {
      await prisma.topic.upsert({
        where: { id: topic.id },
        create: {
          id: topic.id,
          worldId: world.id,
          name: topic.name,
          emoji: topic.emoji,
          description: topic.description,
        },
        update: { name: topic.name, description: topic.description },
      });
    }
  }

  for (const q of QUESTION_BANK) {
    await prisma.question.upsert({
      where: { id: q.id },
      create: {
        id: q.id,
        topicId: q.topicId,
        text: q.text,
        image: q.image,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      },
      update: {
        text: q.text,
        image: q.image,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      },
    });
  }

  for (const badge of BADGES) {
    await prisma.badge.upsert({
      where: { id: badge.id },
      create: badge,
      update: { name: badge.name, description: badge.description },
    });
  }

  for (const item of SHOP_ITEMS) {
    await prisma.rewardItem.upsert({
      where: { id: item.id },
      create: {
        id: item.id,
        category: item.category,
        name: item.name,
        emoji: item.emoji,
        price: item.price,
        value: item.value,
      },
      update: { name: item.name, price: item.price, value: item.value },
    });
  }

  console.log(
    `Seeded ${WORLDS.length} worlds, ${QUESTION_BANK.length} questions, ${BADGES.length} badges, ${SHOP_ITEMS.length} shop items.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
