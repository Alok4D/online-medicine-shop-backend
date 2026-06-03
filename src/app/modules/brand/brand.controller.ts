/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { BrandService } from './brand.service';

const createBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandService.createBrand(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Brand created successfully',
    data: result,
  });
});

// const getAllBrands = catchAsync(async (req: Request, res: Response) => {
//   const result = await BrandService.getBrands(req.query);

//   sendResponse(res, {
//     statusCode: 200,
//     success: true,
//     message: "Brands retrieved successfully",
//     data: result,
//   });
// });

const getAllBrands = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandService.getBrands();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Brands retrieved successfully',
    data: result,
  });
});

const getBrandById = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandService.getBrandById(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Brand retrieved successfully',
    data: result,
  });
});

const updateBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandService.updateBrand(req.params.id, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Brand updated successfully',
    data: result,
  });
});

const deleteBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandService.deleteBrand(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Brand deleted successfully',
    data: result,
  });
});

const bulkReview = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { rating, comment } = req.body;
  const user = (req as any).user;

  const result = await BrandService.bulkReviewProducts(id, user.userId, {
    rating,
    comment,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bulk reviews added successfully',
    data: result,
  });
});

export const BrandController = {
  createBrand,
  getAllBrands,
  updateBrand,
  deleteBrand,
  getBrandById,
  bulkReview,
};
