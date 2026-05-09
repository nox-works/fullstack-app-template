import { db } from "@/db";
import { users, subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

let razorpayInstance: any = null;

function getRazorpay() {
  if (!razorpayInstance) {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set");
    }
    const Razorpay = require("razorpay");
    razorpayInstance = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }
  return razorpayInstance;
}

export async function createRazorpaySubscription(
  planId: string,
  userId: string,
  userEmail: string
) {
  const razorpay = getRazorpay();
  const subscription = await razorpay.subscriptions.create({
    plan_id: planId,
    customer_notify: 1,
    total_count: 0,
    notes: { user_id: userId },
  });
  return {
    subscriptionId: subscription.id,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    email: userEmail,
  };
}

export async function getRazorpaySubscription(subscriptionId: string) {
  const razorpay = getRazorpay();
  return await razorpay.subscriptions.fetch(subscriptionId);
}

export async function cancelRazorpaySubscription(subscriptionId: string) {
  const razorpay = getRazorpay();
  return await razorpay.subscriptions.cancel(subscriptionId);
}

export async function getRazorpayCustomer(customerId: string) {
  const razorpay = getRazorpay();
  return await razorpay.customers.fetch(customerId);
}

export async function updateUserPlanFromSubscription(
  subscriptionId: string
) {
  const sub = await getRazorpaySubscription(subscriptionId);
  const status = sub.status;
  const planId = sub.plan_id;
  const notes = sub.notes || {};
  const userId = notes.user_id;
  const customerId = sub.customer_id;

  const proPlanId = process.env.RAZORPAY_PRO_PLAN_ID;
  const teamPlanId = process.env.RAZORPAY_TEAM_PLAN_ID;

  let plan: "free" | "pro" | "team" = "free";
  if (planId === teamPlanId) plan = "team";
  else if (planId === proPlanId) plan = "pro";

  let dbUser = userId
    ? await db.query.users.findFirst({ where: eq(users.id, userId) })
    : null;

  if (!dbUser && customerId) {
    dbUser = await db.query.users.findFirst({
      where: eq(users.paymentCustomerId, customerId),
    });
  }

  if (!dbUser) {
    throw new Error("User not found for subscription " + subscriptionId);
  }

  if (customerId && !dbUser.paymentCustomerId) {
    await db
      .update(users)
      .set({ paymentCustomerId: customerId, updatedAt: new Date() })
      .where(eq(users.id, dbUser.id));
  }

  if (status === "active" || status === "authenticated") {
    await db
      .update(users)
      .set({ plan, updatedAt: new Date() })
      .where(eq(users.id, dbUser.id));

    const existingSub = await db.query.subscriptions.findFirst({
      where: eq(subscriptions.userId, dbUser.id),
    });

    const currentEnd = sub.current_end
      ? new Date(sub.current_end * 1000)
      : null;
    const currentStart = sub.current_start
      ? new Date(sub.current_start * 1000)
      : null;

    if (existingSub) {
      await db
        .update(subscriptions)
        .set({
          paymentSubscriptionId: subscriptionId,
          plan,
          status: "active",
          currentPeriodStart: currentStart,
          currentPeriodEnd: currentEnd,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.id, existingSub.id));
    } else {
      await db.insert(subscriptions).values({
        userId: dbUser.id,
        paymentSubscriptionId: subscriptionId,
        plan,
        status: "active",
        currentPeriodStart: currentStart,
        currentPeriodEnd: currentEnd,
      });
    }
  } else if (status === "cancelled" || status === "completed") {
    await db
      .update(users)
      .set({ plan: "free", updatedAt: new Date() })
      .where(eq(users.id, dbUser.id));

    const existingSub = await db.query.subscriptions.findFirst({
      where: eq(subscriptions.userId, dbUser.id),
    });

    if (existingSub) {
      await db
        .update(subscriptions)
        .set({ plan: "free", status: "canceled", updatedAt: new Date() })
        .where(eq(subscriptions.id, existingSub.id));
    }
  }

  return { user: dbUser, plan };
}

export function verifyRazorpayPayment(
  orderId: string,
  paymentId: string,
  signature: string
) {
  const crypto = require("crypto") as typeof import("crypto");
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
}

export function verifyRazorpayWebhook(
  rawBody: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;
  const crypto = require("crypto") as typeof import("crypto");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  return expected === signature;
}

export interface RazorpayWebhookEvent {
  entity: string;
  event: string;
  contains: string[];
  payload: {
    subscription?: {
      entity: {
        id: string;
        plan_id: string;
        status: string;
        customer_id: string;
        current_start: number;
        current_end: number;
        charge_at: number;
        notes: Record<string, string>;
      };
    };
    order?: {
      entity: {
        id: string;
        status: string;
        notes: Record<string, string>;
      };
    };
    payment?: {
      entity: {
        id: string;
        status: string;
        notes: Record<string, string>;
      };
    };
  };
  created_at: number;
}
