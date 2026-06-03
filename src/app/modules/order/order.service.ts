/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { OrderStatus } from '@prisma/client';
import { prisma } from '../../prisma/prisma';
import { capturePaypalOrder, createPaypalOrder } from '../../utils/paypal';
import { createStripeSession, retrieveStripeSession } from '../../utils/stripe';

import { CouponType } from '@prisma/client';

const createOrderFromCart = async (userId: string, payload: any) => {
  // 1) Read cart + calculate outside transaction (no writes yet)
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  });

  if (!cart || cart.items.length === 0) throw new Error('Cart is empty');

  const subtotal = cart.items.reduce(
    (sum, i) => sum + i.product.discountPrice! * i.quantity,
    0,
  );

  // 2) Coupon validation (read-only) outside transaction
  let couponId: string | undefined = undefined;
  let discount = 0;

  if (payload.couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: payload.couponCode.toUpperCase() },
      include: { products: { select: { id: true } } },
    });

    if (!coupon) throw new Error('Invalid coupon code');
    if (!coupon.isActive) throw new Error('Coupon is inactive');

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validTo)
      throw new Error('Coupon has expired');
    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit)
      throw new Error('Coupon usage limit reached');

    if (coupon.products.length > 0) {
      const allowed = new Set(coupon.products.map((p) => p.id));
      const eligible = cart.items.some((i) => allowed.has(i.product.id));
      if (!eligible)
        throw new Error('Coupon not applicable for these products');
    }

    discount =
      coupon.type === CouponType.PERCENTAGE
        ? (subtotal * coupon.value) / 100
        : coupon.value;

    if (discount > subtotal) discount = subtotal;

    couponId = coupon.id;
  }

  // 3) Totals
  const discountedSubtotal = subtotal - discount;
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const shipping = subtotal >= 100 ? 0 : 10;
  const total = Number((discountedSubtotal + tax + shipping).toFixed(2));

  const ordersNumber = `ORD-${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 7)
    .toUpperCase()}`;

  // 4) ✅ Paypal/Stripe call OUTSIDE transaction
  const isStripe = payload.paymentMethod === 'stripe';

  let trxId = '';
  let paymentMethodType = 'paypal';
  let paymentData: any = {};

  if (isStripe) {
    const stripeSession = await createStripeSession(
      total,
      userId,
      ordersNumber,
    );
    trxId = stripeSession.id;
    paymentMethodType = 'stripe';
    paymentData = {
      approveLink: stripeSession.url,
      paymentId: stripeSession.id,
    };
  } else {
    const paypalOrder = await createPaypalOrder(total);
    trxId = paypalOrder.id;
    paymentMethodType = 'paypal';
    paymentData = {
      approveLink: paypalOrder.links.find(
        (link: any) => link.rel === 'approve' || link.rel === 'payer-action',
      )?.href,
      paymentId: paypalOrder.id,
    };
  }

  // 5) ✅ Only DB writes inside transaction
  return prisma.$transaction(async (tx) => {
    const savedAddress = await tx.address.create({
      data: { ...payload.address, userId },
    });

    const order = await tx.order.create({
      data: {
        userId,
        ordersNumber,
        addressId: savedAddress.id,
        subtotal,
        discount,
        tax,
        shipping,
        total,
        status: OrderStatus.PENDING,
        couponId,
      },
    });

    await tx.orderItem.createMany({
      data: cart.items.map((item) => ({
        orderId: order.id,
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      })),
    });

    await tx.payment.create({
      data: {
        orderId: order.id,
        amount: total,
        trxId: trxId,
        status: 'PENDING',
        method: paymentMethodType,
      },
    });

    return {
      orderId: order.id,
      ordersNumber,
      status: order.status,
      user: userId,
      payment: paymentData,
      address: savedAddress,
      summary: { subtotal, discount, tax, shipping, total },
      items: cart.items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images,
        quantity: item.quantity,
        unitPrice: item.product.discountPrice,
        itemTotal: item.product.discountPrice! * item.quantity,
      })),
    };
  });
};

