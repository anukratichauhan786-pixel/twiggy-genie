
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID is required" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${new URL(request.url).origin}/api/orders`,
      { cache: "no-store" }
    );

    const data = await response.json();

    const order = data.orders?.find(
      (item: any) => item.id === orderId
    );

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      status: order.status,
      createdAt: order.createdAt,
      total: order.total,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to track order" },
      { status: 500 }
    );
  }
}
