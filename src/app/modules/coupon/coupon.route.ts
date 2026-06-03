import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { CouponController } from "./coupon.controller";

const router = express.Router();

// APPLY COUPON (Checkout)
router.post(
  "/apply",
  auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN),
  CouponController.applyCoupon,
);

// ADMIN
router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.USER, UserRole.SUPERADMIN),
  CouponController.createCoupon,
);

// src/app/modules/coupon/coupon.route.ts
router.post(
  "/apply",
  auth(UserRole.USER, UserRole.ADMIN),
  CouponController.applyCoupon,
);

router.get(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  CouponController.getCoupons,
);

router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  CouponController.updateCoupon,
);

router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  CouponController.deleteCoupon,
);

export const CouponRoutes = router;
