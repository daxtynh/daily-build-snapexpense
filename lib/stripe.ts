import Stripe from "stripe";

function getStripeClient() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-12-15.clover",
  });
}

export const PLANS = {
  FREE: {
    name: "Free",
    receiptsLimit: 10,
    price: 0,
  },
  PRO: {
    name: "Pro",
    receiptsLimit: -1, // unlimited
    price: 9,
    priceId: process.env.STRIPE_PRO_PRICE_ID,
  },
} as const;

export async function createCheckoutSession(userId: string, userEmail: string) {
  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.create({
    customer_email: userEmail,
    metadata: {
      userId,
    },
    line_items: [
      {
        price: PLANS.PRO.priceId,
        quantity: 1,
      },
    ],
    mode: "subscription",
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
  });

  return session;
}

export async function createPortalSession(customerId: string) {
  const stripe = getStripeClient();
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  });

  return session;
}

export { getStripeClient };
