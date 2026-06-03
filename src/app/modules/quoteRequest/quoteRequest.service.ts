/* eslint-disable @typescript-eslint/no-explicit-any */

import { prisma } from "../../prisma/prisma";
import { fileUpload } from "../../utils/fileUpload";

export const createQuoteRequest = async (
  payload: any,
  file?: Express.Multer.File,
) => {
  let imageUrl = "";

  if (file) {
    const uploadResult = await fileUpload.uploadSingleFileToS3(file);
    imageUrl = uploadResult?.url as string;
  }

  const result = await prisma.$transaction(async (tx) => {
    const year = new Date().getFullYear();

    // Get last quotation
    const lastQuote = await tx.quoteRequest.findFirst({
      orderBy: { createdAt: "desc" },
    });

    let nextNumber = 1;

    if (lastQuote?.quotationNo) {
      const lastNumber = parseInt(lastQuote.quotationNo.split("-")[2]);
      nextNumber = lastNumber + 1;
    }

    const quotationNo = `QT-${year}-${String(nextNumber).padStart(5, "0")}`;

    const created = await tx.quoteRequest.create({
      data: {
        ...payload,
        quotationNo,
        file: imageUrl,
      },
    });

    return created;
  });

  return result;
};

const getAllQuoteRequests = async (query: Record<string, any>) => {
  const { searchTerm, status, email, page = 1, limit = 10 } = query;

  const where: any = {};

  // 🔎 Global search
  if (searchTerm) {
    where.OR = [
      {
        quotationNo: {
          contains: searchTerm,
          mode: "insensitive",
        },
      },
      {
        companyName: {
          contains: searchTerm,
          mode: "insensitive",
        },
      },
      {
        email: {
          contains: searchTerm,
          mode: "insensitive",
        },
      },
    ];
  }

  // ✅ Email filter (THIS IS THE IMPORTANT ONE)
  if (email) {
    where.email = {
      contains: email,
      mode: "insensitive",
    };
  }

  // ✅ Status filter
  if (status) {
    where.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    prisma.quoteRequest.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
    }),
    prisma.quoteRequest.count({ where }),
  ]);

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPage: Math.ceil(total / Number(limit)),
    },
    data,
  };
};
const getSingleQuoteRequest = async (id: string) => {
  return prisma.quoteRequest.findUnique({
    where: { id },
  });
};

const updateQuoteRequest = async (id: string, payload: any) => {
  return prisma.quoteRequest.update({
    where: { id },
    data: payload,
  });
};

const deleteQuoteRequest = async (id: string) => {
  return prisma.quoteRequest.delete({
    where: { id },
  });
};
export const QuoteRequestService = {
  createQuoteRequest,
  getAllQuoteRequests,
  getSingleQuoteRequest,
  deleteQuoteRequest,
  updateQuoteRequest,
};
