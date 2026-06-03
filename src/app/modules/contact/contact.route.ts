import { Router } from "express";
import { ContactController } from "./contact.controller";
import validateRequest from "../../middlewares/validateRequest";
import { contactSchema } from "./contact.validation";

const router = Router();

router.post("/",
    validateRequest(contactSchema.createContactSchema),
    ContactController.createContact);

export const ContactRoutes = router;