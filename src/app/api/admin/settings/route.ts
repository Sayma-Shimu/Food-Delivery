import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.settings.findMany();
    // Convert array to key-value object
    const settingsMap = settings.reduce((map, item) => {
      map[item.key] = item.value;
      return map;
    }, {} as Record<string, string>);
    
    return NextResponse.json(settingsMap);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { settings } = body; // Expect { settings: { tax_rate: "5", store_status: "open" } }

    if (!settings || typeof settings !== "object") {
      return NextResponse.json({ error: "অবৈধ সেটিংস অবজেক্ট।" }, { status: 400 });
    }

    const updatedSettings = await prisma.$transaction(async (tx) => {
      const results = [];
      for (const [key, value] of Object.entries(settings)) {
        const item = await tx.settings.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        });
        results.push(item);
      }

      await tx.auditLog.create({
        data: {
          action: "SETTINGS_UPDATED",
          details: `System settings updated: ${Object.keys(settings).join(", ")}`,
        },
      });

      return results;
    });

    return NextResponse.json(updatedSettings);
  } catch (error: any) {
    console.error("Settings update failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
