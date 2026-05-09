"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";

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

interface UpgradeModalProps {
  trigger?: React.ReactNode;
  featureName: string;
  requiredPlan: "pro" | "team";
}

export function UpgradeModal({ trigger, featureName, requiredPlan }: UpgradeModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const handleUpgrade = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/login?redirect=/dashboard");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/razorpay/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: requiredPlan }),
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
        description: `${requiredPlan === "pro" ? "Pro" : "Team"} Plan`,
        prefill: { email },
        handler: () => {
          window.location.href = `/dashboard?success=true&subscription_id=${subscriptionId}`;
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setOpen(false);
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
      setLoading(false);
    }
  }, [requiredPlan, router, supabase]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upgrade to {requiredPlan === "pro" ? "Pro" : "Team"}</DialogTitle>
          <DialogDescription>
            {featureName} is available on the {requiredPlan} plan.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">
            Upgrade to unlock this feature and get:
          </p>
          <ul className="text-sm space-y-2 mb-6">
            {requiredPlan === "pro" && (
              <>
                <li>• 100 projects (up from 3)</li>
                <li>• 10,000 API calls/month (up from 100)</li>
                <li>• 10GB storage (up from 100MB)</li>
                <li>• Priority support</li>
              </>
            )}
            {requiredPlan === "team" && (
              <>
                <li>• Unlimited projects</li>
                <li>• 100,000 API calls/month</li>
                <li>• 100GB storage</li>
                <li>• Dedicated support</li>
                <li>• Team collaboration features</li>
              </>
            )}
          </ul>

          <Button className="w-full" onClick={handleUpgrade} disabled={loading}>
            {loading ? "Loading..." : `Upgrade to ${requiredPlan === "pro" ? "Pro (₹499/mo)" : "Team (₹1,499/mo)"}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
