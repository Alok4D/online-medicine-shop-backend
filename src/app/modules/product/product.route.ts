import { UserRole } from "@prisma/client";
import { Router } from "express";
import auth from "../../middlewares/auth";

import { csvUpload } from "../../utils/csvUpload";

import { fileUpload } from "../../utils/fileUpload";
import { ProductController } from "./product.controller";

const router = Router();

router.post(
  "/import-csv",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  csvUpload.single("file"),
  ProductController.importProductsFromCsv,
);

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  fileUpload.upload.fields([
    { name: "image", maxCount: 10 },
    { name: "images", maxCount: 10 },
  ]),
  ProductController.createProduct,
);

// router.post(
//   "/",
//   auth(UserRole.ADMIN, UserRole.SUPERADMIN),
//   fileUpload.upload.fields([
//     { name: "image", maxCount: 1 },
//     { name: "images", maxCount: 10 },
//   ]),
//   ProductController.createProduct,
// );

router.post(
  "/draft",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  fileUpload.upload.fields([
    { name: "image", maxCount: 10 },
    { name: "images", maxCount: 10 },
  ]),
  ProductController.createDraftProduct,
);

router.get("/", ProductController.getAllProducts);

router.get("/featured", ProductController.getFeaturedProducts);

router.get("/best-selling", ProductController.getBestSellingProducts);

router.get("/:id", ProductController.getSingleProduct);

router.post("/ai/description", ProductController.generateProductDescription);
router.post(
  "/ai/specifications",
  ProductController.generateProductSpecifications,
);

router.get("/related/:id", ProductController.getRelatedProducts);

router.patch(
  "/brand/:brandId/status",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.USER),
  ProductController.updateBrandProductsStatus,
);

router.patch(
  "/category-price-update",
  auth(UserRole.ADMIN, UserRole.USER, UserRole.SUPERADMIN),
  ProductController.updateCategoryPrices,
);

router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  fileUpload.upload.fields([
    { name: "image", maxCount: 10 },
    { name: "images", maxCount: 10 },
  ]),
  ProductController.updateProduct,
);

router.patch(
  "/assign-coupon/:productId",
  auth("ADMIN"),
  ProductController.assignCoupon,
);
router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  ProductController.deleteProduct,
);

export const ProductRoutes = router;
