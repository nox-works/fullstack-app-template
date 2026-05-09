import { db } from "./index";
import { users, subscriptions } from "./schema";

async function seed() {
  console.log("Seeding database...");

  const [demoUser] = await db
    .insert(users)
    .values({
      email: "demo@example.com",
      name: "Demo User",
      plan: "pro",
      paymentCustomerId: "cust_demo123",
    })
    .onConflictDoNothing()
    .returning();

  if (demoUser) {
    await db.insert(subscriptions).values({
      userId: demoUser.id,
      paymentSubscriptionId: "sub_demo123",
      plan: "pro",
      status: "active",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    console.log("Created demo user:", demoUser.email);
  }

  console.log("Seeding complete!");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
