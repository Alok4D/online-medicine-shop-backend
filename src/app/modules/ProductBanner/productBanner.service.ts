import { prisma } from "../../prisma/prisma";

const createProductBanner = async (payload: {
  image: string;
  tag?: string;
}) => {
  return prisma.productBanner.create({
    data: payload,
  });
};

const toggleProductBanner = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    const banner = await tx.productBanner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new Error("Product banner not found");
    }

    // ON করতে চাইলে
    if (!banner.isActive) {
      // 🔥 সব product banner OFF
      await tx.productBanner.updateMany({
        data: { isActive: false },
      });

      // 🔥 এইটা ON
      return tx.productBanner.update({
        where: { id },
        data: { isActive: true },
      });
    }

    // OFF করতে চাইলে
    return tx.productBanner.update({
      where: { id },
      data: { isActive: false },
    });
  });
};

const getAllProductBanner = async () => {
  return prisma.productBanner.findMany({
    orderBy: { createdAt: "desc" },
  });
};

const deleteProductBanner = async (id: string) => {
  return prisma.productBanner.delete({
    where: { id },
  });
};

export const ProductBannerService = {
  createProductBanner,
  toggleProductBanner,
  getAllProductBanner,
  deleteProductBanner,
};
