import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    const parsedUsers = users.map((u) => {
      let taste = null;
      if (u.tasteProfile) {
        try {
          taste = JSON.parse(u.tasteProfile);
        } catch (e) {
          taste = u.tasteProfile;
        }
      }
      return {
        ...u,
        tasteProfile: taste,
      };
    });

    return NextResponse.json(parsedUsers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, role } = body;

    if (!userId || !role) {
      return NextResponse.json({ error: "ইউজার আইডি এবং রোল আবশ্যক।" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    // Write to audit log
    await prisma.auditLog.create({
      data: {
        action: "USER_ROLE_UPDATED",
        details: `User: ${updatedUser.email} role changed to: ${role}`,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
