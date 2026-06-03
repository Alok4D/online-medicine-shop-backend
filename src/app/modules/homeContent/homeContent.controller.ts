import { Request, Response } from "express";
import ApiError from "../../errors/apiError";
import catchAsync from "../../utils/catchAsync";
import { fileUpload } from "../../utils/fileUpload";
import sendResponse from "../../utils/sendResponse";
import { HomeContentService } from "./homeContent.service";

const createHomeContent = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.createHomeContent(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "homeContent created successfully",
    data: result,
  });
});

const getContent = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.getContent();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "homeContent retrieved successfully",
    data: result,
  });
});

const getSIngleContent = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.getSingleContent(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "homeContent retrieved successfully",
    data: result,
  });
});

const editContent = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await HomeContentService.editContent(id, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "homeContent updated successfully",
    data: result,
  });
});

const deleteContent = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.deleteContent(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "homeContent deleted successfully",
    data: result,
  });
});

// ? brand controller
const createBrand = catchAsync(async (req: Request, res: Response) => {
  let imageUrl = "";

  if (!req.file) {
    throw new ApiError(400, "Image is required");
  }

  if (req.file) {
    const uploadResult = await fileUpload.uploadSingleFileToS3(req.file);
    imageUrl = uploadResult?.url as string;
  }

  const payload = {
    logo: imageUrl,
  };
  const result = await HomeContentService.createBrand(payload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "brand created successfully",
    data: result,
  });
});

const getBrands = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.getBrands();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "brands retrieved successfully",
    data: result,
  });
});

const getSingleBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.getSingleBrand(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "brand retrieved successfully",
    data: result,
  });
});

const deleteBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await HomeContentService.deleteBrand(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "brand deleted successfully",
    data: result,
  });
});

export const HomeContentController = {
  createHomeContent,
  getContent,
  getSIngleContent,
  editContent,
  deleteContent,
  // * brand controller
  createBrand,
  getBrands,
  getSingleBrand,
  deleteBrand,
};
