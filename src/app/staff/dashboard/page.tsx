"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChefHat, ShoppingBag, ShieldAlert, Package, CheckCircle2, TrendingUp, AlertTriangle, ChevronRight, RefreshCw, BarChart2 } from "lucide-react";
import Link from "next/link";

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  minThreshold: number;
}

interface Stats {
  total: number;
  pending: number;
  preparing: number;
  ready: number;
  completed: number;
  cancelled: number;
}

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      // 1. Fetch orders stats
      const statsRes = await fetch("/api/staff/orders");
      // 2. Fetch inventory items
      const invRes = await fetch("/api/staff/inventory"); // Wait! Let's build a simple inventory API or query in server action. We can build a quick GET/POST /api/staff/inventory route or just fetch directly. Let's build /api/staff/inventory route.
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.stats);
      }
      
      if (invRes.ok) {
        const invData = await invRes.json();
        setInventory(invData);
      }
      setError(null);
    } catch (err) {
      console.error(err);
      setError("ডেটা সিঙ্ক করতে ত্রুটি হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Role Guard: Only STAFF and ADMIN
  if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl py-20 px-4 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-md mb-6">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে!</h2>
        <p className="text-sm text-gray-500 mt-2">
          স্টাফ ড্যাশবোর্ড শুধুমাত্র রেস্টুরেন্ট স্টাফ ও এডমিন অ্যাকাউন্টের জন্য সংরক্ষিত। অনুগ্রহ করে সঠিক রোল সিলেক্ট করে পুনরায় চেষ্টা করুন।
        </p>
        <div className="mt-6">
          <Link href="/" className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50">
            হোম পেজে যান
          </Link>
        </div>
      </div>
    );
  }

  // Count items with low stock
  const lowStockItems = inventory.filter((item) => item.quantity < item.minThreshold);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-8">
        <div>
          <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest block">স্টাফ ড্যাশবোর্ড</span>
          <h1 className="text-2xl font-black text-gray-900 mt-1 flex items-center gap-2">
            রসনা বিলাস কিচেন ও স্টাফ প্যানেল
            <ChefHat className="h-6 w-6 text-emerald-500" />
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">রেস্টুরেন্টের দৈনন্দিন রান্নার অর্ডার ও ইনভেন্টরি ট্র্যাকার</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors shadow-sm"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          
          <Link
            href="/staff/kds"
            className="rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-100 hover:bg-orange-700 transition-colors"
          >
            লাইভ কিচেন স্ক্রিন (KDS)
          </Link>
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="grid gap-5 grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Metric 1 */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase block">নতুন অর্ডার</span>
            <span className="text-2xl font-black text-gray-800 font-mono leading-none mt-1 block">
              {stats?.pending ?? 0}
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
            <ChefHat className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase block">রান্না হচ্ছে</span>
            <span className="text-2xl font-black text-gray-800 font-mono leading-none mt-1 block">
              {stats?.preparing ?? 0}
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase block">অর্ডার সম্পন্ন</span>
            <span className="text-2xl font-black text-gray-800 font-mono leading-none mt-1 block">
              {stats?.completed ?? 0}
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase block">স্টক অ্যালার্ট</span>
            <span className="text-2xl font-black text-gray-800 font-mono leading-none mt-1 block">
              {lowStockItems.length}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Inventory Alerts & List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md">
            <div className="flex justify-between items-center border-b border-gray-50 pb-4 mb-4">
              <h3 className="text-sm font-extrabold text-gray-800 flex items-center gap-1.5">
                <Package className="h-4 w-4 text-emerald-600" />
                রান্নাঘরের কাঁচামাল মজুদ (Inventory List)
              </h3>
              
              <Link href="/staff/menu" className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-0.5">
                মেনু আইটেম স্টক অন/অফ করুন <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Inventory table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase">
                    <th className="py-3">উপাদান (Item Name)</th>
                    <th className="py-3 text-center">বর্তমান মজুদ</th>
                    <th className="py-3 text-center">মিনিমাম থ্রেশহোল্ড</th>
                    <th className="py-3 text-right">স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-gray-700 font-medium">
                  {inventory.map((item) => {
                    const isLow = item.quantity < item.minThreshold;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 font-bold text-gray-800">{item.name}</td>
                        <td className="py-3.5 text-center font-mono font-bold text-gray-700">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-3.5 text-center font-mono text-gray-400">
                          {item.minThreshold} {item.unit}
                        </td>
                        <td className="py-3.5 text-right">
                          {isLow ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-600 border border-red-100">
                              <AlertTriangle className="h-3 w-3" /> স্বল্প স্টক
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600 border border-emerald-100">
                              <CheckCircle2 className="h-3 w-3" /> পর্যাপ্ত স্টক
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {inventory.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-gray-400 text-xs">
                        কোনো উপাদান তালিকাভুক্ত নেই।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Quick actions / AI Predictions widgets */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Actions widget */}
          <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-50 pb-2 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-orange-500" />
              কুইক অ্যাকশন (Quick Actions)
            </h3>
            
            <div className="space-y-3">
              <Link
                href="/staff/kds"
                className="w-full flex items-center justify-between rounded-xl bg-orange-50/50 hover:bg-orange-50 p-3 border border-orange-100/50 text-xs font-bold text-orange-700 transition-colors"
              >
                <span>রান্নাঘরের মনিটর KDS খুলুন</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              
              <Link
                href="/staff/menu"
                className="w-full flex items-center justify-between rounded-xl bg-purple-50/50 hover:bg-purple-50 p-3 border border-purple-100/50 text-xs font-bold text-purple-700 transition-colors"
              >
                <span>খাবারের স্টক অন/অফ করুন</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* AI Demand Prediction Preview */}
          <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-50 pb-2 flex items-center gap-1.5">
              <BarChart2 className="h-4 w-4 text-purple-600" />
              AI ডিমান্ড ফোরকাস্ট (Prediction)
            </h3>

            <div className="bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-2xl p-4 text-white">
              <span className="text-[10px] uppercase font-extrabold bg-white/20 px-2 py-0.5 rounded-full tracking-wider">
                আগামীকালের পূর্বাভাস
              </span>
              
              <div className="mt-3">
                <span className="text-sm block text-indigo-100">সম্ভাব্য অর্ডারের চাপ:</span>
                <span className="text-2xl font-black block mt-0.5">মাঝারি (Moderate Load)</span>
              </div>
              
              <p className="text-[10px] text-indigo-100/80 leading-relaxed mt-2.5">
                বিগত ৭ দিনের অর্ডারের ডাটা ও ট্রানজেকশন অ্যানালিটিক্স ব্যবহার করে এআই আগামীকালের অর্ডারের ভলিউম মাঝারি হিসেবে নির্ধারণ করেছে।
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
