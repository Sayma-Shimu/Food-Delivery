"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { 
  Shield, DollarSign, ShoppingCart, Users, Award, 
  Settings, FileText, ChevronRight, RefreshCw, BarChart3,
  ShieldAlert, Sparkles, Activity
} from "lucide-react";
import Link from "next/link";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";

interface Metrics {
  totalRevenue: number;
  totalOrdersCount: number;
  avgOrderValue: number;
  totalUsersCount: number;
}

interface AuditLog {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
  user?: {
    email: string;
  } | null;
}

interface ChartItem {
  name: string;
  value: number;
}

const COLORS = ["#f97316", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#f59e0b"];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminData = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics);
        setChartData(data.chartData);
        setLogs(data.auditLogs);
        setError(null);
      } else {
        setError("অ্যাডমিন রিপোর্ট লোড করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক ত্রুটি। লাইভ আপডেট সম্ভব হচ্ছে না।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Role Guard: Only ADMIN
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl py-20 px-4 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-md mb-6">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে!</h2>
        <p className="text-sm text-gray-500 mt-2">
          এই পৃষ্ঠাটি শুধুমাত্র সিস্টেম অ্যাডমিনিস্ট্রেটরদের জন্য সংরক্ষিত। অনুগ্রহ করে আপনার অ্যাকাউন্ট ভেরিফাই করুন।
        </p>
        <div className="mt-6">
          <Link href="/" className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-gray-50">
            হোম পেজে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-8">
        <div>
          <span className="text-xs font-extrabold text-purple-600 uppercase tracking-widest block">ম্যানেজমেন্ট কনসোল</span>
          <h1 className="text-2xl font-black text-gray-900 mt-1 flex items-center gap-2">
            রসনা বিলাস কন্ট্রোল প্যানেল (Admin Portal)
            <Shield className="h-6 w-6 text-purple-600 animate-pulse" />
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">রেস্টুরেন্ট অপারেশনস, ইউজার রোল ও ফিনান্সিয়াল অ্যানালিটিক্স</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAdminData}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors shadow-sm"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          
          <Link
            href="/admin/users"
            className="rounded-xl border border-purple-200 bg-purple-50 text-purple-700 font-bold text-xs px-4 py-2.5 hover:bg-purple-100 transition-colors shadow-sm"
          >
            ইউজার রোল ম্যানেজমেন্ট
          </Link>

          <Link
            href="/admin/settings"
            className="rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-purple-900/10 hover:bg-purple-800 transition-colors"
          >
            সিস্টেম সেটিংস
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 p-4 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="h-8 w-8 text-purple-600 animate-spin mx-auto" />
          <span className="text-xs text-gray-500 font-bold block mt-3">অ্যাডমিন ড্যাশবোর্ড লোড হচ্ছে...</span>
        </div>
      ) : (
        <>
          {/* Key Metrics Grid */}
          <div className="grid gap-5 grid-cols-2 lg:grid-cols-4 mb-8">
            {/* Metric 1 */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block">মোট রাজস্ব (Revenue)</span>
                <span className="text-xl font-black text-gray-800 font-mono leading-none mt-1 block">
                  ৳{metrics?.totalRevenue ?? 0}
                </span>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShoppingCart className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block">মোট সফল অর্ডার</span>
                <span className="text-xl font-black text-gray-800 font-mono leading-none mt-1 block">
                  {metrics?.totalOrdersCount ?? 0}
                </span>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block">অর্ডার গড় মূল্য</span>
                <span className="text-xl font-black text-gray-800 font-mono leading-none mt-1 block">
                  ৳{metrics?.avgOrderValue ?? 0}
                </span>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block">নিবন্ধিত ইউজার</span>
                <span className="text-xl font-black text-gray-800 font-mono leading-none mt-1 block">
                  {metrics?.totalUsersCount ?? 0}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Sales Chart (LHS) */}
            <div className="lg:col-span-7 rounded-3xl border border-gray-100 bg-white p-6 shadow-md">
              <h3 className="text-sm font-extrabold text-gray-800 flex items-center gap-1.5 border-b border-gray-50 pb-4 mb-6">
                <BarChart3 className="h-4 w-4 text-purple-600" />
                ক্যাটাগরি ভিত্তিক মোট বিক্রয় বন্টন (Sales Distribution)
              </h3>
              
              <div className="h-72 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ background: "#1e293b", borderRadius: "12px", border: "none", color: "#f8fafc", fontSize: "12px" }}
                        cursor={{ fill: "#f8fafc", opacity: 0.05 }}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={45}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">
                    চার্ট দেখানোর মতো পর্যাপ্ত সফল অর্ডার নেই।
                  </div>
                )}
              </div>
            </div>

            {/* Audit Logs & History (RHS) */}
            <div className="lg:col-span-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-md flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-gray-800 flex items-center gap-1.5 border-b border-gray-50 pb-4 mb-4">
                  <Activity className="h-4 w-4 text-purple-600" />
                  সাম্প্রতিক সিস্টেম অ্যাক্টিভিটি (Audit Logs)
                </h3>
                
                <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
                  {logs.map((log) => (
                    <div key={log.id} className="text-xs border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                      <div className="flex justify-between items-center text-[10px] text-gray-400 font-semibold mb-1">
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                          {log.action}
                        </span>
                        <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                      </div>
                      
                      <p className="text-gray-700 font-medium">{log.details}</p>
                    </div>
                  ))}

                  {logs.length === 0 && (
                    <div className="py-12 text-center text-gray-400">কোনো সিস্টেম অ্যাক্টিভিটি পাওয়া যায়নি।</div>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-50 pt-4 mt-4 text-center">
                <Link
                  href="/admin/users"
                  className="inline-flex items-center gap-0.5 text-xs font-bold text-purple-600 hover:text-purple-700"
                >
                  ইউজারদের অ্যাক্সেস ও রোলসমূহ পরিচালনা করুন <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
