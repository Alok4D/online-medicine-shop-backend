import { Request, Response } from "express";

import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { FaqService } from "./faq.service";

const createFaq = catchAsync(async (req: Request, res: Response) => {
  const result = await FaqService.createFaq(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "FAQ created successfully",
    data: result,
  });
});

const getAllFaqs = catchAsync(async (req: Request, res: Response) => {
  const result = await FaqService.getAllFaqs(req.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "FAQs retrieved successfully",
    data: result,
  });
});

const updateFaq = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await FaqService.updateFaq(id, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "FAQ updated successfully",
    data: result,
  });
});

const deleteFaq = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await FaqService.deleteFaq(id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "FAQ deleted successfully",
    data: result,
  });
});

export const FaqController = {
  createFaq,
  getAllFaqs,
  updateFaq,
  deleteFaq,
};
