import { UserRole } from "@prisma/client";
import { Router } from "express";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { BrandController } from "./brand.controller";
import { brandSchema } from "./brand.valdation";

const router = Router();

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  BrandController.createBrand,
);

router.get("/", BrandController.getAllBrands);

router.get("/:id", BrandController.getBrandById);

router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  BrandController.updateBrand,
);

router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  BrandController.deleteBrand,
);

router.post(
  "/:id/bulk-review",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  validateRequest(brandSchema.bulkReviewSchema),
  BrandController.bulkReview,
);

export const BrandRoutes = router;
