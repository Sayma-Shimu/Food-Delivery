import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { creatorId, creatorName } = body;

    if (!creatorId) {
      return NextResponse.json({ error: "ক্রিয়েটর আইডি আবশ্যক।" }, { status: 400 });
    }

    const groupOrder = await prisma.$transaction(async (tx) => {
      // 1. Create the GroupOrder record
      const newGroup = await tx.groupOrder.create({
        data: {
          creatorId,
          status: "ACTIVE",
          totalAmount: 0.0,
        },
      });

      // 2. Add creator as first member
      await tx.groupOrderMember.create({
        data: {
          groupOrderId: newGroup.id,
          userId: creatorId,
          userName: creatorName || "ক্রিয়েটর",
        },
      });

      return newGroup;
    });

    return NextResponse.json(groupOrder, { status: 201 });
  } catch (error: any) {
    console.error("Failed to create group order:", error);
    return NextResponse.json({ error: error.message || "গ্রুপ অর্ডার তৈরি করতে ত্রুটি হয়েছে।" }, { status: 500 });
  }
}
