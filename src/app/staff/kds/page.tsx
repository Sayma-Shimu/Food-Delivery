"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChefHat, RefreshCw, Clock, Check, Play, AlertCircle, Ban, ArrowRight, ShieldAlert } from "lucide-react";
import Link from "next/link";

interface MenuItem {
  id: string;
  name: string;
}

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: MenuItem;
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  orderItems: OrderItem[];
  user?: {
    name: string | null;
    email: string;
  } | null;
}

export default function KitchenDisplayPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/staff/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.activeOrders || []);
        setError(null);
      } else {
        setError("লাইভ অর্ডারগুলো লোড করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("KDS sync error:", err);
      setError("নেটওয়ার্ক ত্রুটি। লাইভ আপডেট বন্ধ রয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
      fetchOrders();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        // Optimistically update status in state
        setOrders((prev) =>
          prev
            .map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
            .filter((o) => ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status))
        );
      } else {
        alert("অর্ডার স্ট্যাটাস পরিবর্তন করা সম্ভব হয়নি।");
      }
    } catch (err) {
      console.error(err);
      alert("নেটওয়ার্ক সমস্যার কারণে আপডেট ব্যর্থ হয়েছে।");
    } finally {
      setUpdatingId(null);
    }
  };

  // Role Guard: Only STAFF and ADMIN can view KDS
  if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl py-20 px-4 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-md mb-6">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে!</h2>
        <p className="text-sm text-gray-500 mt-2">
          কিচেন ডিসপ্লে সিস্টেম (KDS) শুধুমাত্র রেস্টুরেন্ট স্টাফ ও এডমিন অ্যাকাউন্টের জন্য সংরক্ষিত। অনুগ্রহ করে লগইন প্যানেল ব্যবহার করে সঠিক রোল সিলেক্ট করে পুনরায় চেষ্টা করুন।
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link href="/" className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50">
            হোম পেজে যান
          </Link>
        </div>
      </div>
    );
  }

  const getMinutesElapsed = (createdAtString: string) => {
    const created = new Date(createdAtString);
    const now = new Date();
    const diffMs = now.getTime() - created.getTime();
    return Math.floor(diffMs / 1000 / 60);
  };

  const getElapsedTimeColor = (elapsedMinutes: number) => {
    if (elapsedMinutes >= 15) return "text-red-600 bg-red-50 border-red-100 animate-pulse";
    if (elapsedMinutes >= 8) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-gray-500 bg-gray-50 border-gray-100";
  };

  const pendingOrders = orders.filter((o) => o.status === "PENDING");
  const preparingOrders = orders.filter((o) => o.status === "PREPARING" || o.status === "ACCEPTED");
  const readyOrders = orders.filter((o) => o.status === "READY");

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-950 text-slate-100">
      {/* KDS Header Banner */}
      <div className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ChefHat className="h-6 w-6 text-emerald-500" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              কিচেন ডিসপ্লে সিস্টেম (Kitchen KDS)
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </h1>
            <p className="text-xs text-slate-400">রিয়েলটাইম কিচেন টাস্ক মনিটর ও অর্ডার ফুলফিলমেন্ট</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {error && (
            <div className="flex items-center gap-1.5 text-xs bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-xl text-red-400">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>{error}</span>
            </div>
          )}
          
          <button
            onClick={fetchOrders}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <Link
            href="/staff/dashboard"
            className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-950/20 hover:opacity-95"
          >
            স্টাফ ড্যাশবোর্ড
          </Link>
        </div>
      </div>

      {/* Columns Board */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-x divide-slate-800 overflow-hidden">
        
        {/* Column 1: PENDING */}
        <div className="flex flex-col h-full overflow-hidden">
          <div className="bg-slate-900/40 px-5 py-3 border-b border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              নতুন অর্ডার (Pending)
            </span>
            <span className="rounded-full bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 text-xs font-bold text-orange-400 font-mono">
              {pendingOrders.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {pendingOrders.map((order) => {
              const elapsed = getMinutesElapsed(order.createdAt);
              return (
                <div key={order.id} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-4 hover:border-slate-700 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono block">ID: {order.id.slice(0, 8)}</span>
                      <span className="text-xs font-bold text-slate-200 mt-0.5 block">
                        গ্রাহক: {order.user?.name || "অতিথি ইউজার"}
                      </span>
                    </div>
                    
                    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-lg text-[10px] font-bold ${getElapsedTimeColor(elapsed)}`}>
                      <Clock className="h-3 w-3" /> {elapsed} মিনিট আগে
                    </span>
                  </div>

                  <div className="border-t border-b border-slate-800 py-3.5 space-y-2.5">
                    {order.orderItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">{item.menuItem.name}</span>
                        <span className="font-bold text-emerald-400 font-mono">× {item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => updateStatus(order.id, "PREPARING")}
                      disabled={updatingId === order.id}
                      className="flex-1 rounded-xl bg-orange-600 py-2.5 text-[11px] font-bold text-white hover:bg-orange-700 transition-colors flex items-center justify-center gap-1"
                    >
                      <Play className="h-3.5 w-3.5" /> রান্না শুরু করুন
                    </button>
                    <button
                      onClick={() => updateStatus(order.id, "CANCELLED")}
                      disabled={updatingId === order.id}
                      className="rounded-xl bg-slate-800 border border-slate-700 hover:bg-red-900/30 hover:border-red-900/50 p-2.5 text-slate-400 hover:text-red-400 transition-colors"
                      title="অর্ডার বাতিল"
                    >
                      <Ban className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            
            {pendingOrders.length === 0 && (
              <div className="py-20 text-center text-xs text-slate-500">কোনো নতুন অর্ডার নেই।</div>
            )}
          </div>
        </div>

        {/* Column 2: PREPARING */}
        <div className="flex flex-col h-full overflow-hidden">
          <div className="bg-slate-900/40 px-5 py-3 border-b border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              রান্না হচ্ছে (Preparing)
            </span>
            <span className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-bold text-cyan-400 font-mono">
              {preparingOrders.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {preparingOrders.map((order) => {
              const elapsed = getMinutesElapsed(order.createdAt);
              return (
                <div key={order.id} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-4 hover:border-slate-700 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono block">ID: {order.id.slice(0, 8)}</span>
                      <span className="text-xs font-bold text-slate-200 mt-0.5 block">
                        গ্রাহক: {order.user?.name || "অতিথি ইউজার"}
                      </span>
                    </div>
                    
                    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-lg text-[10px] font-bold ${getElapsedTimeColor(elapsed)}`}>
                      <Clock className="h-3 w-3" /> {elapsed} মিনিট আগে
                    </span>
                  </div>

                  <div className="border-t border-b border-slate-800 py-3.5 space-y-2.5">
                    {order.orderItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">{item.menuItem.name}</span>
                        <span className="font-bold text-emerald-400 font-mono">× {item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => updateStatus(order.id, "READY")}
                    disabled={updatingId === order.id}
                    className="w-full rounded-xl bg-cyan-600 py-2.5 text-[11px] font-bold text-white hover:bg-cyan-700 transition-colors flex items-center justify-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" /> খাবার প্রস্তুত সম্পন্ন
                  </button>
                </div>
              );
            })}
            
            {preparingOrders.length === 0 && (
              <div className="py-20 text-center text-xs text-slate-500">কোনো খাবার রান্না হচ্ছে না।</div>
            )}
          </div>
        </div>

        {/* Column 3: READY */}
        <div className="flex flex-col h-full overflow-hidden">
          <div className="bg-slate-900/40 px-5 py-3 border-b border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              পরিবেশনের জন্য প্রস্তুত (Ready)
            </span>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400 font-mono">
              {readyOrders.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {readyOrders.map((order) => {
              const elapsed = getMinutesElapsed(order.createdAt);
              return (
                <div key={order.id} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-4 hover:border-slate-700 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono block">ID: {order.id.slice(0, 8)}</span>
                      <span className="text-xs font-bold text-slate-200 mt-0.5 block">
                        গ্রাহক: {order.user?.name || "অতিথি ইউজার"}
                      </span>
                    </div>
                    
                    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-lg text-[10px] font-bold ${getElapsedTimeColor(elapsed)}`}>
                      <Clock className="h-3 w-3" /> {elapsed} মিনিট আগে
                    </span>
                  </div>

                  <div className="border-t border-b border-slate-800 py-3.5 space-y-2.5">
                    {order.orderItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">{item.menuItem.name}</span>
                        <span className="font-bold text-emerald-400 font-mono">× {item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => updateStatus(order.id, "COMPLETED")}
                    disabled={updatingId === order.id}
                    className="w-full rounded-xl bg-emerald-600 py-2.5 text-[11px] font-bold text-white hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1"
                  >
                    <ArrowRight className="h-3.5 w-3.5" /> কাস্টমারকে ডেলিভারি করুন
                  </button>
                </div>
              );
            })}
            
            {readyOrders.length === 0 && (
              <div className="py-20 text-center text-xs text-slate-500">কোনো প্রস্তুত খাবার নেই।</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
