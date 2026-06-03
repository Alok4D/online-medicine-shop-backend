import { UserRole } from "@prisma/client";
import { Router } from "express";
import auth from "../../middlewares/auth";
import { FaqController } from "./faq.controller";

const router = Router();

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  FaqController.createFaq,
);
router.get("/", FaqController.getAllFaqs);
router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  FaqController.updateFaq,
);
router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  FaqController.deleteFaq,
);

export const FaqRoutes = router;
