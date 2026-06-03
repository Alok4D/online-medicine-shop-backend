/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { ReviewService } from "./review.service";

const createReview = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const { productId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const result = await ReviewService.createReview(userId, productId, {
      rating,
      comment,
    });

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Review added successfully",
      data: result,
    });
  },
);

const getProductReviews = catchAsync(async (req: Request, res: Response) => {
  const { productId } = req.params;

  const result = await ReviewService.getProductReviews(productId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Reviews fetched successfully",
    data: result,
  });
});

export const ReviewController = {
  createReview,
  getProductReviews,
};
