import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const signupSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email(),
  name: z.string().max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.issues },
        { status: 400 }
      );
    }

    const { userId, email, name } = result.data;

    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (existingUser) {
      return NextResponse.json({ message: "User already exists" });
    }

    // Create user in our database
    await db.insert(users).values({
      id: userId,
      email,
      name: name || null,
      plan: "free",
    });

    return NextResponse.json({ message: "User created" });
  } catch (error) {
    console.error("Signup API error:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}