const confirmPayment = async (userId: string, paymentId: string) => {
  // 🔎 1️⃣ Check payment in DB first
  const existingPayment = await prisma.payment.findFirst({
    where: {
      trxId: paymentId,
      order: { userId },
    },
    include: {
      order: true,
    },
  });

  if (!existingPayment) {
    throw new Error('Payment not found');
  }

  // 🔥 2️⃣ Idempotency Check (Already Confirmed)
  if (existingPayment.status === 'SUCCESS') {
    return {
      success: true,
      message: 'Payment already confirmed',
      orderId: existingPayment.orderId,
      orderStatus: existingPayment.order.status,
      payment: {
        paymentId: existingPayment.trxId,
        status: existingPayment.status,
        amount: existingPayment.amount,
        method: existingPayment.method,
        paypalStatus: 'COMPLETED',
      },
    };
  }

  // 💳 3️⃣ Capture from Payment Gateway (outside transaction)
  let paymentStatus = '';

  if (existingPayment.method === 'stripe') {
    const session = await retrieveStripeSession(paymentId);
    if (session.payment_status === 'paid') {
      paymentStatus = 'COMPLETED';
    } else {
      return {
        success: false,
        stage: 'STRIPE_CHECKOUT',
        message: 'Payment not completed from Stripe',
        stripeStatus: session.payment_status,
      };
    }
  } else {
    const captureResult = await capturePaypalOrder(paymentId);
    if (captureResult.status !== 'COMPLETED') {
      return {
        success: false,
        stage: 'PAYPAL_CAPTURE',
        message: 'Payment not completed from PayPal',
        paypalStatus: captureResult.status,
      };
    }
    paymentStatus = captureResult.status;
  }

  // 🗄️ 4️⃣ Only DB writes inside transaction
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: existingPayment.id },
      include: {
        order: { include: { items: true } },
      },
    });

    if (!payment) throw new Error('Payment not found');

    // ✅ Update payment status
    const updatedPayment = await tx.payment.update({
      where: { id: payment.id },
      data: { status: 'SUCCESS' },
    });

    // ✅ Update order status
    const updatedOrder = await tx.order.update({
      where: { id: payment.orderId },
      data: { status: OrderStatus.PROCESSING },
    });

    // ✅ Update product stock & sold count
    for (const item of payment.order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          soldCount: { increment: item.quantity },
        },
      });
    }

    // ✅ Clear user's cart
    await tx.cartItem.deleteMany({
      where: { cart: { userId } },
    });

    // 🎯 Final Response
    return {
      success: true,
      message: 'Payment confirmed successfully',
      orderId: updatedOrder.id,
      orderStatus: updatedOrder.status,
      payment: {
        paymentId: updatedPayment.trxId,
        status: updatedPayment.status,
        amount: updatedPayment.amount,
        method: updatedPayment.method,
        gatewayStatus: paymentStatus,
        paypalStatus: paymentStatus, // for backward compatibility
        stripeStatus: paymentStatus, // for consistency
      },
    };
  });
};

const getMyOrders = (userId: string) =>
  prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },

    select: {
      id: true,
      ordersNumber: true,
      status: true,
      subtotal: true,
      tax: true,
      shipping: true,
      total: true,
      createdAt: true,

      items: {
        select: {
          quantity: true,
          price: true,
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              discountPrice: true,
              price: true,
              images: true,
            },
          },
        },
      },

      address: {
        select: {
          fullName: true,
          phone: true,
          city: true,
          zipCode: true,
          country: true,
        },
      },
    },
  });

const getAllOrders = async (query: Record<string, any>) => {
  const {
    search,
    status,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = query;

  const skip = (Number(page) - 1) * Number(limit);

  // 🔍 where condition
  const where: any = {};

  // status filter
  if (status) {
    where.status = status;
  }

  // search (order number OR customer name)
  if (search) {
    where.OR = [
      {
        ordersNumber: {
          contains: search,
          mode: 'insensitive',
        },
      },
      {
        address: {
          fullName: {
            contains: search,
            mode: 'insensitive',
          },
        },
      },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: {
        [sortBy]: sortOrder,
      },

      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
      },
    }),

    prisma.order.count({ where }),
  ]);

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPage: Math.ceil(total / Number(limit)),
    },
    data,
  };
};

const getSingleOrder = async (userId: string, orderId: string) => {
  // console.log("the service response", userId, orderId);
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      address: true,
    },
  });

  return order;
};

const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  if (order.status === 'PENDING' && status === 'PROCESSING') {
    // allowed
  } else if (order.status === 'PROCESSING' && status === 'SHIPPED') {
    // allowed
  } else if (order.status === 'SHIPPED' && status === 'DELIVERED') {
    // allowed
  } else {
    throw new Error(`Invalid status change: ${order.status} → ${status}`);
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
};

export const OrderService = {
  createOrderFromCart,
  confirmPayment,
  getMyOrders,
  getAllOrders,
  getSingleOrder,
  updateOrderStatus,
};
