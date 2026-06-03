import { z } from "zod";

const createCategorySchema = z.object({
    name: z.string().min(2),
    // slug: z.string(),
    description: z.string().optional(),
});

const updateCategorySchema = createCategorySchema.partial();


export const categorySchema = {
    createCategorySchema,
    updateCategorySchema
}