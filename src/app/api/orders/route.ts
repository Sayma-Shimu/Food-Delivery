import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, items, totalAmount, groupOrderId } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "অর্ডারে কোনো খাবার নেই।" }, { status: 400 });
    }

    // Wrap database inserts in a Prisma Transaction for atomic integrity
    const order = await prisma.$transaction(async (tx) => {
      // 1. Create the base Order record
      const newOrder = await tx.order.create({
        data: {
          userId: userId && !userId.startsWith("mock-uid-") ? userId : null,
          totalAmount,
          status: "PENDING",
          groupOrderId: groupOrderId || null,
        },
      });

      // 2. Create all OrderItem records linked to the new Order
      for (const item of items) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price,
            customizations: item.customizations ? JSON.stringify(item.customizations) : null,
          },
        });
      }

      // 3. Write to Audit Log
      await tx.auditLog.create({
        data: {
          action: "ORDER_CREATED",
          userId: userId && !userId.startsWith("mock-uid-") ? userId : null,
          details: `Order ID: ${newOrder.id}, Amount: ৳${totalAmount}`,
        },
      });

      return newOrder;
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error: any) {
    console.error("Failed to place order:", error);
    return NextResponse.json({ error: error.message || "অর্ডার প্রসেস করতে ত্রুটি হয়েছে।" }, { status: 500 });
  }
}

export async function GET() {
  try {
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
    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
