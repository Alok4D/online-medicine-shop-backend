/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { prisma } from "../../prisma/prisma";

const createFaq = async (payload: { question: string; answer: string }) => {
  return prisma.faq.create({
    data: payload,
  });
};
const getAllFaqs = async (_query: any) => {
  return prisma.faq.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });
};
const updateFaq = async (
  id: string,
  payload: Partial<{ question: string; answer: string }>,
) => {
  return prisma.faq.update({
    where: { id },
    data: payload,
  });
};
const deleteFaq = async (id: string) => {
  const result = await prisma.faq.delete({
    where: { id },
  });

  return result;
};

export const FaqService = {
  createFaq,
  getAllFaqs,
  updateFaq,
  deleteFaq,
};
