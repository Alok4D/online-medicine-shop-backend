import { z } from "zod";

const createBrandSchema = z.object({
    name: z.string(),
    slug: z.string().optional(),
    logo: z.string().url().optional(),
    description: z.string().optional(),
});

const updateBrandSchema = createBrandSchema.partial();

const bulkReviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

export const brandSchema = {
    createBrandSchema,
    updateBrandSchema,
    bulkReviewSchema,
}