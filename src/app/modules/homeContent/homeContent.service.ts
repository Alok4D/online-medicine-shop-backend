/* eslint-disable @typescript-eslint/no-explicit-any */

import { prisma } from "../../prisma/prisma";

const createHomeContent = async (payload: any) => {

  const isExist = await prisma.homeContent.findMany();

  if (isExist.length > 0) {
    throw new Error("homeContent already exists");
  }

  const result = await prisma.homeContent.create({
    data: payload
  })

  return result
};

const getContent = async () => {
  const result = await prisma.homeContent.findMany();
  return result;
};

const getSingleContent = async (id: string) => {
  const result = await prisma.homeContent.findUnique({
    where: { id },
  });
  return result;
};

const editContent = async (id: string, payload: any) => {
  const result = await prisma.homeContent.update({
    where: { id },
    data: payload,
  });
  return result;
};

const deleteContent = async (id: string) => {
  const result = await prisma.homeContent.delete({
    where: { id },
  });
  return result;
};

// todo brand services

const createBrand = async (payload: any) => {
  return await prisma.homeBrand.create({
    data: payload
  })
}

const getBrands = async () => {
  return await prisma.homeBrand.findMany();
}

const getSingleBrand = async (id: string) => {
  return await prisma.homeBrand.findUnique({
    where: { id },
  })
}

const editBrand = async (id: string, payload: any) => {
  return await prisma.homeBrand.update({
    where: { id },
    data: payload
  })
}

const deleteBrand = async (id: string) => {
  return await prisma.homeBrand.delete({
    where: { id },
  })
}

export const HomeContentService = {
  createHomeContent,
  getContent,
  getSingleContent,
  editContent,
  deleteContent,
  // brand services
  createBrand,
  getBrands,
  getSingleBrand,
  editBrand,
  deleteBrand
};