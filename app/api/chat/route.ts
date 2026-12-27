
import { NextResponse } from "next/server";
import { restaurants } from "@/lib/food-data";

export async function POST(request: Request) {
  try {
    const { message, city = "Bengaluru" } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { success: false, message: "Please enter a message" },
        { status: 400 }
      );
    }

    const text = message.toLowerCase();

    const results = restaurants.filter((restaurant) =>
      restaurant.city.toLowerCase() === city.toLowerCase()
    );

    if (
      text.includes("restaurant") ||
      text.includes("food") ||
      text.includes("khana") ||
      text.includes("hungry")
    ) {
      return NextResponse.json({
        success: true,
        reply: `I found ${results.length} restaurants in ${city}. What cuisine would you like?`,
        restaurants: results.slice(0, 10),
      });
    }

    if (text.includes("hello") || text.includes("hi")) {
      return NextResponse.json({
        success: true,
        reply: "Hello! I am Twiggy Genie. What would you like to eat today?",
      });
    }

    return NextResponse.json({
      success: true,
      reply: "I can help you find restaurants and food. Tell me what you would like to eat!",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Something went wrong" },
      { status: 500 }
    );
  }
}
