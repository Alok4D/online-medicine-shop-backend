import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { fileUpload } from "../../utils/fileUpload";
import { ProductBannerController } from "./productBanner.controller";

const router = express.Router();

// create product banner
router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  fileUpload.upload.single("file"),
  ProductBannerController.createProductBanner,
);

// toggle product banner
router.patch(
  "/toggle/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  ProductBannerController.toggleProductBanner,
);

// get all product banners
router.get(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  ProductBannerController.getAllProductBanner,
);

// delete product banner
router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  ProductBannerController.deleteProductBanner,
);

export const ProductBannerRoutes = router;
