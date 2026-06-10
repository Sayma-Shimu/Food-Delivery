import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, category } = body;

    if (!name) {
      return NextResponse.json({ error: "খাবারের নাম আবশ্যক।" }, { status: 400 });
    }

    const n = name.toLowerCase();
    let description = "রসনা তৃপ্তিদায়ক একটি অত্যন্ত সুস্বাদু খাবার। তাজা উপকরণ এবং ঐতিহ্যবাহী মশলার মেলবন্ধনে অভিজ্ঞ শেফ দ্বারা প্রস্তুত।";

    // Dynamic description mapping based on food type keywords
    if (n.includes("কাচ্চি") || n.includes("বিরিয়ানি")) {
      description = "খাস বাসমতি চাল, নরম তুলতুলে খাসির মাংস এবং বিশেষ শাহী মশলার মেলবন্ধনে দম দিয়ে তৈরি ঐতিহ্যবাহী কাচ্চি বিরিয়ানি। উৎসবের অনুভূতি এনে দিতে আলু ও শাহী ফ্লেভারের নিখুঁত রেসিপি।";
    } else if (n.includes("বার্গার")) {
      description = "রসালো জুসি মিট প্যাটি, গলানো চিজ এবং স্পেশাল বার্গার সসের সাথে ওভেনে সেঁকা তাজা বানের অসাধারণ কম্বিনেশন। প্রতি কামড়েই পাবেন খাঁটি আমেরিকান স্ম্যাশড বার্গারের স্বাদ।";
    } else if (n.includes("উইংস") || n.includes("চিকেন")) {
      description = "মচমচে চিকেন উইংস সুস্বাদু স্পাইসি সসে ডুবানো। গোল্ডেন ফ্রাইড টেক্সচার এবং ভিতরে তুলতুলে নরম চিকেনের স্বাদ যেকোনো আড্ডার পারফেক্ট অনুষঙ্গ।";
    } else if (n.includes("মোহিতো") || n.includes("জুস") || n.includes("পানীয়")) {
      description = "তাজা পুদিনা পাতা, তাজা লেবুর রস এবং সোডা ওয়াটারের রিফ্রেশিং ব্লেন্ড যা আপনার ক্লান্তি দূর করে তাৎক্ষণিক এনার্জি এনে দেবে।";
    } else if (n.includes("লাভা") || n.includes("কেক") || n.includes("ডেজার্ট")) {
      description = "নরম চকলেট স্পঞ্জ কেকের ভেতরে গলানো গরম ডার্ক চকলেট লাভা। ডেজার্ট প্রেমীদের জন্য এটি মুখে দিলেই গলে যাওয়া এক স্বর্গীয় স্বাদের নিশ্চয়তা।";
    }

    return NextResponse.json({ description });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
