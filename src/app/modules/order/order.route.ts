import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { OrderController } from "./order.controller";

const router = express.Router();

router.post(
  "/checkout/cart",
  auth(UserRole.ADMIN, UserRole.USER, UserRole.SUPERADMIN),
  OrderController.createOrderFromCart,
);
router.post(
  "/confirm",
  auth(UserRole.ADMIN, UserRole.USER, UserRole.SUPERADMIN),
  OrderController.confirmPayment,
);

router.get(
  "/my-orders",
  auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN),
  OrderController.getMyOrders,
);

router.get(
  "/my-order/:orderId",
  auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN),
  OrderController.getSingleOrder,
);

router.get(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  OrderController.getAllOrders,
);

router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.USER, UserRole.SUPERADMIN),
  OrderController.updateOrderStaus,
);

export const OrderRoutes = router;
