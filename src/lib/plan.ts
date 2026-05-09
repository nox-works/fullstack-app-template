import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export type Plan = "free" | "pro" | "team";

export async function getUserPlan(userId: string): Promise<Plan> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { plan: true },
  });

  return (user?.plan as Plan) || "free";
}

export async function getUserPlanWithDetails(userId: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  if (!user) return null;

  return {
    plan: user.plan as Plan,
    paymentCustomerId: user.paymentCustomerId,
  };
}

export function requirePlan(
  userPlan: Plan,
  requiredPlan: Plan
): { allowed: boolean; upgradeTo?: Plan } {
  const planHierarchy: Record<Plan, number> = {
    free: 0,
    pro: 1,
    team: 2,
  };

  const userLevel = planHierarchy[userPlan];
  const requiredLevel = planHierarchy[requiredPlan];

  if (userLevel >= requiredLevel) {
    return { allowed: true };
  }

  const upgradeMap: Record<Plan, Plan> = {
    free: "pro",
    pro: "team",
    team: "team",
  };

  return {
    allowed: false,
    upgradeTo: upgradeMap[userPlan],
  };
}

export function getPlanLimits(plan: Plan) {
  const limits = {
    free: {
      projects: 3,
      apiCalls: 100,
      storage: "100MB",
    },
    pro: {
      projects: 100,
      apiCalls: 10000,
      storage: "10GB",
    },
    team: {
      projects: -1,
      apiCalls: 100000,
      storage: "100GB",
    },
  };

  return limits[plan];
}
