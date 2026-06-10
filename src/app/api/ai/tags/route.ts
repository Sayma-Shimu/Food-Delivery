import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: "খাবারের নাম আবশ্যক।" }, { status: 400 });
    }

    const n = name.toLowerCase();
    const tags: string[] = ["জনপ্রিয়", "তাজা"];

    if (n.includes("স্পাইসি") || n.includes("হট") || n.includes("উইংস") || n.includes("কাচ্চি") || n.includes("বিরিয়ানি")) {
      tags.push("ঝাল (Spicy)");
    }
    if (n.includes("ভেগান") || n.includes("মিন্ট") || n.includes("মোহিতো") || n.includes("পুদিনা")) {
      tags.push("নিরামিষ (Vegan)");
    }
    if (n.includes("কেক") || n.includes("লাভা") || n.includes("চকলেট") || n.includes("ডেজার্ট")) {
      tags.push("মিষ্টি (Sweet)");
    }
    if (n.includes("কাচ্চি") || n.includes("বিরিয়ানি") || n.includes("বার্গার")) {
      tags.push("মূল খাবার (Mains)");
    } else {
      tags.push("মুখরোচক (Snack)");
    }

    return NextResponse.json({ tags });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
