"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/use-toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const plans = [
  {
    name: "Free",
    price: "₹0",
    description: "Perfect for getting started",
    features: [
      "3 projects",
      "100 API calls/month",
      "100MB storage",
      "Community support",
    ],
  },
  {
    name: "Pro",
    price: "₹499",
    description: "For growing teams",
    features: [
      "100 projects",
      "10,000 API calls/month",
      "10GB storage",
      "Priority support",
      "Advanced features",
    ],
  },
  {
    name: "Team",
    price: "₹1,499",
    description: "For larger organizations",
    features: [
      "Unlimited projects",
      "100,000 API calls/month",
      "100GB storage",
      "Dedicated support",
      "Team collaboration",
      "Custom integrations",
    ],
  },
];

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const handleSubscribe = useCallback(async (planName: string) => {
    if (planName === "Free") {
      router.push("/signup");
      return;
    }

    setLoading(planName);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login?redirect=/pricing");
        return;
      }

      const planKey = planName.toLowerCase() as "pro" | "team";
      const response = await fetch("/api/razorpay/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planKey }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to create subscription");
      }

      const { subscriptionId, keyId, email } = await response.json();

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error("Failed to load Razorpay. Check your internet connection.");
      }

      const options = {
        key: keyId,
        subscription_id: subscriptionId,
        name: "Your App",
        description: `${planName} Plan`,
        prefill: { email },
        handler: () => {
          window.location.href = `/dashboard?success=true&subscription_id=${subscriptionId}`;
        },
        modal: {
          ondismiss: () => {
            setLoading(null);
            toast({
              title: "Payment cancelled",
              description: "You can upgrade anytime from the pricing page.",
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
      setLoading(null);
    }
  }, [router, supabase]);

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-bold">
            Your App
          </a>
          <nav className="flex items-center gap-4">
            <a href="/login" className="text-sm font-medium hover:underline">
              Log in
            </a>
          </nav>
        </div>
      </header>

      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Simple, transparent pricing</h1>
            <p className="text-muted-foreground text-lg">
              Choose the plan that works for you. Start free, upgrade anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={plan.name === "Pro" ? "border-primary" : ""}
              >
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.price !== "₹0" && (
                      <span className="text-muted-foreground">/month</span>
                    )}
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    variant={plan.name === "Pro" ? "default" : "outline"}
                    onClick={() => handleSubscribe(plan.name)}
                    disabled={loading === plan.name}
                  >
                    {loading === plan.name
                      ? "Please wait..."
                      : plan.price === "₹0"
                      ? "Get Started"
                      : "Subscribe"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2024 Your App. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
