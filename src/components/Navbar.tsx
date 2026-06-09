"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, Role } from "@/context/AuthContext";
import { User, LogOut, LogIn, Shield, Cpu, ChefHat, ShoppingBag, Menu as MenuIcon, X } from "lucide-react";

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const pathname = usePathname();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>("CUSTOMER");
  const [emailInput, setEmailInput] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailInput || `${selectedRole.toLowerCase()}@rasana.com`;
    try {
      await login(email, selectedRole);
      setShowLoginModal(false);
      setEmailInput("");
    } catch (err) {
      alert("লগইন ব্যর্থ হয়েছে।");
    }
  };

  const quickLogin = async (role: Role) => {
    const email = `${role.toLowerCase()}@rasana.com`;
    try {
      await login(email, role);
      setShowLoginModal(false);
    } catch (err) {
      alert("লগইন ব্যর্থ হয়েছে।");
    }
  };

  const navLinks = [
    { name: "মেনু (Menu)", href: "/menu" },
    { name: "অর্ডার ট্র্যাক (Track)", href: "/orders/track" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-orange-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow-md shadow-orange-200">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              রসনা বিলাস <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full font-semibold font-mono">AI</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-orange-600 ${
                  pathname === link.href ? "text-orange-600 font-semibold" : "text-gray-600"
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            {/* Role-based Links */}
            {user?.role === "STAFF" && (
              <Link
                href="/staff/kds"
                className={`flex items-center gap-1.5 text-sm font-semibold transition-colors text-emerald-600 hover:text-emerald-700 ${
                  pathname.startsWith("/staff") ? "underline underline-offset-4" : ""
                }`}
              >
                <ChefHat className="h-4 w-4" /> KDS
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin/dashboard"
                className={`flex items-center gap-1.5 text-sm font-semibold transition-colors text-purple-600 hover:text-purple-700 ${
                  pathname.startsWith("/admin") ? "underline underline-offset-4" : ""
                }`}
              >
                <Shield className="h-4 w-4" /> Admin
              </Link>
            )}
          </nav>

          {/* User Section / Action buttons */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end text-xs">
                  <span className="font-semibold text-gray-800">{user.name}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    user.role === "ADMIN" 
                      ? "bg-purple-100 text-purple-700" 
                      : user.role === "STAFF" 
                      ? "bg-emerald-100 text-emerald-700" 
                      : "bg-orange-100 text-orange-700"
                  }`}>
                    {user.role}
                  </span>
                </div>
                
                <button
                  onClick={logout}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 transition-colors"
                  title="লগআউট"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-100 transition-all hover:opacity-95"
              >
                <LogIn className="h-4 w-4" /> লগইন (Login)
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-gray-100 p-2 text-gray-600 hover:bg-gray-50 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-gray-100 bg-white px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-medium transition-colors hover:text-orange-600 ${
                    pathname === link.href ? "text-orange-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              
              {user?.role === "STAFF" && (
                <Link
                  href="/staff/kds"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600"
                >
                  <ChefHat className="h-4 w-4" /> KDS
                </Link>
              )}
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-1.5 text-sm font-semibold text-purple-600"
                >
                  <Shield className="h-4 w-4" /> Admin
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Development Quick-Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-bold text-gray-900">রসনা বিলাস AI - লগইন</h3>
              <button
                onClick={() => setShowLoginModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Testing Panel (Premium micro-feature) */}
            <div className="mt-4 rounded-xl bg-orange-50/50 p-4 border border-orange-100/50">
              <span className="text-xs font-semibold text-orange-800">সহজ টেস্টিং প্যানেল (ক্লিক করে লগইন করুন):</span>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <button
                  onClick={() => quickLogin("CUSTOMER")}
                  className="rounded-lg bg-white border border-orange-200 py-2 text-xs font-bold text-orange-700 hover:bg-orange-100 transition-colors shadow-sm"
                >
                  গ্রাহক (Customer)
                </button>
                <button
                  onClick={() => quickLogin("STAFF")}
                  className="rounded-lg bg-white border border-emerald-200 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors shadow-sm"
                >
                  রান্নাঘর (Staff)
                </button>
                <button
                  onClick={() => quickLogin("ADMIN")}
                  className="rounded-lg bg-white border border-purple-200 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100 transition-colors shadow-sm"
                >
                  অ্যাডমিন (Admin)
                </button>
              </div>
            </div>

            {/* Manual Form */}
            <form onSubmit={handleLogin} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600">ইমেইল ঠিকানা (Email)</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600">রোল নির্বাচন করুন (Role)</label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as Role)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none bg-white"
                >
                  <option value="CUSTOMER">গ্রাহক (Customer)</option>
                  <option value="STAFF">স্টাফ / রান্নাঘর (Staff)</option>
                  <option value="ADMIN">অ্যাডমিন (Admin)</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-100 transition-all hover:bg-orange-700"
              >
                লগইন সম্পন্ন করুন
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
