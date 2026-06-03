import { z } from "zod";

/**
 * Item Schema
 */
const quoteItemSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required").max(100, "SKU too long"),

  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(500, "Description too long"),

  uom: z.string().trim().min(1, "UOM is required").max(50, "UOM too long"),

  quantity: z
    .number()
    .int("Quantity must be an integer")
    .min(1, "Quantity must be at least 1"),
});

/**
 * Main Schema
 */
export const createQuoteRequestSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(1, "Company name is required")
    .max(200, "Company name too long"),

  contactName: z
    .string()
    .trim()
    .min(1, "Contact name is required")
    .max(200, "Contact name too long"),

  address: z
    .string()
    .trim()
    .min(1, "Address is required")
    .max(500, "Address too long"),

  email: z.string().trim().email("Invalid email format"),

  phone: z
    .string()
    .trim()
    .min(6, "Phone number too short")
    .max(20, "Phone number too long"),

  fax: z.string().trim().max(50, "Fax too long").optional(),

  comment: z.string().trim().max(1000, "Comment too long").optional(),

  items: z.array(quoteItemSchema).min(1, "At least one item is required"),
});

export const updateQuoteRequestSchema = createQuoteRequestSchema.partial();
