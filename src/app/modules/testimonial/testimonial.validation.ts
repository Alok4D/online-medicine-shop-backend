import { z } from "zod";

const createTestimonialValidationSchema = z.object({
    body: z.object({
        description: z.string().min(1, "Description is required"),
        links: z.string().optional(),
        profileName: z.string().min(1, "Profile name is required"),
        location: z.string().min(1, "Location is required"),
    }),
});

export const testimonialValidation = {
    createTestimonialValidationSchema,
};
