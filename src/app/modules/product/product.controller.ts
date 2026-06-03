/* eslint-disable @typescript-eslint/no-unused-vars */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import ApiError from '../../errors/apiError';
import catchAsync from '../../utils/catchAsync';
import { fileUpload } from '../../utils/fileUpload';
import sendResponse from '../../utils/sendResponse';
import { ProductService } from './product.service';
import { productSchema } from './product.validation';

const safeJsonParse = (value: any) => {
  try {
    return value ? JSON.parse(value) : {};
  } catch {
    throw new ApiError(400, "Invalid JSON in 'data' field");
  }
};

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const parsedData = safeJsonParse(req.body.data);

  const validatedData = productSchema.createProductSchema.parse(parsedData);

  const files = req.files as Record<string, Express.Multer.File[]>;
  const allFiles: Express.Multer.File[] = [];

  if (files?.image) allFiles.push(...files.image);
  if (files?.images) allFiles.push(...files.images);

  if (allFiles.length === 0) {
    throw new ApiError(400, 'At least one image is required');
  }

  const uploadResults = await fileUpload.uploadMultipleFilesToS3(allFiles);
  const urls = uploadResults.map((r) => r.url);

  let images: string | undefined;
  let multipleImages: string[] = [];

  if (urls.length === 1) {
    images = urls[0];
  } else {
    multipleImages = urls;
  }

  const payload = {
    ...validatedData,
    images,
    multipleImages,
  };

  const result = await ProductService.createProduct(payload);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Product created successfully',
    data: result,
  });
});

const createDraftProduct = catchAsync(async (req: Request, res: Response) => {
  const parsedData = safeJsonParse(req.body.data);

  const validatedData = productSchema.createProductSchema.parse(parsedData);

  const files = req.files as Record<string, Express.Multer.File[]>;
  const allFiles: Express.Multer.File[] = [];

  if (files?.image) allFiles.push(...files.image);
  if (files?.images) allFiles.push(...files.images);

  if (allFiles.length === 0) {
    throw new ApiError(400, 'At least one image is required');
  }

  const uploadResults = await fileUpload.uploadMultipleFilesToS3(allFiles);
  const urls = uploadResults.map((r) => r.url);

  let images: string | undefined;
  let multipleImages: string[] = [];

  if (urls.length === 1) {
    images = urls[0];
  } else {
    multipleImages = urls;
  }

  const payload = {
    ...validatedData,
    images,
    multipleImages,
  };

  const result = await ProductService.createDraftProduct(payload);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Draft product created successfully',
    data: result,
  });
});

// const importProductsFromCsv = catchAsync(
//   async (req: Request, res: Response) => {
//     if (!req.file?.buffer) {
//       throw new ApiError(400, "CSV file required (form-data key: file)");
//     }

//     const dryRun = String(req.query.dryRun ?? "false") === "true";
//     const returnProducts =
//       String(req.query.returnProducts ?? "true") === "true";

//     const autoCreateBrand =
//       String(req.query.autoCreateBrand ?? "true") === "true";

//     const result = await ProductService.importProductsFromCsv(req.file.buffer, {
//       dryRun,
//       returnProducts,
//       autoCreateBrand,
//     });

//     sendResponse(res, {
//       statusCode: 200,
//       success: true,
//       message: dryRun
//         ? "Dry-run successful. No data inserted."
//         : "Products imported successfully",
//       data: result,
//     });
//   },
// );

const importProductsFromCsv = catchAsync(
  async (req: Request, res: Response) => {
    if (!req.file?.buffer) {
      throw new ApiError(400, 'CSV file required (form-data key: file)');
    }

    const dryRun = String(req.query.dryRun ?? 'false') === 'true';
    const returnProducts =
      String(req.query.returnProducts ?? 'true') === 'true';

    // ✅ brand auto-create control (default true)
    const autoCreateBrand =
      String(req.query.autoCreateBrand ?? 'true') === 'true';

    const result = await ProductService.importProductsFromCsv(req.file.buffer, {
      dryRun,
      returnProducts,
      autoCreateBrand,
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: dryRun
        ? 'Dry-run successful. No data inserted.'
        : 'Products imported successfully',
      data: result,
    });
  },
);

