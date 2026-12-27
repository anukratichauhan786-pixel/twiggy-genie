
import { NextResponse } from "next/server";

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  restaurant_id?: string;
};

// Temporary in-memory cart
const cart = new Map<string, CartItem[]>();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "guest";

  const items = cart.get(userId) || [];

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return NextResponse.json({
    success: true,
    items,
    total,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const userId = body.userId || "guest";
    const { id, name, price, quantity = 1, restaurant_id } = body;

    if (!id || !name || !Number.isFinite(price) || price < 0 ||
        !Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json(
        { success: false, message: "Invalid cart item" },
        { status: 400 }
      );
    }

    const items = cart.get(userId) || [];
    const existing = items.find((item) => item.id === id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({ id, name, price, quantity, restaurant_id });
    }

    cart.set(userId, items);

    return NextResponse.json({
      success: true,
      message: "Item added to cart",
      items,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to update cart" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { userId = "guest", itemId } = await request.json();

    const items = cart.get(userId) || [];
    const updated = itemId
      ? items.filter((item) => item.id !== itemId)
      : [];

    cart.set(userId, updated);

    return NextResponse.json({
      success: true,
      message: "Cart updated",
      items: updated,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to update cart" },
      { status: 500 }
    );
  }
}
