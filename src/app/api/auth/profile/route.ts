import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const uid = searchParams.get("uid");

    if (!uid) {
      return NextResponse.json({ error: "ইউজার আইডি (uid) আবশ্যক।" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: uid },
    });

    if (!user) {
      return NextResponse.json({ error: "ইউজার প্রোফাইল পাওয়া যায়নি।" }, { status: 404 });
    }

    // Try parsing tasteProfile if it exists and is a stringified JSON
    let parsedTasteProfile = null;
    if (user.tasteProfile) {
      try {
        parsedTasteProfile = JSON.parse(user.tasteProfile);
      } catch (e) {
        parsedTasteProfile = user.tasteProfile;
      }
    }

    return NextResponse.json({
      uid: user.id,
      email: user.email,
      name: user.name || "",
      role: user.role,
      tasteProfile: parsedTasteProfile,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { uid, email, name, role } = body;

    if (!uid || !email) {
      return NextResponse.json({ error: "ইউজার আইডি (uid) এবং ইমেইল আবশ্যক।" }, { status: 400 });
    }

    const user = await prisma.user.upsert({
      where: { id: uid },
      update: {
        email,
        name: name || null,
        role: role || "CUSTOMER",
      },
      create: {
        id: uid,
        email,
        name: name || null,
        role: role || "CUSTOMER",
      },
    });

    return NextResponse.json({
      uid: user.id,
      email: user.email,
      name: user.name || "",
      role: user.role,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Auth profile creation failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
