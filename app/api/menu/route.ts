
import { NextResponse } from "next/server";
import dishes from "@/data/dishes.json";
import restaurants from "@/data/restaurants.json";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get("restaurantId");
    const city = searchParams.get("city");

    let results = dishes;

    if (restaurantId) {
      results = results.filter(
        (dish) => dish.restaurant_id === restaurantId
      );
    }

    if (city) {
      const cityRestaurants = restaurants
        .filter(
          (restaurant) =>
            restaurant.city.toLowerCase() === city.toLowerCase()
        )
        .map((restaurant) => restaurant.id);

      results = results.filter((dish) =>
        cityRestaurants.includes(dish.restaurant_id)
      );
    }

    return NextResponse.json({
      success: true,
      count: results.length,
      dishes: results,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to fetch menu" },
      { status: 500 }
    );
  }
}
