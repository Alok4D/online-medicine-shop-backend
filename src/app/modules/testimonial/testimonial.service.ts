/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "../../prisma/prisma";

const createTestimonial = async (payload: any) => {
  return prisma.testimonial.create({
    data: payload,
  });
};

const getAllTestimonials = async () => {
  return prisma.testimonial.findMany({
    orderBy: { createdAt: "desc" },
  });
};

const deleteTestimonial = async (id: string) => {
  return prisma.testimonial.delete({
    where: { id },
  });
};

export const TestimonialService = {
  createTestimonial,
  getAllTestimonials,
  deleteTestimonial,
};
