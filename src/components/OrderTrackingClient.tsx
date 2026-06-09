"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  CheckCircle, Clock, ShoppingBag, ArrowRight, ShieldCheck, 
  ChefHat, HelpCircle, AlertCircle, RefreshCw, Calendar 
} from "lucide-react";

interface MenuItem {
  name: string;
  price: number;
}

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: MenuItem;
  customizations: string | null;
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  orderItems: OrderItem[];
}

export default function OrderTrackingClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("id");

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previousOrders, setPreviousOrders] = useState<Order[]>([]);

  // Steps definition
  const steps = [
    { label: "অর্ডার প্লেসড (Placed)", status: "PENDING", desc: "আমরা আপনার অর্ডার পেয়েছি" },
    { label: "গৃহীত (Accepted)", status: "ACCEPTED", desc: "রান্নাঘর অর্ডারটি গ্রহণ করেছে" },
    { label: "প্রস্তুত হচ্ছে (Preparing)", status: "PREPARING", desc: "শেফ আপনার খাবার তৈরি করছেন" },
    { label: "রেডি (Ready)", status: "READY", desc: "খাবার পরিবেশনের জন্য প্রস্তুত" },
    { label: "সম্পন্ন (Completed)", status: "COMPLETED", desc: "অর্ডার সম্পন্ন হয়েছে" },
  ];

  // Fetch individual order
  const fetchOrder = async (id: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
        setError(null);
      } else {
        setError("অর্ডারটির বিবরণ লোড করা সম্ভব হয়নি।");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক ত্রুটি।");
    } finally {
      setLoading(false);
    }
  };

  // Fetch historic orders from localStorage
  const fetchHistory = async () => {
    const historyIds = JSON.parse(localStorage.getItem("order_history") || "[]") as string[];
    if (historyIds.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const ordersTemp: Order[] = [];
      for (const id of historyIds.slice(-5)) { // Fetch latest 5 orders
        const res = await fetch(`/api/orders/${id}`);
        if (res.ok) {
          const data = await res.json();
          ordersTemp.push(data);
        }
      }
      setPreviousOrders(ordersTemp.reverse());
    } catch (err) {
      console.error("Failed to load order history details:", err);
    } finally {
      setLoading(false);
    }
  };

  // Poll for live status updates
  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId);
      
      // Set up 3-second automatic polling for genuine real-time simulation
      const interval = setInterval(() => {
        fetchOrder(orderId);
      }, 3000);

      return () => clearInterval(interval);
    } else {
      fetchHistory();
    }
  }, [orderId]);

  // Estimate wait time based on status
  const getWaitTime = (status: string) => {
    switch (status) {
      case "PENDING": return "১৫ - ২০ মিনিট";
      case "ACCEPTED": return "১০ - ১৫ মিনিট";
      case "PREPARING": return "৫ - ১০ মিনিট";
      case "READY": return "১ - ২ মিনিট (পরিবেশন হচ্ছে)";
      case "COMPLETED": return "সম্পন্ন";
      default: return "১০ মিনিট";
    }
  };

  // Get active step index
  const getActiveStepIndex = (status: string) => {
    return steps.findIndex((step) => step.status === status);
  };

  if (loading && !order) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <RefreshCw className="h-10 w-10 text-orange-600 animate-spin" />
        <span className="text-xs font-bold text-gray-500 mt-3">অর্ডার বিবরণ লোড হচ্ছে...</span>
      </div>
    );
  }

  // If no order ID, show list of previous orders to track
  if (!orderId) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12">
        <div className="text-center rounded-3xl bg-white border border-gray-150 p-8 shadow-md">
          <ShoppingBag className="h-12 w-12 text-orange-500 mx-auto animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-900 mt-4">অর্ডার ট্র্যাকিং সেন্টার (Tracking)</h2>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
            আপনার আগের প্লেস করা অর্ডারগুলোর লাইভ স্ট্যাটাস দেখতে নিচের তালিকা থেকে নির্বাচন করুন।
          </p>

          <div className="mt-8 space-y-3.5 text-left">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block border-b border-gray-50 pb-2">
              সর্বশেষ ৫টি অর্ডার (Recent Orders):
            </span>

            {previousOrders.length > 0 ? (
              previousOrders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => router.push(`/orders/track?id=${ord.id}`)}
                  className="flex items-center justify-between rounded-2xl border border-gray-100 p-4 hover:bg-orange-50/50 hover:border-orange-200 transition-all cursor-pointer bg-slate-50/30 shadow-sm"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-extrabold text-gray-800 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      অর্ডার #{ord.id.slice(-6).toUpperCase()}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      {new Date(ord.createdAt).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })} • {ord.orderItems.length} টি খাবার
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ord.status === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-700"
                        : ord.status === "READY"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {ord.status}
                    </span>
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-2xl">
                কোনো আগের অর্ডার পাওয়া যায়নি। মেনু তালিকা থেকে এখনই প্রথম অর্ডারটি সম্পন্ন করুন।
              </div>
            )}
          </div>

          <Link
            href="/menu"
            className="mt-8 inline-flex items-center gap-1 bg-gradient-to-r from-orange-600 to-amber-500 text-white font-bold px-6 py-3 rounded-2xl text-xs shadow-lg shadow-orange-100 hover:opacity-95"
          >
            নতুন অর্ডার করতে মেনু দেখুন
          </Link>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold text-gray-900 mt-4">ভুল অর্ডার আইডি!</h3>
        <p className="text-xs text-gray-500 mt-1">{error || "অর্ডার আইডিটি সঠিক নয়।"}</p>
        <Link
          href="/orders/track"
          className="mt-6 inline-block bg-orange-50 text-orange-600 font-bold px-5 py-2.5 rounded-xl text-xs hover:bg-orange-100"
        >
          ট্র্যাকিং সেন্টারে ফিরে যান
        </Link>
      </div>
    );
  }

  const activeIndex = getActiveStepIndex(order.status);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Status Tracker (LHS) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main card */}
          <div className="rounded-3xl bg-white border border-orange-50 p-6 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4 gap-2">
              <div>
                <span className="text-[10px] font-extrabold text-orange-600 uppercase tracking-widest bg-orange-50 px-2 py-0.5 rounded-full">
                  লাইভ ট্র্যাকিং সচল
                </span>
                <h2 className="text-xl font-extrabold text-gray-800 mt-2">
                  অর্ডার #{order.id.slice(-6).toUpperCase()}
                </h2>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Clock className="h-3.5 w-3.5 text-orange-500" />
                <span>সম্ভাব্য সময়: </span>
                <span className="font-extrabold text-gray-700 font-mono bg-slate-50 px-2 py-1 rounded-lg">
                  {getWaitTime(order.status)}
                </span>
              </div>
            </div>

            {/* Steps Vertical Timeline */}
            <div className="mt-8 relative pl-6 space-y-8 border-l border-gray-100">
              {steps.map((step, idx) => {
                const isCompleted = idx < activeIndex;
                const isActive = idx === activeIndex;
                return (
                  <div key={idx} className="relative">
                    {/* Circle Dot Indicator */}
                    <div className={`absolute -left-[35px] flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 transition-all ${
                      isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : isActive
                        ? "bg-orange-500 border-orange-500 text-white ring-4 ring-orange-100"
                        : "bg-white border-gray-200 text-gray-300"
                    }`}>
                      {(isCompleted || (isActive && order.status === "COMPLETED")) && (
                        <CheckCircle className="h-3 w-3" />
                      )}
                    </div>

                    {/* Step Content */}
                    <div className="ml-2">
                      <span className={`text-sm font-extrabold block transition-colors ${
                        isActive ? "text-orange-600" : isCompleted ? "text-gray-700" : "text-gray-400"
                      }`}>
                        {step.label}
                      </span>
                      <span className="text-xs text-gray-400 block mt-0.5">{step.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Items & Receipt Summary (RHS) */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-100 pb-2">
              অর্ডার মেমো (Order Items)
            </h3>
            
            <div className="divide-y divide-gray-50 space-y-3.5 max-h-[300px] overflow-y-auto">
              {order.orderItems.map((item) => (
                <div key={item.id} className="flex justify-between text-xs pt-3">
                  <div className="flex-1">
                    <span className="font-bold text-gray-700 block">{item.menuItem.name}</span>
                    
                    {item.customizations && (
                      <span className="text-[10px] text-gray-400 block mt-0.5">
                        + {JSON.parse(item.customizations).addons.map((a: any) => a.name).join(", ")}
                      </span>
                    )}
                    
                    <span className="text-gray-400 block mt-0.5 font-mono">
                      ৳{item.price} × {item.quantity}
                    </span>
                  </div>
                  <span className="font-extrabold text-gray-800 font-mono self-center">
                    ৳{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>সাব-টোটাল (Subtotal):</span>
                <span className="font-semibold text-gray-700 font-mono">৳{order.totalAmount}</span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 text-sm font-extrabold text-gray-800">
                <span>সর্বমোট বিল (Total Paid):</span>
                <span className="text-orange-600 font-mono">৳{order.totalAmount}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-50 rounded-2xl flex items-start gap-2 border border-slate-100">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-[10px] text-slate-500 leading-normal">
                আমাদের লাইভ কিচেন প্রসেস রিয়েলটাইমে ট্র্যাক হচ্ছে। এটি ৩ সেকেন্ড অন্তর লাইভ আপডেট নেয়।
              </span>
            </div>
            
            <button
              onClick={() => router.push("/orders/track")}
              className="w-full text-center text-[10px] font-bold text-orange-600 hover:text-orange-700 transition-colors uppercase tracking-wider block border border-orange-100 py-2.5 rounded-xl hover:bg-orange-50"
            >
              ট্র্যাকিং সেন্টারে যান
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
