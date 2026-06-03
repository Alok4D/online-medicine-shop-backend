import { prisma } from "../../prisma/prisma";

const createShipping = async (payload: {
  minPrice: number;
  maxPrice: number;
  shippingCharge: number;
}) => {
  return prisma.shipping.create({
    data: payload,
  });
};

const getAllShippings = async () => {
  return prisma.shipping.findMany({
    orderBy: { minPrice: "asc" },
  });
};

const updateShipping = async (id: string, payload: any) => {
  return prisma.shipping.update({
    where: { id },
    data: payload,
  });
};

const deleteShipping = async (id: string) => {
  return prisma.shipping.delete({
    where: { id },
  });
};

export const ShipingService = {
  createShipping,
  getAllShippings,
  updateShipping,
  deleteShipping,
};
