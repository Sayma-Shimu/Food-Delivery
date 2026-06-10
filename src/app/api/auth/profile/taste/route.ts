import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { uid, tasteProfile } = body;

    if (!uid) {
      return NextResponse.json({ error: "ইউজার আইডি (uid) আবশ্যক।" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: uid },
      data: {
        tasteProfile: tasteProfile ? JSON.stringify(tasteProfile) : null,
      },
    });

    return NextResponse.json({
      uid: updatedUser.id,
      tasteProfile: tasteProfile,
    });
  } catch (error: any) {
    console.error("Taste profile update failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
