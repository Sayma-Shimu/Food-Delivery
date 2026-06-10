"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChefHat, ArrowLeft, ToggleLeft, ToggleRight, Sparkles, RefreshCw, AlertCircle, ShieldAlert, CheckCircle2 } from "lucide-react";
import Link from "next/link";

interface AddOn {
  id: string;
  name: string;
  price: number;
}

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
  addons: AddOn[];
}

interface Category {
  id: string;
  name: string;
  menuItems: MenuItem[];
}

export default function StaffMenuPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMenu = async () => {
    try {
      const res = await fetch("/api/orders"); // wait, let's load all menu items from DB. We can fetch from /api/menu but wait, do we have /api/menu endpoint? Wait, we can fetch categories from /api/staff/menu-items or implement a simple GET /api/menu which gets categories and items. Let's create `/api/menu` endpoint that returns all items grouped by categories, or we can write a simple endpoint /api/staff/menu-items. Let's do `/api/menu` since `/api/menu` is part of Customer APIs in the SRS (GET /api/menu). Let's implement `/api/menu/route.ts` first, and use it here!
      const menuRes = await fetch("/api/menu");
      if (menuRes.ok) {
        const data = await menuRes.json();
        setCategories(data);
        setError(null);
      } else {
        setError("মেনু কার্ড লোড করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক সমস্যা। মেনু রিফ্রেশ করা সম্ভব হয়নি।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const toggleAvailability = async (itemId: string, currentStatus: boolean) => {
    setTogglingId(itemId);
    try {
      const res = await fetch(`/api/menu/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !currentStatus }),
      });

      if (res.ok) {
        // Update local state state
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            menuItems: cat.menuItems.map((item) =>
              item.id === itemId ? { ...item, isAvailable: !currentStatus } : item
            ),
          }))
        );
      } else {
        alert("স্টক স্ট্যাটাস আপডেট করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      alert("নেটওয়ার্ক ত্রুটি।");
    } finally {
      setTogglingId(null);
    }
  };

  // Role Guard: Only STAFF and ADMIN
  if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl py-20 px-4 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-md mb-6">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে!</h2>
        <p className="text-sm text-gray-500 mt-2">
          মেনু স্ট্যাটাস ম্যানেজার শুধুমাত্র স্টাফ ও এডমিনদের জন্য নির্ধারিত।
        </p>
        <div className="mt-6">
          <Link href="/" className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50">
            হোম পেজে যান
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-8">
        <div>
          <Link href="/staff/dashboard" className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 font-bold mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> স্টাফ ড্যাশবোর্ডে ফিরে যান
          </Link>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            খাবারের তালিকা ও স্টক ম্যানেজমেন্ট
            <ChefHat className="h-6 w-6 text-orange-500" />
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">মেনু আইটেমের স্টক লাইভ চালু বা বন্ধ করার কন্ট্রোল প্যানেল</p>
        </div>

        <button
          onClick={fetchMenu}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors shadow-sm shrink-0"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 p-4 text-xs font-semibold text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="h-8 w-8 text-orange-600 animate-spin mx-auto" />
          <span className="text-xs text-gray-500 font-bold block mt-3.5">মেনু কার্ড লোড হচ্ছে...</span>
        </div>
      ) : (
        <div className="space-y-10">
          {categories.map((category) => (
            <div key={category.id} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md">
              <h3 className="text-sm font-extrabold text-orange-700 bg-orange-50/70 border border-orange-100/50 px-4 py-2 rounded-xl inline-block mb-6 uppercase tracking-wider">
                {category.name}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                {category.menuItems.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 flex justify-between items-center transition-all ${
                      item.isAvailable
                        ? "border-gray-150 bg-white hover:border-gray-300"
                        : "border-red-50 bg-red-50/10 opacity-70"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-extrabold text-gray-800 block">{item.name}</span>
                      <span className="text-[10px] text-gray-400 font-mono block">মূল্য: ৳{item.price}</span>
                      <div className="flex gap-1.5 mt-1">
                        {item.isAvailable ? (
                          <span className="inline-flex items-center text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100 leading-none">
                            স্টক সচল
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[9px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded-md border border-red-100 leading-none">
                            স্টক আউট
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleAvailability(item.id, item.isAvailable)}
                      disabled={togglingId === item.id}
                      className="shrink-0 transition-transform active:scale-95"
                      title={item.isAvailable ? "স্টক অফ করুন" : "স্টক অন করুন"}
                    >
                      {item.isAvailable ? (
                        <ToggleRight className="h-9 w-9 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="h-9 w-9 text-gray-300" />
                      )}
                    </button>
                  </div>
                ))}

                {category.menuItems.length === 0 && (
                  <div className="col-span-2 py-6 text-center text-xs text-gray-400">
                    এই ক্যাটাগরিতে কোনো খাবার এন্ট্রি করা হয়নি।
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
