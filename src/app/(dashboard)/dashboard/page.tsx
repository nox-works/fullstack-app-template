import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

interface Props {
  searchParams?: Promise<{ success?: string }>;
}

export default async function DashboardPage({ searchParams }: Props) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, user.id),
  });

  const plan = dbUser?.plan || "free";
  const resolved = await searchParams;
  const justUpgraded = resolved?.success === "true";

  return (
    <div className="p-8">
      {justUpgraded && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
          Your subscription was successful! Your plan has been updated.
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {dbUser?.name || user.email}!
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{plan}</div>
            <p className="text-xs text-muted-foreground">
              {plan === "free" ? "Upgrade to unlock more features" : "Active subscription"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Account Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Active</div>
            <p className="text-xs text-muted-foreground">
              Your account is in good standing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Member Since</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dbUser?.createdAt
                ? new Date(dbUser.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">
              {dbUser?.createdAt
                ? `${Math.floor(
                    (Date.now() - new Date(dbUser.createdAt).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )} days ago`
                : ""}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Get started with common tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border rounded-lg">
              <h3 className="font-medium mb-2">Your Features</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start using the features available on your plan.
              </p>
              <div className="text-sm text-muted-foreground">
                {plan === "free" && (
                  <ul className="list-disc list-inside space-y-1">
                    <li>Up to 3 projects</li>
                    <li>100 API calls/month</li>
                    <li>100MB storage</li>
                  </ul>
                )}
                {plan === "pro" && (
                  <ul className="list-disc list-inside space-y-1">
                    <li>Up to 100 projects</li>
                    <li>10,000 API calls/month</li>
                    <li>10GB storage</li>
                    <li>Priority support</li>
                  </ul>
                )}
                {plan === "team" && (
                  <ul className="list-disc list-inside space-y-1">
                    <li>Unlimited projects</li>
                    <li>100,000 API calls/month</li>
                    <li>100GB storage</li>
                    <li>Dedicated support</li>
                  </ul>
                )}
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h3 className="font-medium mb-2">Upgrade Plan</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Unlock more features and higher limits.
              </p>
              <a
                href="/pricing"
                className="text-sm text-primary hover:underline"
              >
                View pricing →
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
