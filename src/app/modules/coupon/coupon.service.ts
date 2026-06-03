/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { CouponType } from "@prisma/client";
import { prisma } from "../../prisma/prisma";

const createCoupon = async (payload: any) => {
  return prisma.coupon.create({
    data: payload,
  });
};

const getAllCoupons = async () => {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();

  return coupons.map((coupon) => {
    let status: "Active" | "Expired" | "Inactive";

    if (!coupon.isActive) {
      status = "Inactive";
    } else if (coupon.validTo < now) {
      status = "Expired";
    } else {
      status = "Active";
    }

    return { ...coupon, status };
  });
};

// 🔥 APPLY COUPON SERVICE
const applyCouponFromCart = async (userId: string, code: string) => {
  // 1️⃣ Load cart
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  // 2️⃣ Calculate subtotal + productIds
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const productIds = cart.items.map((item) => item.product.id);

  // 3️⃣ Find coupon
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase() },
    include: { products: { select: { id: true } } },
  });

  if (!coupon) throw new Error("Invalid coupon code");
  if (!coupon.isActive) throw new Error("Coupon is inactive");

  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validTo) {
    throw new Error("Coupon has expired");
  }

  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw new Error("Coupon usage limit reached");
  }

  // 4️⃣ Product restriction check
  let eligibleSubtotal = 0;

  if (coupon.products.length > 0) {
    const allowedIds = new Set(coupon.products.map((p) => p.id));
    const eligibleItems = cart.items.filter((item) =>
      allowedIds.has(item.product.id),
    );

    if (eligibleItems.length === 0) {
      throw new Error("Coupon not applicable for these products");
    }

    // Apply discount only to a single eligible product (highest price)
    eligibleSubtotal = Math.max(
      ...eligibleItems.map((item) => item.product.price),
    );
  } else {
    // If no specific product is required, apply to a single highest price item in the cart
    eligibleSubtotal = Math.max(
      ...cart.items.map((item) => item.product.price),
    );
  }

  // 5️⃣ Calculate discount
  let discount = 0;

  if (coupon.type === CouponType.PERCENTAGE) {
    discount = (eligibleSubtotal * coupon.value) / 100;
  }

  if (coupon.type === CouponType.FIXED) {
    discount = coupon.value;
  }

  if (discount > eligibleSubtotal) discount = eligibleSubtotal;

  const discountedSubtotal = subtotal - discount;

  let shipping = 0;
  let tax = 0;

  if (discountedSubtotal > 0) {
    const shippingRules = await prisma.shipping.findMany({
      where: { isActive: true },
      orderBy: { minPrice: "desc" },
    });

    for (const rule of shippingRules) {
      // Treat maxPrice = 0 or maxPrice missing/null (if it were possible) as infinity
      const maxPriceCheck = rule.maxPrice === 0 ? Infinity : rule.maxPrice;

      if (
        discountedSubtotal >= rule.minPrice &&
        discountedSubtotal <= maxPriceCheck
      ) {
        shipping = rule.shippingCharge;
        break;
      }
    }
  }

  const total = Number((discountedSubtotal + tax + shipping).toFixed(2));

  return {
    couponId: coupon.id,
    code: coupon.code,
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    tax,
    shipping,
    total,
  };
};
const updateCouponStatus = async (id: string, payload: any) => {
  return prisma.coupon.update({
    where: { id },
    data: payload,
  });
};

// DELETE
const deleteCoupon = async (id: string) => {
  return prisma.coupon.delete({
    where: { id },
  });
};

export const CouponService = {
  createCoupon,
  getAllCoupons,
  applyCouponFromCart,
  updateCouponStatus,
  deleteCoupon,
};
