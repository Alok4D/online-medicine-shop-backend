import { prisma } from "../../prisma/prisma";

const createBanner = async (payload: { image: string; tag?: string }) => {
  return prisma.banner.create({
    data: payload,
  });
};

const toggleBanner = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    const banner = await tx.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new Error("Banner not found");
    }
    if (!banner.isActive) {
      await tx.banner.updateMany({
        data: { isActive: false },
      });
      return tx.banner.update({
        where: { id },
        data: { isActive: true },
      });
    }
    return tx.banner.update({
      where: { id },
      data: { isActive: false },
    });
  });
};

const deleteBanner = async (id: string) => {
  const data = prisma.banner.delete({
    where: { id },
  });
  return data;
};

const getallBanner = async () => {
  const result = await prisma.banner.findMany({});
  return result;
};

export const BannerService = {
  createBanner,
  deleteBanner,
  toggleBanner,
  getallBanner,
};
