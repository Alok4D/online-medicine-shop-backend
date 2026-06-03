/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "../../prisma/prisma";

const createBrand = async (data: any) => {
  const isExist = await prisma.brand.findUnique({
    where: {
      name: data.name,
    },
  });

  if (isExist) {
    throw new Error("brand already exists");
  }

  return await prisma.brand.create({ data });
};

// const getBrands = async (query: Record<string, any> = {}) => {
//   let isActiveCondition: boolean | undefined = true;

//   if (query.isActive === "all") {
//     isActiveCondition = undefined;
//   } else if (query.isActive !== undefined) {
//     if (query.isActive === "true" || query.isActive === true) {
//       isActiveCondition = true;
//     } else if (query.isActive === "false" || query.isActive === false) {
//       isActiveCondition = false;
//     }
//   }

//   const where =
//     isActiveCondition !== undefined ? { isActive: isActiveCondition } : {};

//   return await prisma.brand.findMany({ where });
// };

const getBrands = async () => {
  const brands = await prisma.brand.findMany({
    orderBy: { createdAt: "desc" },
  });

  return brands;
};

const getBrandById = async (id: string) => {
  return await prisma.brand.findUnique({ where: { id } });
};

const updateBrand = async (id: string, data: any) => {
  if (typeof data.isActive === "boolean") {
    const [updatedBrand] = await prisma.$transaction([
      prisma.brand.update({ where: { id }, data }),
      prisma.product.updateMany({
        where: { brandId: id },
        data: { isActive: data.isActive },
      }),
    ]);
    return updatedBrand;
  }
  return await prisma.brand.update({ where: { id }, data });
};

const deleteBrand = async (id: string) => {
  return await prisma.brand.delete({
    where: { id },
  });
};

const bulkReviewProducts = async (
  brandId: string,
  userId: string,
  payload: { rating: number; comment: string },
) => {
  const products = await prisma.product.findMany({
    where: { brandId },
    select: { id: true },
  });

  if (products.length === 0) {
    throw new Error("No products found for this brand");
  }

  // To avoid duplicates if the admin already reviewed some products:
  const existingReviews = await prisma.review.findMany({
    where: {
      userId,
      productId: { in: products.map((p) => p.id) },
    },
    select: { productId: true },
  });

  const existingProductIds = new Set(existingReviews.map((r) => r.productId));

  const reviewsToCreate = products
    .filter((p) => !existingProductIds.has(p.id))
    .map((product) => ({
      userId,
      productId: product.id,
      rating: payload.rating,
      comment: payload.comment,
    }));

  if (reviewsToCreate.length === 0) {
    return { count: 0, message: "All products already reviewed by you" };
  }

  return await prisma.review.createMany({
    data: reviewsToCreate,
  });
};

export const BrandService = {
  createBrand,
  getBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  bulkReviewProducts,
};
