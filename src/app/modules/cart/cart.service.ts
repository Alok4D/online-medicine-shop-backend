import { Prisma } from '@prisma/client';
import { prisma } from '../../prisma/prisma';

const addToCart = async (
  userId: string,
  payload: { productId: string; quantity?: number },
) => {
  const { productId, quantity = 1 } = payload;

  if (quantity < 1) {
    throw new Error('Quantity must be at least 1');
  }

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      throw new Error('Product not found');
    }

    let cart = await tx.cart.findUnique({
      where: { userId },
      include: { items: true },
    });

    if (!cart) {
      cart = await tx.cart.create({
        data: { userId },
        include: { items: true },
      });
    }

    const existingItem = cart.items.find(
      (item) => item.productId === productId,
    );

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;

      if (newQty > product.stock) {
        throw new Error('Requested quantity exceeds stock');
      }

      await tx.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      if (quantity > product.stock) {
        throw new Error('Requested quantity exceeds stock');
      }

      await tx.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
          price: product?.discountPrice as number,
        },
      });
    }

    return getMyCart(userId, tx);
  });
};

const updateCartItemQuantity = async (
  userId: string,
  cartItemId: string,
  quantity: number,
) => {
  if (quantity < 1) {
    throw new Error('Quantity must be at least 1');
  }

  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    const cartItem = await tx.cartItem.findUnique({
      where: { id: cartItemId },
      include: { product: true },
    });

    if (!cartItem || cartItem.cartId !== cart.id) {
      throw new Error('Cart item not found');
    }

    if (quantity > cartItem.product.stock) {
      throw new Error('Requested quantity exceeds stock');
    }

    await tx.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
    });

    return getMyCart(userId, tx);
  });
};

const removeCartItem = async (userId: string, cartItemId: string) => {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    const cartItem = await tx.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!cartItem || cartItem.cartId !== cart.id) {
      throw new Error('Cart item not found');
    }

    await tx.cartItem.delete({
      where: { id: cartItemId },
    });

    return getMyCart(userId, tx);
  });
};

const getMyCart = async (
  userId: string,
  db: Prisma.TransactionClient | typeof prisma = prisma,
) => {
  const cart = await db.cart.findUnique({
    where: { userId },
    select: {
      items: {
        select: {
          id: true,
          quantity: true,
          price: true,
          product: {
            select: {
              id: true,
              name: true,
              images: true,
              multipleImages: true,
              category: {
                select: {
                  name: true,
                  id: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!cart) return null;

  const items = cart.items.map((item) => {
    const itemTotal = item.price * item.quantity;

    return {
      cartItemId: item.id,
      productId: item.product.id,
      name: item.product.name,
      image: item.product.images || item.product.multipleImages[0],
      category: item.product.category.id,
      price: item.price,
      quantity: item.quantity,
      itemTotal,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.itemTotal, 0);

  // Calculate shipping and tax
  let shipping = 0;
  const tax = 0;
  // console.log(subtotal);
  if (subtotal > 0) {
    const shippingRules = await db.shipping.findMany({
      where: { isActive: true },
      orderBy: { minPrice: 'desc' },
    });

    for (const rule of shippingRules) {
      const maxPriceCheck = rule.maxPrice === 0 ? Infinity : rule.maxPrice;

      if (subtotal >= rule.minPrice && subtotal <= maxPriceCheck) {
        shipping = rule.shippingCharge;
        break;
      }
    }
  }

  const total = +(subtotal + shipping + tax).toFixed(2);

  return {
    items,
    summary: {
      subtotal,
      shipping,
      tax,
      total,
    },
  };
};

const mergeCart = async (
  userId: string,
  items: { productId: string; quantity: number }[],
) => {
  if (!items || items.length === 0) {
    return getMyCart(userId);
  }

  for (const item of items) {
    await addToCart(userId, {
      productId: item.productId,
      quantity: item.quantity,
    });
  }

  return getMyCart(userId);
};

export const CartService = {
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  getMyCart,
  mergeCart,
};
