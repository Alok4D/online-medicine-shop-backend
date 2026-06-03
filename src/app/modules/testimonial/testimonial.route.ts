import { Router } from "express";
import auth from "../../middlewares/auth";
import { fileUpload } from "../../utils/fileUpload";
import { TestimonialController } from "./testimonial.controller";

const router = Router();

router.post(
  "/create-testimonial",
  auth(),
  fileUpload.upload.single("profilePhoto"),
  TestimonialController.createTestimonial,
);

router.get("/get-all", TestimonialController.getAllTestimonials);

router.delete(
  "/delete-testimonial/:id",
  auth(),
  TestimonialController.deleteTestimonial,
);

export const TestimonialRoutes = router;
