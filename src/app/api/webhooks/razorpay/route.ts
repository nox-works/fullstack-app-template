import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhook, type RazorpayWebhookEvent } from "@/lib/razorpay";
import { updateUserPlanFromSubscription } from "@/lib/razorpay";
import { sendWelcomeEmail, sendPaymentFailedEmail, sendCancellationEmail } from "@/lib/email";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (secret && signature) {
    const isValid = verifyRazorpayWebhook(rawBody, signature, secret);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  }

  try {
    const event = JSON.parse(rawBody) as RazorpayWebhookEvent;
    const eventName = event.event;

    switch (eventName) {
      case "subscription.activated": {
        const sub = event.payload.subscription?.entity;
        if (!sub) break;

        const result = await updateUserPlanFromSubscription(sub.id);

        const dbUser = result?.user;
        if (dbUser?.email) {
          await sendWelcomeEmail(dbUser.email, dbUser.name || "there");
        }
        break;
      }

      case "subscription.charged": {
        const sub = event.payload.subscription?.entity;
        if (!sub) break;

        await updateUserPlanFromSubscription(sub.id);
        break;
      }

      case "subscription.cancelled": {
        const sub = event.payload.subscription?.entity;
        if (!sub) break;

        await updateUserPlanFromSubscription(sub.id);

        const existingSub = await db.query.subscriptions.findFirst({
          where: eq(subscriptions.paymentSubscriptionId, sub.id),
        });
        if (existingSub) {
          const dbUser = await db.query.users.findFirst({
            where: eq(subscriptions.userId, existingSub.userId),
          });
          if (dbUser?.email) {
            await sendCancellationEmail(dbUser.email, dbUser.name || "there");
          }
        }
        break;
      }

      case "subscription.completed": {
        const sub = event.payload.subscription?.entity;
        if (!sub) break;

        await updateUserPlanFromSubscription(sub.id);
        break;
      }

      case "payment.failed": {
        const payment = event.payload.payment?.entity;
        if (!payment) break;

        const paymentSubId = event.payload.subscription?.entity?.id;
        if (paymentSubId) {
          const failedSub = await db.query.subscriptions.findFirst({
            where: eq(subscriptions.paymentSubscriptionId, paymentSubId),
          });
          if (failedSub) {
            const dbUser = await db.query.users.findFirst({
              where: eq(subscriptions.userId, failedSub.userId),
            });
            if (dbUser?.email) {
              await sendPaymentFailedEmail(dbUser.email, dbUser.name || "there");
            }
          }
        }
        break;
      }

      default:
        console.log(`Unhandled Razorpay event: ${eventName}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
