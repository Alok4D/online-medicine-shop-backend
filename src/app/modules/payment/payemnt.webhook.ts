/* eslint-disable @typescript-eslint/no-explicit-any */
import { OrderStatus } from '@prisma/client';
import { Request, Response } from 'express';
import config from '../../config';
import { prisma } from '../../prisma/prisma';
import { stripe } from '../../utils/stripe';

export const stripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  // console.log("🔔 Stripe webhook received");
  // console.log("👉 Signature:", sig ? "FOUND" : "MISSING");

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig as string,
      config.stripe.stripeWebHookSecret as string,
    );

    // console.log('✅ Webhook verified');
    // console.log('📦 Event type:', event.type);
  } catch (err: any) {
    // console.error('❌ Webhook verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntentId = event.data.object.id;
    // console.log('💰 Payment succeeded:', paymentIntentId);

    try {
      await prisma.$transaction(async (tx) => {
        const payment = await tx.payment.findFirst({
          where: { trxId: paymentIntentId },
          include: {
            order: { include: { items: true } },
          },
        });

        if (!payment) {
          // console.log('❌ Payment not found in DB');
          return;
        }

        if (payment.status === 'SUCCESS') {
          // console.log('⚠️ Already processed');
          return;
        }

        await tx.payment.update({
          where: { id: payment.id },
          data: { status: 'SUCCESS' },
        });

        // 2️⃣ Update order
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: OrderStatus.PROCESSING },
        });

        // 3️⃣ Update stock
        for (const item of payment.order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: item.quantity },
              soldCount: { increment: item.quantity },
            },
          });
        }

        // 4️⃣ Clear cart
        await tx.cartItem.deleteMany({
          where: {
            cart: { userId: payment.order.userId },
          },
        });

        console.log('✅ Order + payment + stock + cart updated');
      });
    } catch (err) {
      console.error('🔥 DB transaction failed:', err);
    }
  } else {
    console.log('ℹ️ Event ignored:', event.type);
  }

  res.json({ received: true });
};
