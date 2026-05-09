import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createRazorpaySubscription } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { plan } = body;

    if (!plan) {
      return NextResponse.json({ error: "Missing plan" }, { status: 400 });
    }

    const planId =
      plan === "team"
        ? process.env.RAZORPAY_TEAM_PLAN_ID
        : process.env.RAZORPAY_PRO_PLAN_ID;

    if (!planId) {
      return NextResponse.json(
        { error: "Plan not configured. Set RAZORPAY_PRO_PLAN_ID / RAZORPAY_TEAM_PLAN_ID" },
        { status: 500 }
      );
    }

    const result = await createRazorpaySubscription(planId, user.id, user.email);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Razorpay checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create subscription" },
      { status: 500 }
    );
  }
}
