import Stripe from "stripe";
import config from "../config";

export const stripe = new Stripe(config.stripe.stripeSecretKey as string);

export const createStripeSession = async (
    total: number,
    userId: string,
    ordersNumber: string,
) => {
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        success_url: `${config.stripe.frontendUrl}/payment-success?paymentId={CHECKOUT_SESSION_ID}`,
        cancel_url: `${config.stripe.frontendUrl}/payment-cancel`,
        client_reference_id: userId,
        line_items: [
            {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: `Order ${ordersNumber}`,
                    },
                    unit_amount: Math.round(total * 100),
                },
                quantity: 1,
            },
        ],
    });

    return session;
};

export const retrieveStripeSession = async (sessionId: string) => {
    return await stripe.checkout.sessions.retrieve(sessionId);
};
