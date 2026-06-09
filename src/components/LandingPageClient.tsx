"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Sparkles, Search, Compass, Smile, Heart, Flame, HelpCircle, Utensils, Check } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  categoryId: string;
  isAvailable: boolean;
  isSpicy: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
}

interface LandingPageClientProps {
  featuredItems: MenuItem[];
  allItems: MenuItem[];
}

export default function LandingPageClient({ featuredItems, allItems }: LandingPageClientProps) {
  const { user, updateTasteProfile } = useAuth();
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MenuItem[]>([]);
  
  // Taste Profile Form State
  const [diet, setDiet] = useState(user?.tasteProfile?.diet || "None");
  const [mood, setMood] = useState(user?.tasteProfile?.mood || "Happy");
  const [flavor, setFlavor] = useState(user?.tasteProfile?.flavor || "Spicy");
  const [showTasteSavedMessage, setShowTasteSavedMessage] = useState(false);
  
  // Recommendations state based on Taste Profile
  const [recommendations, setRecommendations] = useState<MenuItem[]>([]);

  // Search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = allItems.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
    );
    setSearchResults(filtered);
  }, [searchQuery, allItems]);

  // AI Recommendation engine (Custom rule-based client matching)
  useEffect(() => {
    let filtered = [...allItems];

    // 1. Diet Filter
    if (diet === "Vegan") {
      filtered = filtered.filter((item) => item.isVegan);
    } else if (diet === "Gluten-Free") {
      filtered = filtered.filter((item) => item.isGlutenFree);
    }

    // 2. Mood & Flavor heuristic mapping
    // Happy -> sweet or classic comfort (lava cake, burger)
    // Stressed -> spicy (wings, biryani) to release endorphins!
    // Romantic -> premium comfort / dessert (lava cake, pasta)
    // Energetic -> healthy drinks or mains (mojito, grilled chicken)
    
    if (flavor === "Spicy") {
      filtered = filtered.sort((a, b) => (b.isSpicy ? 1 : 0) - (a.isSpicy ? 1 : 0));
    } else if (flavor === "Sweet") {
      // Find desserts/sweet items
      filtered = filtered.sort((a, b) => {
        const aSweet = a.name.includes("কেক") || a.name.includes("পুডিং") || a.name.includes("লাচ্ছি");
        const bSweet = b.name.includes("কেক") || b.name.includes("পুডিং") || b.name.includes("লাচ্ছি");
        return (bSweet ? 1 : 0) - (aSweet ? 1 : 0);
      });
    }

    // Limit to top 3 recommendations
    setRecommendations(filtered.slice(0, 3));
  }, [diet, mood, flavor, allItems]);

  const saveTasteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const profile = { diet, mood, flavor };
    await updateTasteProfile(profile);
    setShowTasteSavedMessage(true);
    setTimeout(() => setShowTasteSavedMessage(false), 3000);
  };

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/70 to-slate-50 py-20 px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-100/80 px-3 py-1 text-xs font-bold text-orange-800 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-orange-600 animate-spin" />
            AI-চালিত পার্সোনালাইজড রেস্টুরেন্ট অভিজ্ঞতা
          </div>
          
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
            আপনার স্বাদের অনুভূতি বুঝে তুলবে আমাদের{" "}
            <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              কৃত্রিম বুদ্ধিমত্তা
            </span>
          </h1>
          
          <p className="mx-auto mt-6 max-w-xl text-lg text-gray-600 leading-relaxed">
            স্বাদ, মুড এবং ডায়েট নির্বাচন করে আপনার জন্য নিখুঁত খাবারের সাজেশন পান এবং রিয়েলটাইমে অর্ডার ট্র্যাক করুন।
          </p>

          {/* AI Search Bar */}
          <div className="mx-auto mt-10 max-w-lg">
            <div className="relative rounded-2xl bg-white shadow-xl shadow-orange-100/50 border border-orange-100 p-2 flex items-center">
              <Search className="ml-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="খাবারের নাম লিখে AI অনুসন্ধান করুন... (যেমন: কাচ্চি, উইংস)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border-0 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
              />
            </div>
            
            {/* Search Results Dropdown */}
            {searchQuery && (
              <div className="absolute left-1/2 z-10 mt-2 w-full max-w-lg -translate-x-1/2 rounded-2xl border border-gray-100 bg-white p-3 shadow-xl text-left">
                <span className="text-xs font-semibold text-gray-400 px-2 block border-b border-gray-50 pb-1.5">
                  অনুসন্ধানের ফলাফল ({searchResults.length}):
                </span>
                <div className="mt-2 max-h-60 overflow-y-auto space-y-1.5">
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/menu#item-${item.id}`}
                        className="flex items-center justify-between rounded-xl p-2 hover:bg-orange-50 transition-colors"
                      >
                        <div>
                          <span className="text-sm font-bold text-gray-800 block">{item.name}</span>
                          <span className="text-xs text-gray-500 line-clamp-1">{item.description}</span>
                        </div>
                        <span className="text-sm font-extrabold text-orange-600 font-mono">৳{item.price}</span>
                      </Link>
                    ))
                  ) : (
                    <div className="py-4 text-center text-xs text-gray-400">কোনো খাবার খুঁজে পাওয়া যায়নি।</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. AI Taste Profile Form & Personalized Recommendations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Taste Setup Form (LHS) */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-orange-100 p-6 shadow-xl shadow-orange-100/20">
            <div className="flex items-center gap-2 text-orange-600 font-bold mb-4">
              <Compass className="h-5 w-5" />
              <span>আপনার স্বাদ প্রোফাইল (AI Taste Profile)</span>
            </div>
            
            <form onSubmit={saveTasteProfile} className="space-y-5">
              {/* Diet Selection */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase">ডায়েট বিধি (Dietary Preferences)</label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {["None", "Vegan", "Gluten-Free"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setDiet(option)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                        diet === option
                          ? "border-orange-500 bg-orange-50 text-orange-700 shadow-sm"
                          : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                      }`}
                    >
                      {option === "None" ? "স্বাভাবিক" : option === "Vegan" ? "ভেগান" : "গ্লুটেন-মুক্ত"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood Selection */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase">আপনার বর্তমান মুড (Your Mood)</label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {["Happy", "Stressed", "Romantic", "Energetic"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMood(option)}
                      className={`rounded-xl border py-2 text-[10px] font-semibold transition-all ${
                        mood === option
                          ? "border-orange-500 bg-orange-50 text-orange-700 shadow-sm"
                          : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                      }`}
                    >
                      {option === "Happy" ? "😊 খুশি" : option === "Stressed" ? "😰 ক্লান্ত" : option === "Romantic" ? "❤️ রোমান্টিক" : "⚡ এনার্জেটিক"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Flavor preference */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase">পছন্দের স্বাদ (Flavor Preference)</label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {["Spicy", "Sweet", "Sour"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFlavor(option)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                        flavor === option
                          ? "border-orange-500 bg-orange-50 text-orange-700 shadow-sm"
                          : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                      }`}
                    >
                      {option === "Spicy" ? "ঝাল" : option === "Sweet" ? "মিষ্টি" : "টক"}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 py-3 text-sm font-bold text-white shadow-lg shadow-orange-100 hover:opacity-95 transition-all"
              >
                {showTasteSavedMessage ? (
                  <>
                    <Check className="h-4 w-4" /> প্রোফাইল সেভ হয়েছে!
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> প্রোফাইল আপডেট করুন
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Suggestions (RHS) */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-orange-500 animate-bounce" />
              আপনার জন্য AI রিকমেন্ডেশন (Suggestions)
            </h2>
            <p className="text-sm text-gray-500 mt-1">আপনার স্বাদ প্রোফাইল অনুযায়ী লাইভ সাজানো তালিকা:</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {recommendations.length > 0 ? (
                recommendations.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-orange-50 bg-white p-4 shadow-md transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div>
                      {item.imageUrl && (
                        <div className="relative h-28 w-full overflow-hidden rounded-xl bg-gray-100">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                          {item.isSpicy && (
                            <span className="absolute top-2 right-2 bg-red-500 text-white font-extrabold px-2 py-0.5 rounded-full text-[8px] tracking-wider uppercase flex items-center gap-0.5">
                              <Flame className="h-2 w-2" /> ঝাল
                            </span>
                          )}
                        </div>
                      )}
                      <h4 className="mt-3 text-sm font-bold text-gray-800 line-clamp-1">{item.name}</h4>
                      <p className="mt-1 text-xs text-gray-500 line-clamp-2">{item.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3">
                      <span className="text-sm font-extrabold text-orange-600 font-mono">৳{item.price}</span>
                      <Link
                        href="/menu"
                        className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-0.5"
                      >
                        অর্ডার করুন
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 py-10 text-center text-sm text-gray-400">
                  আপনার ক্যাটাগরিতে কোনো সাজেস্টেড খাবার পাওয়া যায়নি।
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Open Status / Closing time banner */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-tr from-amber-500 to-orange-600 p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <span className="inline-block bg-white/20 text-white text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm">
              রেস্টুরেন্ট স্ট্যাটাস
            </span>
            <h3 className="text-2xl font-bold mt-2.5">আমাদের সেবা বর্তমানে সচল রয়েছে!</h3>
            <p className="text-sm text-orange-50 mt-1 max-w-md">
              সকাল ১০:০০ টা থেকে রাত ১০:০০ টা পর্যন্ত আমরা যেকোনো লাইভ অর্ডার এবং কিচেন সার্ভিস রিয়েলটাইমে সম্পন্ন করতে প্রস্তুত।
            </p>
          </div>
          <Link
            href="/menu"
            className="flex items-center gap-1 bg-white text-orange-700 font-bold px-6 py-3 rounded-2xl shadow-lg transition-transform hover:scale-105 hover:bg-orange-50 shrink-0"
          >
            <Utensils className="h-4 w-4" /> এখনই মেনু দেখুন
          </Link>
        </div>
      </section>
    </div>
  );
}
