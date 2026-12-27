
import { NextResponse } from "next/server";

const profiles = new Map<string, {
  address: string;
  diet: string;
  allergens: string[];
  budget: number;
}>();

export async function GET(request: Request) {
  const userId = new URL(request.url).searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "User ID required" },
      { status: 400 }
    );
  }

  return NextResponse.json({
    success: true,
    profile: profiles.get(userId) || null,
  });
}

export async function POST(request: Request) {
  try {
    const { userId, address, diet, allergens, budget } =
      await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User ID required" },
        { status: 400 }
      );
    }

    const profile = {
      address: address || "",
      diet: diet || "veg",
      allergens: Array.isArray(allergens) ? allergens : [],
      budget: Number(budget) || 500,
    };

    profiles.set(userId, profile);

    return NextResponse.json({
      success: true,
      message: "Profile saved successfully",
      profile,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Something went wrong" },
      { status: 500 }
    );
  }
}
