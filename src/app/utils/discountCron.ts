/* eslint-disable @typescript-eslint/no-unused-vars */
import { prisma } from '../prisma/prisma';

export const checkAndResetExpiredDiscounts = async () => {
  const now = new Date();

  // 1. Find categories whose discount period has EXPIRED
  const expiredCategories = await prisma.category.findMany({
    where: {
      discountValidTo: { lt: now },
      discountPercentage: { not: null },
    },
  });

  for (const category of expiredCategories) {
    console.log(`Resetting expired discount for category: ${category.name}`);

    const products = await prisma.product.findMany({
      where: { categoryId: category.id },
      select: { id: true, price: true },
    });

    const CHUNK_SIZE = 50;
    for (let i = 0; i < products.length; i += CHUNK_SIZE) {
      const chunk = products.slice(i, i + CHUNK_SIZE);
      const updatePromises = chunk.map((product) =>
        prisma.product.update({
          where: { id: product.id },
          data: { discountPrice: product.price },
        }),
      );
      await prisma.$transaction(updatePromises);
    }

    // Clear category discount settings
    await prisma.category.update({
      where: { id: category.id },
      data: {
        discountPercentage: null,
        discountValidFrom: null,
        discountValidTo: null,
      },
    });
  }

  const activeCategories = await prisma.category.findMany({
    where: {
      discountValidFrom: { lte: now },
      discountValidTo: { gte: now },
      discountPercentage: { not: null },
    },
  });

  for (const category of activeCategories) {
    // To avoid redundant updates, we could check a 'isDiscountApplied' flag.
    // However, for this task, the focus is on the "expire" logic.
  }
};
