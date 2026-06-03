import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";

import { fileUpload } from "../../utils/fileUpload";
import sendResponse from "../../utils/sendResponse";
import { BannerService } from "./banner.service";

const createBanner = catchAsync(async (req: Request, res: Response) => {
  const { tag } = req.body;

  let imageUrl = "";

  // ✅ image upload to cloudinary
  if (req.file) {
    const uploadResult = await fileUpload.uploadSingleFileToS3(req.file);
    imageUrl = uploadResult?.url as string;
  }

  if (!imageUrl) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "Banner image is required",
    });
  }

  const result = await BannerService.createBanner({
    image: imageUrl,
    tag,
  });

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Banner created successfully",
    data: result,
  });
});

const toggleBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await BannerService.toggleBanner(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Banner status updated successfully",
    data: result,
  });
});

const getallBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await BannerService.getallBanner();
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Banner retrieved successfully",
    data: result,
  });
});

const deleteBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await BannerService.deleteBanner(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Banner deleted successfully",
    data: result,
  });
});

export const BannerController = {
  createBanner,
  deleteBanner,
  toggleBanner,
  getallBanner,
};
