/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "../../prisma/prisma";

const createCategory = async (data: any) => {
  const isExist = await prisma.category.findUnique({
    where: {
      name: data.name,
    },
  });

  if (isExist) {
    throw new Error("Category already exists");
  }

  return await prisma.category.create({ data });
};

const getCategories = async () => {
  return await prisma.category.findMany({ where: { isActive: true } });
};

const getCategoryById = async (id: string) => {
  return await prisma.category.findUnique({ where: { id } });
};

const updateCategory = async (id: string, data: any) => {
  return await prisma.category.update({ where: { id }, data });
};

const deleteCategory = async (id: string) => {
  return await prisma.category.delete({
    where: { id },
  });
};

const getDiscountedCategories = async () => {
  const now = new Date();
  return await prisma.category.findMany({
    where: {
      isActive: true,
      discountPercentage: { not: null },
      discountValidTo: { gte: now },
    },
  });
};

export const CategoryService = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getDiscountedCategories,
};