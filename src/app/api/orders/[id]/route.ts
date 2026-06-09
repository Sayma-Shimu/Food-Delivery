import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "অর্ডারটি পাওয়া যায়নি।" }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
    });

    // Write to audit log
    await prisma.auditLog.create({
      data: {
        action: "ORDER_STATUS_UPDATED",
        details: `Order ID: ${id}, Status changed to: ${status}`,
      },
    });

    return NextResponse.json(updatedOrder);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
