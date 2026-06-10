import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // 1. Fetch all orders with items
    const orders = await prisma.order.findMany({
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 2. Calculate statistics
    const stats = {
      total: orders.length,
      pending: orders.filter((o) => o.status === "PENDING").length,
      preparing: orders.filter((o) => o.status === "PREPARING" || o.status === "ACCEPTED").length,
      ready: orders.filter((o) => o.status === "READY").length,
      completed: orders.filter((o) => o.status === "COMPLETED").length,
      cancelled: orders.filter((o) => o.status === "CANCELLED").length,
    };

    // 3. Filter active orders for KDS display
    const activeStatuses = ["PENDING", "ACCEPTED", "PREPARING", "READY"];
    const activeOrders = orders.filter((o) => activeStatuses.includes(o.status));

    return NextResponse.json({ stats, activeOrders, allOrders: orders });
  } catch (error: any) {
    console.error("Failed to fetch staff dashboard stats:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
