import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { ReviewController } from "./review.controller";

const router = express.Router();

router.post("/:productId", auth(UserRole.USER), ReviewController.createReview);

router.get("/:productId", ReviewController.getProductReviews);

export const ReviewRoutes = router;
