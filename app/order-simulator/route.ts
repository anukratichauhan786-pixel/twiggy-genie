
import { NextResponse } from "next/server";

const statuses = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const orderProgress = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID required" },
        { status: 400 }
      );
    }

    const current = orderProgress.get(orderId) ?? 0;
    const next = Math.min(current + 1, statuses.length - 1);

    orderProgress.set(orderId, next);

    return NextResponse.json({
      success: true,
      orderId,
      status: statuses[next],
      completed: next === statuses.length - 1,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Something went wrong" },
      { status: 500 }
    );
  }
}
