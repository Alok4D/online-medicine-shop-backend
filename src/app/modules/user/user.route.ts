import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { fileUpload } from "../../utils/fileUpload";
import { UserController } from "./user.controller";
import { userValidation } from "./user.validation";

const router = express.Router();

// Existing routes
router.post(
  "/",
  validateRequest(userValidation.createUserValidationSchema),
  UserController.createUser,
);

router.patch(
  "/update-profile",
  fileUpload.upload.single("file"),
  auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN),
  UserController.userUpdateProfile,
);

// Get current user (protected)
router.get(
  "/me",
  auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN),
  UserController.getSingleUser,
);

// GET ALL USERS (protected)
router.get(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  UserController.getAllUsers,
);

// FIND USER BY ID (protected)
router.get(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  UserController.getFindUserById,
);

// DELETE USER BY ID (protected)
router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  UserController.deleteUser,
);

//  update role
router.patch("/role/:id", auth(UserRole.SUPERADMIN), UserController.updateRole);

export const UserRoutes = router;
