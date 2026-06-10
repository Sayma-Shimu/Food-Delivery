"use client";

import React, { useState, useEffect } from "react";
import { useAuth, Role } from "@/context/AuthContext";
import { Shield, ArrowLeft, RefreshCw, UserCheck, ShieldAlert, Check, ShieldAlert as AlertIcon } from "lucide-react";
import Link from "next/link";

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
        setError(null);
      } else {
        setError("ইউজারদের তালিকা লোড করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক সমস্যা। ইউজার ডাটা অ্যাক্সেস করা যাচ্ছে না।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const changeUserRole = async (userId: string, newRole: Role) => {
    setSavingId(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        alert("রোল আপডেট করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      alert("নেটওয়ার্ক ত্রুটি।");
    } finally {
      setSavingId(null);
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
          ইউজার রোল ম্যানেজার শুধুমাত্র অ্যাডমিনিস্ট্রেটরদের জন্য সংরক্ষিত।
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
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-6 mb-8">
        <div>
          <Link href="/admin/dashboard" className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 font-bold mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> অ্যাডমিন ড্যাশবোর্ডে ফিরে যান
          </Link>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            ইউজার রোল ও পারমিশন কন্ট্রোল
            <Shield className="h-6 w-6 text-purple-600" />
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">গ্রাহকদের স্টাফ অথবা অ্যাডমিন রোলে উন্নীত বা পদাবনতি করার ইন্টারফেস</p>
        </div>

        <button
          onClick={fetchUsers}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors shadow-sm shrink-0"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 p-4 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="h-8 w-8 text-purple-600 animate-spin mx-auto" />
          <span className="text-xs text-gray-500 font-bold block mt-3">ইউজার তালিকা লোড হচ্ছে...</span>
        </div>
      ) : (
        <div className="rounded-3xl border border-gray-100 bg-white shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-slate-50/50 text-gray-400 font-bold uppercase">
                  <th className="py-4 px-6">ইউজার নাম (Name)</th>
                  <th className="py-4 px-6">ইমেইল ঠিকানা (Email)</th>
                  <th className="py-4 px-6 text-center">নিবন্ধন তারিখ</th>
                  <th className="py-4 px-6 text-right">রোল ক্যাটাগরি (Role)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-gray-700 font-medium">
                {users.map((profile) => (
                  <tr key={profile.id} className="hover:bg-slate-50/35 transition-colors">
                    <td className="py-4 px-6 font-bold text-gray-800">
                      {profile.name || "নাম পাওয়া যায়নি"}
                    </td>
                    <td className="py-4 px-6 font-mono text-gray-500">{profile.email}</td>
                    <td className="py-4 px-6 text-center text-gray-400">
                      {new Date(profile.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <select
                        value={profile.role}
                        disabled={savingId === profile.id}
                        onChange={(e) => changeUserRole(profile.id, e.target.value as Role)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold focus:outline-none bg-white ${
                          profile.role === "ADMIN"
                            ? "border-purple-200 text-purple-700 bg-purple-50/10"
                            : profile.role === "STAFF"
                            ? "border-emerald-200 text-emerald-700 bg-emerald-50/10"
                            : "border-gray-200 text-gray-700"
                        }`}
                      >
                        <option value="CUSTOMER">CUSTOMER (গ্রাহক)</option>
                        <option value="STAFF">STAFF (স্টাফ)</option>
                        <option value="ADMIN">ADMIN (অ্যাডমিন)</option>
                      </select>
                    </td>
                  </tr>
                ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-400">
                      কোনো নিবন্ধিত ইউজার পাওয়া যায়নি।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
