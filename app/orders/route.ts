
import { NextResponse } from "next/server";

const orders: any[] = [];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  const userOrders = userId
    ? orders.filter((order) => order.userId === userId)
    : orders;

  return NextResponse.json({
    success: true,
    count: userOrders.length,
    orders: userOrders,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.userId ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order details" },
        { status: 400 }
      );
    }

    const total = body.items.reduce(
      (sum: number, item: any) => {
        if (
          !Number.isFinite(item.price) ||
          item.price < 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
        ) {
          throw new Error("Invalid item");
        }
        return sum + item.price * item.quantity;
      },
      0
    );

    const order = {
      id: "ORD-" + Date.now(),
      userId: body.userId,
      items: body.items,
      total,
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    orders.push(order);

    return NextResponse.json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to place order" },
      { status: 400 }
    );
  }
}
