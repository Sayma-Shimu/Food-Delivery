import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        menuItems: {
          include: {
            addons: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
    return NextResponse.json(categories);
  } catch (error: any) {
    console.error("Failed to query categories and menu items:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
