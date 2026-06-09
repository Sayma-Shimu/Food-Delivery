import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const groupOrder = await prisma.groupOrder.findUnique({
      where: { id },
      include: {
        members: true,
        orders: {
          include: {
            orderItems: {
              include: {
                menuItem: true,
              },
            },
          },
        },
      },
    });

    if (!groupOrder) {
      return NextResponse.json({ error: "গ্রুপ অর্ডার সেশনটি পাওয়া যায়নি।" }, { status: 404 });
    }

    return NextResponse.json(groupOrder);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, userId, userName, items, totalAmount } = body;

    const groupOrder = await prisma.groupOrder.findUnique({
      where: { id },
    });

    if (!groupOrder) {
      return NextResponse.json({ error: "গ্রুপ অর্ডারটি পাওয়া যায়নি।" }, { status: 404 });
    }

    if (action === "join") {
      // Check if user is already a member
      const existingMember = await prisma.groupOrderMember.findFirst({
        where: { groupOrderId: id, userId },
      });

      if (existingMember) {
        return NextResponse.json(existingMember, { status: 200 });
      }

      // Add user to members list
      const member = await prisma.groupOrderMember.create({
        data: {
          groupOrderId: id,
          userId,
          userName: userName || "ইউজার",
        },
      });

      return NextResponse.json(member, { status: 201 });
    }

    if (action === "add_item") {
      if (!items || items.length === 0) {
        return NextResponse.json({ error: "খাবারের তালিকা খালি।" }, { status: 400 });
      }

      // Add items inside a custom transaction
      const updated = await prisma.$transaction(async (tx) => {
        // 1. Create a sub-order linked to this group order
        const subOrder = await tx.order.create({
          data: {
            userId: userId.startsWith("mock-uid-") ? null : userId,
            groupOrderId: id,
            totalAmount,
            status: "PENDING",
          },
        });

        // 2. Add OrderItems
        for (const item of items) {
          await tx.orderItem.create({
            data: {
              orderId: subOrder.id,
              menuItemId: item.menuItemId,
              quantity: item.quantity,
              price: item.price,
              customizations: item.customizations ? JSON.stringify(item.customizations) : null,
            },
          });
        }

        // 3. Update GroupOrder total amount
        const currentGroup = await tx.groupOrder.findUnique({
          where: { id },
        });

        const newTotal = (currentGroup?.totalAmount || 0) + totalAmount;
        
        await tx.groupOrder.update({
          where: { id },
          data: { totalAmount: newTotal },
        });

        return subOrder;
      });

      return NextResponse.json(updated, { status: 201 });
    }

    return NextResponse.json({ error: "অবৈধ অ্যাকশন।" }, { status: 400 });
  } catch (error: any) {
    console.error("Group order mutation failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
