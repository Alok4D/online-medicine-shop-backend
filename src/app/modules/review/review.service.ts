import { prisma } from "../../prisma/prisma";

const createReview = async (
  userId: string,
  productId: string,
  payload: { rating: number; comment: string },
) => {
  // 1️⃣ Check completed (DELIVERED) order with this product
  const deliveredOrder = await prisma.order.findFirst({
    where: {
      userId,
      status: "DELIVERED",
      items: {
        some: {
          productId,
        },
      },
    },
  });
  if (!deliveredOrder) {
    throw new Error(
      "You can review this product only after the order is delivered",
    );
  }

  // 2️⃣ Prevent duplicate review
  const alreadyReviewed = await prisma.review.findFirst({
    where: {
      userId,
      productId,
    },
  });

  if (alreadyReviewed) {
    throw new Error("You already reviewed this product");
  }

  // 3️⃣ Create review
  return prisma.review.create({
    data: {
      userId,
      productId,
      rating: payload.rating,
      comment: payload.comment,
    },
  });
};

const getProductReviews = async (productId: string) => {
  return prisma.review.findMany({
    where: { productId },
    include: {
      user: {
        select: { name: true, profilePicture: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const ReviewService = {
  createReview,
  getProductReviews,
};