const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getProducts(req.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Products retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getProductById(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Product retrieved successfully',
    data: result,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const parsedData = safeJsonParse(req.body.data);

  const validatedData = productSchema.updateProductSchema.parse(parsedData);

  let imageUrls: string[] | undefined;

  const files = req.files as Record<string, Express.Multer.File[]>;
  const allFiles: Express.Multer.File[] = [];

  if (files?.image) allFiles.push(...files.image);
  if (files?.images) allFiles.push(...files.images);

  let images: string | undefined;
  let multipleImages: string[] | undefined;

  if (allFiles.length > 0) {
    const uploadResults = await fileUpload.uploadMultipleFilesToS3(allFiles);
    const urls = uploadResults.map((r) => r.url);

    if (urls.length === 1) {
      images = urls[0];
      multipleImages = []; // Reset multiple if a single image is provided
    } else {
      multipleImages = urls;
      images = ''; // Clear single image if multiple provided
    }
  }

  const payload = {
    ...validatedData,
    ...(images !== undefined && { images }),
    ...(multipleImages !== undefined && { multipleImages }),
  };

  const result = await ProductService.updateProduct(req.params.id, payload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Product updated successfully',
    data: result,
  });
});

const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.deleteProduct(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Product deleted successfully',
    data: result,
  });
});

const getRelatedProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getRelatedProducts(req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Related products retrieved successfully',
    data: result,
  });
});

const generateProductDescription = catchAsync(
  async (req: Request, res: Response) => {
    const { prompt } = req.body;

    if (!prompt) {
      throw new ApiError(400, 'Prompt text is required');
    }

    const description = await ProductService.generateProductDescription(prompt);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Product description generated successfully',
      data: { description },
    });
  },
);

const generateProductSpecifications = catchAsync(
  async (req: Request, res: Response) => {
    const { prompt } = req.body;

    if (!prompt) {
      throw new ApiError(400, 'Prompt text is required');
    }

    const specs = await ProductService.generateProductSpecifications(prompt);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Product specifications generated successfully',
      data: { specifications: specs },
    });
  },
);

const assignCoupon = catchAsync(async (req: Request, res: Response) => {
  const { productId } = req.params;
  const { couponId } = req.body;

  const result = await ProductService.assignCouponToProduct(
    productId,
    couponId,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Coupon assigned to product successfully',
    data: result,
  });
});

const getFeaturedProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getFeaturedProducts(req.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Featured products retrieved successfully',
    data: result,
  });
});

const getBestSellingProducts = catchAsync(
  async (req: Request, res: Response) => {
    const result = await ProductService.getBestSellingProducts(req.query);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Best selling products retrieved successfully',
      data: result,
    });
  },
);

const updateCategoryPrices = catchAsync(async (req: Request, res: Response) => {
  const { categoryId, percentage, validFrom, validTo } = req.body;

  if (!categoryId || percentage === undefined || !validFrom || !validTo) {
    throw new ApiError(
      400,
      'categoryId, percentage, validFrom and validTo are required',
    );
  }

  const result = await ProductService.updatePriceByCategory({
    categoryId,
    percentage,
    validFrom,
    validTo,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `Category discount applied successfully for ${result.count} products`,
    data: result,
  });
});

const updateBrandProductsStatus = catchAsync(async (req: Request, res: Response) => {
  const { brandId } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    throw new ApiError(400, "isActive boolean field is required");
  }

  const result = await ProductService.bulkUpdateBrandProductsStatus(brandId, isActive);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `Products ${isActive ? 'activated' : 'hidden/inactivated'} successfully for the brand`,
    data: result,
  });
});

const hideOutOfStockProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.autoHideOutofStockProducts();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `${result.count} out-of-stock products were hidden successfully`,
    data: result,
  });
});

export const ProductController = {
  createProduct,
  createDraftProduct,
  importProductsFromCsv,

  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  getRelatedProducts,

  generateProductDescription,
  generateProductSpecifications,

  assignCoupon,
  getFeaturedProducts,
  getBestSellingProducts,
  updateCategoryPrices,
  updateBrandProductsStatus,
  hideOutOfStockProducts,
};
