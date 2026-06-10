"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Settings, ArrowLeft, RefreshCw, Save, CheckCircle2, ShieldAlert, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  
  // Settings Form State
  const [storeStatus, setStoreStatus] = useState("open");
  const [taxRate, setTaxRate] = useState("5");
  const [serviceCharge, setServiceCharge] = useState("10");
  const [announcement, setAnnouncement] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.store_status) setStoreStatus(data.store_status);
        if (data.tax_rate) setTaxRate(data.tax_rate);
        if (data.service_charge) setServiceCharge(data.service_charge);
        if (data.announcement_banner) setAnnouncement(data.announcement_banner);
        setError(null);
      } else {
        setError("সিস্টেম সেটিংস লোড করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক সমস্যা।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    const payload = {
      settings: {
        store_status: storeStatus,
        tax_rate: taxRate,
        service_charge: serviceCharge,
        announcement_banner: announcement,
      },
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      } else {
        alert("সেটিংস সেভ করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      alert("নেটওয়ার্ক এরর।");
    } finally {
      setSaving(false);
    }
  };

  // Role Guard: Only ADMIN
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl py-20 px-4 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-md mb-6">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে!</h2>
        <p className="text-sm text-gray-500 mt-2">
          সিস্টেম সেটিংস এডিটর শুধুমাত্র এডমিনদের জন্য নির্ধারিত।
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
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-8">
        <div>
          <Link href="/admin/dashboard" className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 font-bold mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> অ্যাডমিন ড্যাশবোর্ডে ফিরে যান
          </Link>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            রেস্টুরেন্ট অপারেশনাল সেটিংস
            <Settings className="h-6 w-6 text-purple-600 animate-spin" style={{ animationDuration: "12s" }} />
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">ট্যাক্স রেট, সার্ভিস চার্জ এবং লাইভ রেস্টুরেন্ট ওপেনিং উইজেট সেটিংস</p>
        </div>

        <button
          onClick={fetchSettings}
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
          <RefreshCw className="h-8 w-8 text-purple-600 animate-spin mx-auto" />
          <span className="text-xs text-gray-500 font-bold block mt-3">কনফিগারেশন লোড হচ্ছে...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-md space-y-6">
          {/* Setting 1: Store status */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">রেস্টুরেন্ট স্ট্যাটাস (Store Status)</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStoreStatus("open")}
                className={`rounded-xl border py-3 text-xs font-bold transition-all ${
                  storeStatus === "open"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm"
                    : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                }`}
              >
                সচল ও খোলা (OPEN)
              </button>
              <button
                type="button"
                onClick={() => setStoreStatus("closed")}
                className={`rounded-xl border py-3 text-xs font-bold transition-all ${
                  storeStatus === "closed"
                    ? "border-red-500 bg-red-50 text-red-700 shadow-sm"
                    : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                }`}
              >
                বন্ধ (CLOSED)
              </button>
            </div>
          </div>

          {/* Setting 2: Tax rate */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">ভ্যাট হার (%) (VAT Rate)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-gray-700 focus:border-purple-500 focus:outline-none font-semibold"
              required
            />
          </div>

          {/* Setting 3: Service charge */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">সার্ভিস চার্জ (৳) (Service Charge)</label>
            <input
              type="number"
              min="0"
              value={serviceCharge}
              onChange={(e) => setServiceCharge(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-gray-700 focus:border-purple-500 focus:outline-none font-semibold"
              required
            />
          </div>

          {/* Setting 4: Announcement banner */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">রেস্টুরেন্ট নোটিশ বোর্ড (Notice Text)</label>
            <textarea
              rows={3}
              placeholder="ল্যান্ডিং পেজে ইউজারদের দেখানোর মতো জরুরি নোটিশ..."
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-gray-700 focus:border-purple-500 focus:outline-none font-semibold"
            />
          </div>

          {/* Save Button */}
          <div className="flex items-center gap-3 pt-3 border-t border-gray-50">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs px-6 py-3 shadow-md flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "সংরক্ষণ হচ্ছে..." : "কনফিগারেশন সংরক্ষণ করুন"}
            </button>

            {savedSuccess && (
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 animate-fade-in">
                <CheckCircle2 className="h-4 w-4" /> কনফিগারেশন সেভ হয়েছে!
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
