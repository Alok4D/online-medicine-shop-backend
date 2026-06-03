/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/consistent-type-definitions */
/* eslint-disable @typescript-eslint/array-type */
/* eslint-disable @typescript-eslint/no-explicit-any */
import ApiError from "../../errors/apiError";
import { prisma } from "../../prisma/prisma";
import { fileUpload } from "../../utils/fileUpload";
import { openRouterClient } from "../../utils/openRouter";
import { PrismaQueryBuilder } from "../../utils/QueryBuilder";

import { parse } from "csv-parse/sync";
import pLimit from "p-limit";
import slugify from "slugify";

/* ===============================
   COMMON UTILS
================================ */

const generateSlug = (name: string) =>
  slugify(name, { lower: true, strict: true });

const generateSKU = () =>
  `MED-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

const toFloat = (v: any, def = 0) => {
  const n = Number(String(v ?? "").trim());
  return Number.isFinite(n) ? n : def;
};

const toInt = (v: any, def = 0) => {
  const n = parseInt(String(v ?? "").trim(), 10);
  return Number.isFinite(n) ? n : def;
};

const toBool = (v: any, def = false) => {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s) return def;
  return ["true", "1", "yes", "y"].includes(s);
};

const splitList = (v: any) =>
  String(v ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/* ===============================
   SINGLE CREATE PRODUCT
================================ */

const createProduct = async (payload: any) => {
  const slug = generateSlug(payload.name);
  const sku = generateSKU();

  const price = payload.price;
  const discountPrice = payload.discountPrice;
  const categoryId = payload.categoryId;
  const brandId = payload.brandId;

  if (price < 0) {
    throw new ApiError(400, "Price cannot be negative");
  }

  if (discountPrice > price) {
    throw new ApiError(400, "Discount price cannot be greater than price");
  }

  if (discountPrice < 0) {
    throw new ApiError(400, "Discount price cannot be negative");
  }

  if (categoryId === brandId) {
    throw new ApiError(400, "Category and brand cannot be the same");
  }

  const isExitsCategory = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!isExitsCategory) throw new ApiError(400, "Category not found");

  const isExitsBrand = await prisma.brand.findUnique({
    where: { id: brandId },
  });
  if (!isExitsBrand) throw new ApiError(400, "Brand not found");

  return prisma.product.create({
    data: {
      ...payload,
      slug,
      sku,
      discountPrice,
      categoryId,
      brandId,
      price,
    },
  });
};

const createDraftProduct = async (payload: any) => {
  const slug = generateSlug(payload.name);
  const sku = generateSKU();
  const status = "DRAFT";

  return prisma.product.create({
    data: {
      ...payload,
      status,
      slug,
      sku,
    },
  });
};

/* ===============================
   LIST / GET / UPDATE / DELETE
================================ */

const getProducts = async (query: Record<string, any>) => {
  const newQuery = { ...query };
  
  if (newQuery.isActive === undefined) {
    newQuery.isActive = true;
  } else if (newQuery.isActive === "all") {
    delete newQuery.isActive;
  } else {
    newQuery.isActive = newQuery.isActive === "true";
  }

  const qb = new PrismaQueryBuilder(newQuery)
    .filter()
    .status()
    .search(["name", "sku"])
    .priceRange()
    .inStock()
    .sort()
    .paginate();

  const prismaQuery = qb.build();

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      ...prismaQuery,
      ...(prismaQuery.select
        ? {}
        : {
            include: {
              category: true,
              brand: true,
              coupon: {
                select: {
                  code: true,
                  type: true,
                  value: true,
                },
              },
              reviews: true,
              _count: {
                select: {
                  reviews: true,
                },
              },
            },
          }),
    }),
    prisma.product.count({ where: prismaQuery.where }),
  ]);

  return {
    meta: qb.getMeta(total),
    data,
  };
};

const getProductById = async (id: string) => {
  return prisma.product.findUnique({
    where: { id },
    include: { category: true, brand: true, reviews: true },
  });
};

const getRelatedProducts = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { categoryId: true, brandId: true },
  });

  if (!product) throw new ApiError(404, "Product not found");

  return prisma.product.findMany({
    where: {
      id: { not: productId },
      isActive: true,
      OR: [{ categoryId: product.categoryId }, { brandId: product.brandId }],
    },
    take: 6,
  });
};

const updateProduct = async (id: string, data: any) => {
  return prisma.product.update({ where: { id }, data });
};

const deleteProduct = async (id: string) => {
  return prisma.product.delete({ where: { id } });
};

/* ===============================
   AI HELPERS
================================ */

const generateProductDescription = async (prompt: string) => {
  const aiPrompt = `
