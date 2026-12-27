
import { NextResponse } from "next/server";
import restaurants from "@/data/restaurants.json";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const city = searchParams.get("city");
    const cuisine = searchParams.get("cuisine");

    let results = restaurants;

    if (city) {
      results = results.filter(
        (restaurant) =>
          restaurant.city.toLowerCase() === city.toLowerCase()
      );
    }

    if (cuisine) {
      results = results.filter(
        (restaurant) =>
          restaurant.cuisine.toLowerCase().includes(cuisine.toLowerCase())
      );
    }

    return NextResponse.json({
      success: true,
      count: results.length,
      restaurants: results,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to fetch restaurants" },
      { status: 500 }
    );
  }
}
