import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { fileUpload } from "../../utils/fileUpload";
import sendResponse from "../../utils/sendResponse";
import { ProductBannerService } from "./productBanner.service";

const createProductBanner = catchAsync(async (req: Request, res: Response) => {
  const { tag } = req.body;

  let imageUrl = "";

  if (req.file) {
    const uploadResult = await fileUpload.uploadSingleFileToS3(req.file);
    imageUrl = uploadResult?.url as string;
  }

  if (!imageUrl) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "Product banner image is required",
    });
  }

  const result = await ProductBannerService.createProductBanner({
    image: imageUrl,
    tag,
  });

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Product banner created successfully",
    data: result,
  });
});

const toggleProductBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductBannerService.toggleProductBanner(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product banner status updated successfully",
    data: result,
  });
});

const getAllProductBanner = catchAsync(async (_req, res) => {
  const result = await ProductBannerService.getAllProductBanner();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product banners retrieved successfully",
    data: result,
  });
});

const deleteProductBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductBannerService.deleteProductBanner(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product banner deleted successfully",
    data: result,
  });
});

export const ProductBannerController = {
  createProductBanner,
  toggleProductBanner,
  getAllProductBanner,
  deleteProductBanner,
};