You are an e-commerce copywriter.
Input: "${prompt}"
Generate a professional SEO-friendly product description.
Rules:
- 100–120 words
- Do not ask questions
- Do not mention assumptions
`;

  const response = await openRouterClient.post("/chat/completions", {
    model: "openai/gpt-4o-mini",
    messages: [{ role: "user", content: aiPrompt }],
  });

  return response.data.choices[0].message.content.trim();
};

const generateProductSpecifications = async (prompt: string) => {
  const aiPrompt = `
You are an e-commerce product specialist.
Input: "${prompt}"
Generate product specifications.
Rules:
- One specification per line
- Short and clear
- No numbering
- No extra text
`;

  const response = await openRouterClient.post("/chat/completions", {
    model: "openai/gpt-4o-mini",
    messages: [{ role: "user", content: aiPrompt }],
  });

  return response.data.choices[0].message.content
    .split("\n")
    .map((line: string) => line.trim())
    .filter(Boolean);
};

/* ===============================
   COUPON
================================ */

const assignCouponToProduct = async (productId: string, couponId: string) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error("Product not found");

  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!coupon || !coupon.isActive) throw new Error("Invalid coupon");

  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validTo)
    throw new Error("Coupon expired");

  let discountPrice = product.price;

  if (coupon.type === "PERCENTAGE") {
    discountPrice = product.price - (product.price * coupon.value) / 100;
  } else if (coupon.type === "FIXED") {
    discountPrice = product.price - coupon.value;
  }

  if (discountPrice < 0) discountPrice = 0;

  return prisma.product.update({
    where: { id: productId },
    data: {
      couponId: coupon.id,
      discountPrice,
    },
  });
};

/* ===============================
   FEATURED / BEST SELLING
================================ */

const getFeaturedProducts = async (query: Record<string, any>) => {
  const qb = new PrismaQueryBuilder(query)
    .search(["name", "sku"])
    .priceRange()
    .inStock()
    .sort()
    .paginate();

  const prismaQuery = qb.build();

  const whereCondition = {
    ...prismaQuery.where,
    isActive: true,
    status: "INSTOCK",
    isFeatured: true,
  };

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where: whereCondition,
      orderBy: prismaQuery.orderBy,
      skip: prismaQuery.skip,
      take: prismaQuery.take,
      include: {
        brand: true,
        category: true,
        reviews: true,
        _count: {
          select: { reviews: true },
        },
      },
    }),
    prisma.product.count({ where: whereCondition }),
  ]);

  return { meta: qb.getMeta(total), data };
};

const getBestSellingProducts = async (query: Record<string, any>) => {
  const qb = new PrismaQueryBuilder(query)
    .search(["name", "sku"])
    .priceRange()
    .inStock()
    .sort()
    .paginate();

  const prismaQuery = qb.build();

  const whereCondition = {
    ...prismaQuery.where,
    isActive: true,
    status: "INSTOCK",
    isBestSellingProduct: true,
  };

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where: whereCondition,
      orderBy: prismaQuery.orderBy,
      skip: prismaQuery.skip,
      take: prismaQuery.take,
      include: {
        brand: true,
        category: true,
        reviews: true,
        _count: {
          select: { reviews: true },
        },
      },
    }),
    prisma.product.count({ where: whereCondition }),
  ]);

  return { meta: qb.getMeta(total), data };
};

/* ===============================
   BULK IMPORT FROM CSV
   CSV columns expected:
   name,description,specifications,price,discountPrice,stock,isFeatured,isBestSellingProduct,tags,sizes,category,brand,image_url,sku,slug
================================ */
// this systemq
export type ImportOptions = {
  dryRun?: boolean;
  returnProducts?: boolean;
  autoCreateBrand?: boolean;
};

const importProductsFromCsv = async (
  buffer: Buffer,
  options: ImportOptions = {},
) => {
  const dryRun = options.dryRun ?? false;
  const returnProducts = options.returnProducts ?? true;
  const autoCreateBrand = options.autoCreateBrand ?? true;

  const text = buffer.toString("utf8");

  const rows: any[] = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });

  const prepared: any[] = [];
  const errors: Array<{ row: number; reason: string }> = [];
  const skus: string[] = [];
  const seenSkus = new Set<string>();
  const imagesFallback: Array<{ row: number; originalUrl: string }> = [];

  // pLimit(1) = sequential — prevents hammering CDN and getting rate-limited
  const limit = pLimit(1);

  const categoryCache = new Map<string, string>();
  const brandCache = new Map<string, string>();

  // ✅ Load all existing slugs once
  const existingSlugsFromDB = await prisma.product.findMany({
    select: { slug: true },
  });

  const existingSlugSet = new Set(existingSlugsFromDB.map((p) => p.slug));
  const localSlugSet = new Set<string>();

  await Promise.all(
    rows.map((row: any, index: number) =>
      limit(async () => {
        const rowNumber = index + 2;

        try {
          const name = String(row.name ?? "").trim();
          if (!name) throw new Error("name is required");

          const categoryName = String(row.category ?? "").trim();
          const brandName = String(row.brand ?? "").trim();

          if (!categoryName) throw new Error("category is required");
          if (!brandName) throw new Error("brand is required");

          const price = toFloat(row.price);
          const discountPrice = toFloat(row.discountPrice, 0);
          const stock = toInt(row.stock, 0);

          if (price < 0) throw new Error("Price cannot be negative");
          if (discountPrice < 0)
            throw new Error("Discount price cannot be negative");
          if (discountPrice > price)
            throw new Error("Discount price cannot be greater than price");

          // ---------- CATEGORY (STRICT) ----------
          let categoryId = categoryCache.get(categoryName);

          if (!categoryId) {
            const category = await prisma.category.findUnique({
              where: { name: categoryName },
              select: { id: true },
            });

            if (!category)
              throw new Error(`Category not found: ${categoryName}`);

            categoryId = category.id;
            categoryCache.set(categoryName, categoryId);
          }

          // ---------- BRAND (AUTO CREATE) ----------
          let brandId = brandCache.get(brandName);

          if (!brandId) {
            let brand = await prisma.brand.findUnique({
              where: { name: brandName },
              select: { id: true },
            });

            if (!brand && autoCreateBrand) {
              brand = await prisma.brand.upsert({
                where: { name: brandName },
                update: {},
                create: {
                  name: brandName,
                  isActive: true,
                },
                select: { id: true },
              });
            }

            if (!brand) throw new Error(`Brand not found: ${brandName}`);

            brandId = brand.id;
            brandCache.set(brandName, brandId);
          }

          // ---------- SKU ----------
          const sku = String(row.sku ?? "").trim() || generateSKU();

          if (seenSkus.has(sku)) throw new Error("Duplicate SKU inside CSV");

          const existingSku = await prisma.product.findUnique({
            where: { sku },
            select: { id: true },
          });

          if (existingSku) throw new Error(`SKU already exists: ${sku}`);

          seenSkus.add(sku);
          skus.push(sku);

          // ---------- UNIQUE SLUG ----------
          let baseSlug = String(row.slug ?? "").trim() || generateSlug(name);
          let slug = baseSlug;
          let counter = 1;

          while (existingSlugSet.has(slug) || localSlugSet.has(slug)) {
            slug = `${baseSlug}-${counter++}`;
          }

          localSlugSet.add(slug);

          // ---------- OTHER FIELDS ----------
          const tags = splitList(row.tags);
          const isFeatured = toBool(row.isFeatured, false);
          const isBestSellingProduct = toBool(row.isBestSellingProduct, false);
          const isRxRequired = toBool(row.isRxRequired, false);

          // ---------- IMAGE ----------
          let imageUrls: string[] = [];
          const imageInput = String(row.image_url ?? "").trim();

          if (imageInput) {
            const inputs = imageInput
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);

            if (dryRun) {
              imageUrls = inputs;
            } else {
              const results = await Promise.all(
                inputs.map((url) =>
                  fileUpload.uploadImageUrlToS3(url, "uploads/products"),
                ),
              );

              imageUrls = results.map((r) => r.url);

              // Track fallbacks
              results.forEach((r, i) => {
                if (!r.uploaded) {
                  imagesFallback.push({
                    row: rowNumber,
                    originalUrl: inputs[i],
                  });
                }
              });
            }
          }

          prepared.push({
            name,
            slug,
            sku,
            description: String(row.description ?? "").trim() || "N/A",
            specifications:
              String(row.specifications ?? "").trim() || undefined,
            price,
            discountPrice,
            stock,
            isInStock: stock > 0,
            isActive: true,
            status: stock > 0 ? "INSTOCK" : "OUTOFSTOCK",
            isFeatured,
            isBestSellingProduct,
            isRxRequired,
            tags,
            categoryId,
            brandId,
            images: imageUrls,
          });
        } catch (e: any) {
          errors.push({
            row: rowNumber,
            reason: e?.message || "Invalid row",
          });
        }
      }),
    ),
  );

  // ---------- DRY RUN ----------
  if (dryRun) {
    return {
      totalRows: rows.length,
      validRows: prepared.length,
      invalidRows: errors.length,
      errors,
      sample: prepared.slice(0, 5),
      note: `Category create OFF. Brand autoCreate = ${autoCreateBrand}`,
    };
  }

  if (prepared.length === 0) {
    return {
      totalRows: rows.length,
      validRows: 0,
      inserted: 0,
      failed: errors.length,
      errors,
      products: [],
    };
  }

  // ---------- INSERT ----------
  await prisma.product.createMany({
    data: prepared,
  });

  let products: any[] = [];

  if (returnProducts) {
    products = await prisma.product.findMany({
      where: { sku: { in: Array.from(new Set(skus)) } },
      include: { category: true, brand: true },
    });
  }

  return {
    totalRows: rows.length,
    validRows: prepared.length,
    inserted: returnProducts ? products.length : undefined,
    failed: errors.length,
    errors,
    imagesFailed: imagesFallback.length,
    imagesFallback: imagesFallback.length > 0 ? imagesFallback : undefined,
    products: returnProducts ? products : undefined,
  };
};

/* ===============================
   EXPORT
================================ */

const updatePriceByCategory = async (payload: {
  categoryId: string;
  percentage: number;
  validFrom: string;
  validTo: string;
}) => {
  const { categoryId, percentage, validFrom, validTo } = payload;

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!category) throw new ApiError(404, "Category not found");

  // Update Category discount settings
  await prisma.category.update({
    where: { id: categoryId },
    data: {
      discountPercentage: Number(percentage),
      discountValidFrom: new Date(validFrom),
      discountValidTo: new Date(validTo),
    },
  });

  const fromDate = new Date(validFrom);
  const toDate = new Date(validTo);
  const now = new Date();
  const isCurrentlyActive = now >= fromDate && now <= toDate;

  // Use MongoDB raw update for maximum performance (O(1) database request)
  // This updates all matching products in a single operation on the DB side.
  const result = await (prisma as any).$runCommandRaw({
    update: "products",
    updates: [
      {
        q: { categoryId: { $oid: categoryId } },
        u: [
          {
            $set: {
              discountPrice: isCurrentlyActive
                ? {
                    $round: [
                      {
                        $subtract: [
                          "$price",
                          {
                            $divide: [
                              { $multiply: ["$price", Number(percentage)] },
                              100,
                            ],
                          },
                        ],
                      },
                      2,
                    ],
                  }
                : "$price",
            },
          },
          {
            $set: {
              // Ensure discountPrice is never negative
              discountPrice: { $max: [0, "$discountPrice"] },
            },
          },
        ],
        multi: true,
      },
    ],
  });

  return { count: result.nModified || 0 };
};

/* ===============================
   BULK ACTIONS
================================ */

const bulkUpdateBrandProductsStatus = async (brandId: string, isActive: boolean) => {
  const brand = await prisma.brand.findUnique({ where: { id: brandId } });
  if (!brand) throw new ApiError(404, "Brand not found");

  const [updatedBrand, updatedProducts] = await prisma.$transaction([
    prisma.brand.update({
      where: { id: brandId },
      data: { isActive },
    }),
    prisma.product.updateMany({
      where: { brandId },
      data: { isActive },
    })
  ]);

  return { brand: updatedBrand, count: updatedProducts.count };
};

const autoHideOutofStockProducts = async () => {
  const result = await prisma.product.updateMany({
    where: { stock: { lte: 0 } },
    data: { 
      isActive: false,
      status: "OUTOFSTOCK",
      isInStock: false
    },
  });
  return { count: result.count };
};

export const ProductService = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getRelatedProducts,
  generateProductDescription,
  generateProductSpecifications,
  assignCouponToProduct,
  createDraftProduct,
  getFeaturedProducts,
  getBestSellingProducts,
  importProductsFromCsv,
  updatePriceByCategory,
  bulkUpdateBrandProductsStatus,
  autoHideOutofStockProducts,
};
