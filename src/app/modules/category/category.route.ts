import { Router } from "express";
import { CategoryController } from "./category.controller";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import { categorySchema } from "./category.valdation";

const router = Router();

router.get("/discounted-categories", CategoryController.getDiscountedCategories);

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  validateRequest(categorySchema.createCategorySchema),
  CategoryController.createCategory,
);

router.get("/", CategoryController.getAllCategories);

router.get(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  CategoryController.getSingleCategory,
);

router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  CategoryController.updateCategory,
);

router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  CategoryController.deleteCategory,
);

export const CategoryRoutes = router;
