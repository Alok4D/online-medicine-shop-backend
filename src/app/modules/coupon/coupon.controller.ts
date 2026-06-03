/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { CouponService } from "./coupon.service";

// CREATE
const createCoupon = catchAsync(async (req: Request, res: Response) => {
  const result = await CouponService.createCoupon(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Coupon created successfully",
    data: result,
  });
});

// APPLY COUPON ✅
const applyCoupon = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const decodedUser = req.user as any;
    const { code } = req.body;

    if (!code) {
      throw new Error("Coupon code is required");
    }
    const result = await CouponService.applyCouponFromCart(
      decodedUser.userId,
      code,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Coupon applied successfully",
      data: result,
    });
  },
);

// GET ALL
const getCoupons = catchAsync(async (_req: Request, res: Response) => {
  const result = await CouponService.getAllCoupons();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Coupons retrieved successfully",
    data: result,
  });
});

// UPDATE
const updateCoupon = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const payload = req.body;

  const result = await CouponService.updateCouponStatus(id, payload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Coupon updated successfully",
    data: result,
  });
});

// DELETE
const deleteCoupon = catchAsync(async (req: Request, res: Response) => {
  const result = await CouponService.deleteCoupon(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Coupon deleted successfully",
    data: result,
  });
});

export const CouponController = {
  createCoupon,
  applyCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
};
