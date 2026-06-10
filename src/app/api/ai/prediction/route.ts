import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // 1. Get recent orders count
    const totalOrders = await prisma.order.count();
    const completedOrders = await prisma.order.count({
      where: { status: "COMPLETED" },
    });

    // 2. Fetch past 7 days order data (heuristic prediction)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    });

    const dailyCounts: Record<string, number> = {};
    recentOrders.forEach((o) => {
      const dateKey = new Date(o.createdAt).toDateString();
      dailyCounts[dateKey] = (dailyCounts[dateKey] || 0) + 1;
    });

    const dailyVolumes = Object.values(dailyCounts);
    const avgDailyOrders = dailyVolumes.length > 0 
      ? dailyVolumes.reduce((a, b) => a + b, 0) / dailyVolumes.length 
      : totalOrders / 7;

    // 3. Make predictive forecast
    let predictedLoad = "কম চাপ (Low Workload)";
    let confidence = 0.65;
    let suggestion = "আগামীকাল স্টাফের সংখ্যা স্বাভাবিক রাখা যেতে পারে।";

    if (avgDailyOrders > 15) {
      predictedLoad = "উচ্চ চাপ (High Workload)";
      confidence = 0.88;
      suggestion = "অর্ডারের সংখ্যা বাড়ার সম্ভাবনা আছে, বাড়তি স্টাফ প্রস্তুত রাখুন।";
    } else if (avgDailyOrders > 5) {
      predictedLoad = "মাঝারি চাপ (Moderate Workload)";
      confidence = 0.78;
      suggestion = "স্বাভাবিক টিম এবং রেগুলার সাপ্লাই চেইন বজায় রাখুন।";
    }

    return NextResponse.json({
      avgDailyOrders: Math.round(avgDailyOrders * 10) / 10,
      predictedLoad,
      confidenceScore: confidence,
      operationalSuggestion: suggestion,
      historicalCountAnalyzed: totalOrders,
    });
  } catch (error: any) {
    console.error("Prediction analysis failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
