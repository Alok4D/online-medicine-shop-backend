import { z } from "zod";

const createContactSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    message: z.string(),
    phoneNumber: z.string(),
    subject: z.string(),
});

export const contactSchema = {
    createContactSchema,
};