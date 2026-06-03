import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { fileUpload } from "../../utils/fileUpload";
import { BannerController } from "./banner.controller";

const router = express.Router();

// Admin banner create
router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  fileUpload.upload.single("file"),
  BannerController.createBanner,
);

// Admin banner get all
router.get("/", BannerController.getallBanner);

router.patch(
  "/toggle/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  BannerController.toggleBanner,
);

// Admin banner delete
router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  BannerController.deleteBanner,
);

export const BannerRoutes = router;
