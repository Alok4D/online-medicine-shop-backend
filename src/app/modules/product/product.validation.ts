import { z } from "zod";

export const ProductSizeEnum = z.enum([
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
]);

const createProductSchema = z.object({
    name: z.string(),
    // slug: z.string(),
    // sku: z.string(),
    description: z.string(),
    specifications: z.string(),
    price: z.number(),
    stock: z.number(),
    discountPrice: z.number().optional(),
    isFeatured: z.boolean().default(false),
    isBestSellingProduct: z.boolean().default(false),
    isRxRequired: z.boolean().default(false),
    // images: z.string().url(),
    tags: z.array(z.string()),
    categoryId: z.string(),
    brandId: z.string(),
    sizes: z.array(ProductSizeEnum).optional(),
});

const updateProductSchema = createProductSchema.partial();

export const productSchema = {
    createProductSchema,
    updateProductSchema
}