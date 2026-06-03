import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { DashboardService } from "./dashboard.service";

const getDashboardStats = catchAsync(async (req: Request, res: Response) => {
  const result = await DashboardService.getDashboardStats();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "dashboard stats retrieved successfully",
    data: result,
  });
});

const getSalesAnalytics = catchAsync(async (req: Request, res: Response) => {

  const range = (req.query.range as "daily" | "weekly" | "monthly") || "daily";


  const result = await DashboardService.getSalesAnalytics(range);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Sales analytics retrieved successfully",
    data: result,
  });
});

const getRecentActivities = catchAsync(async (req: Request, res: Response) => {
  const result = await DashboardService.getRecentActivities();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Recent activities retrieved successfully",
    data: result,
  });
});

export const DashboardController = {
  getDashboardStats,
  getSalesAnalytics,
  getRecentActivities
};