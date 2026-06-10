import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // 1. Fetch completed orders for revenue calculation
    const completedOrders = await prisma.order.findMany({
      where: {
        status: "COMPLETED",
      },
      include: {
        orderItems: {
          include: {
            menuItem: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrdersCount = completedOrders.length;
    const avgOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;

    // 2. Fetch total users
    const totalUsersCount = await prisma.user.count();

    // 3. Aggregate sales by category for Recharts visualization
    const categorySalesMap: Record<string, number> = {};
    completedOrders.forEach((order) => {
      order.orderItems.forEach((item) => {
        const catName = item.menuItem.category.name;
        const sales = item.price * item.quantity;
        categorySalesMap[catName] = (categorySalesMap[catName] || 0) + sales;
      });
    });

    const chartData = Object.entries(categorySalesMap).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));

    // 4. Fetch recent audit logs
    const auditLogs = await prisma.auditLog.findMany({
      take: 10,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json({
      metrics: {
        totalRevenue,
        totalOrdersCount,
        avgOrderValue: Math.round(avgOrderValue),
        totalUsersCount,
      },
      chartData,
      auditLogs,
    });
  } catch (error: any) {
    console.error("Admin stats fetch failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
