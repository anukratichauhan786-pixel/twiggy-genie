
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { users } from "@/lib/users";
import { createToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const profile = await request.json();

    const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (
      !allowedDiets.includes(profile.diet) ||
      !Array.isArray(profile.allergens) ||
      !profile.city ||
      typeof profile.budget !== "number" ||
      profile.budget <= 0
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid profile" },
        { status: 400 }
      );
    }

    const id = randomUUID();
    const email = `eval-${id}@twiggy.local`;

    users.set(email, {
      id,
      name: "Evaluation User",
      email,
      password: "",
    });

    const token = await createToken(id);

    return NextResponse.json({ token });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
