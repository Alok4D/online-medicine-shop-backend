import { Request, Response } from "express";

import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { QuoteRequestService } from "./quoteRequest.service";
import { createQuoteRequestSchema } from "./quoteRequest.validation";

export const createQuoteRequest = catchAsync(async (req, res) => {
  const validatedData = createQuoteRequestSchema.parse(req.body);

  const result = await QuoteRequestService.createQuoteRequest(
    validatedData,
    req.file,
  );

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Quote request created successfully",
    data: result,
  });
});
const getAllQuoteRequests = catchAsync(async (req: Request, res: Response) => {
  const result = await QuoteRequestService.getAllQuoteRequests(req.query);

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Quote requests retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getSingleQuoteRequest = catchAsync(
  async (req: Request, res: Response) => {
    const result = await QuoteRequestService.getSingleQuoteRequest(
      req.params.id,
    );

    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Quote request retrieved successfully",
      data: result,
    });
  },
);

const updateQuoteRequest = catchAsync(async (req: Request, res: Response) => {
  const result = await QuoteRequestService.updateQuoteRequest(
    req.params.id,
    req.body,
  );

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Quote request updated successfully",
    data: result,
  });
});

const deleteQuoteRequest = catchAsync(async (req: Request, res: Response) => {
  const result = await QuoteRequestService.deleteQuoteRequest(req.params.id);

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Quote request deleted successfully",
    data: result,
  });
});

export const QuoteRequestController = {
  createQuoteRequest,
  getAllQuoteRequests,
  getSingleQuoteRequest,
  updateQuoteRequest,
  deleteQuoteRequest,
};
