"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Users, Share2, Clipboard, Plus, RefreshCw, ShoppingBag, 
  HelpCircle, UserCheck, Flame, Leaf, Check, Info, Award 
} from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
}

interface GroupOrderMember {
  id: string;
  userId: string;
  userName: string;
}

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: MenuItem;
}

interface Order {
  id: string;
  userId: string | null;
  totalAmount: number;
  orderItems: OrderItem[];
}

interface GroupOrder {
  id: string;
  creatorId: string;
  status: string;
  totalAmount: number;
  members: GroupOrderMember[];
  orders: Order[];
}

interface GroupOrderClientProps {
  groupId: string;
  menuItems: MenuItem[];
}

export default function GroupOrderClient({ groupId, menuItems }: GroupOrderClientProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [group, setGroup] = useState<GroupOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Join modal state
  const [joinName, setJoinName] = useState("");
  const [joining, setJoining] = useState(false);

  // Link copy state
  const [copied, setCopied] = useState(false);

  // Add Item to Group State
  const [selectedItemId, setSelectedItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addingItem, setAddingItem] = useState(false);

  const fetchGroupData = async () => {
    try {
      const res = await fetch(`/api/group-orders/${groupId}`);
      if (res.ok) {
        const data = await res.json();
        setGroup(data);
        setError(null);
      } else {
        setError("গ্রুপ অর্ডার সেশনটি লোড করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক সমস্যা।");
    } finally {
      setLoading(false);
    }
  };

  // Join the group order action
  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinName.trim()) return;
    setJoining(true);

    const joinData = {
      action: "join",
      userId: user?.uid || `mock-uid-groupmember-${Date.now()}`,
      userName: joinName,
    };

    try {
      const res = await fetch(`/api/group-orders/${groupId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(joinData),
      });

      if (res.ok) {
        // Refresh local group data
        await fetchGroupData();
      } else {
        alert("গ্রুপে যোগ দিতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setJoining(false);
    }
  };

  // Add item to group order action
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) return;
    setAddingItem(true);

    const item = menuItems.find((m) => m.id === selectedItemId);
    if (!item) return;

    const currentMemberId = user?.uid || group?.members.find((m) => m.userName === joinName)?.userId;
    if (!currentMemberId && group && group.members.length > 0) {
      alert("দয়া করে প্রথমে গ্রুপ অর্ডার সেশনে যোগ দিন।");
      setAddingItem(false);
      return;
    }

    const payload = {
      action: "add_item",
      userId: currentMemberId || `mock-uid-guest-${Date.now()}`,
      userName: user?.name || joinName || "ইউজার",
      totalAmount: item.price * quantity,
      items: [
        {
          menuItemId: item.id,
          quantity,
          price: item.price,
        },
      ],
    };

    try {
      const res = await fetch(`/api/group-orders/${groupId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSelectedItemId("");
        setQuantity(1);
        await fetchGroupData();
      } else {
        alert("খাবার যোগ করা সম্ভব হয়নি।");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingItem(false);
    }
  };

  // Poll for updates every 3 seconds to keep all participants synced in real-time
  useEffect(() => {
    fetchGroupData();
    const interval = setInterval(() => {
      fetchGroupData();
    }, 3000);

    return () => clearInterval(interval);
  }, [groupId]);

  const copyShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check if active user is a member of the group
  const isJoined = () => {
    if (!group) return false;
    if (user?.uid && group.members.find((m) => m.userId === user.uid)) return true;
    return false;
  };

  if (loading && !group) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <RefreshCw className="h-10 w-10 text-orange-600 animate-spin" />
        <span className="text-xs font-bold text-gray-500 mt-3">গ্রুপ অর্ডার সেশন লোড হচ্ছে...</span>
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="mx-auto w-full max-w-md py-20 text-center px-4">
        <Users className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold text-gray-900 mt-4">ভুল সেশন আইডি!</h3>
        <p className="text-xs text-gray-500 mt-1">{error || "গ্রুপ সেশন আইডিটি সঠিক নয়।"}</p>
      </div>
    );
  }

  const membersCount = group.members.length;
  const splitBillAmount = membersCount > 0 ? (group.totalAmount / membersCount).toFixed(0) : "0";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Share Header */}
      <div className="rounded-3xl bg-white border border-orange-50 p-6 shadow-md mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <div className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            <Users className="h-3 w-3" /> গ্রুপ অর্ডার সেশন সচল
          </div>
          <h2 className="text-xl font-extrabold text-gray-900 mt-2">
            বন্ধুদের সাথে রসনা বিলাস গ্রুপ শেয়ারিং
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            নিচের লিঙ্কটি কপি করে বন্ধুদের পাঠান। তারা গ্রুপে যোগ দিয়ে নিজেদের পছন্দের খাবার তালিকায় যুক্ত করতে পারবে।
          </p>
        </div>

        {/* Share Link Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={copyShareLink}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-orange-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-orange-100 hover:bg-orange-700 transition-all w-full sm:w-auto"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" /> লিঙ্ক কপিড!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" /> লিঙ্ক শেয়ার করুন
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Join Overlay if not Joined */}
      {!isJoined() && (
        <div className="rounded-3xl bg-purple-50 border border-purple-100 p-6 text-center mb-8 shadow-sm">
          <h3 className="text-lg font-bold text-purple-900">রসনা বিলাস গ্রুপ অর্ডারে যোগ দিন!</h3>
          <p className="text-xs text-purple-700 mt-1 max-w-sm mx-auto">
            আপনার নাম দিয়ে এখনই গ্রুপ সেশনে যোগ দিন যাতে অন্যান্য সদস্যরা আপনার খাবার পছন্দ দেখতে পায়।
          </p>
          
          <form onSubmit={handleJoin} className="mt-4 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
            <input
              type="text"
              placeholder="আপনার সুন্দর নামটি লিখুন... (যেমন: অনিক)"
              value={joinName}
              onChange={(e) => setJoinName(e.target.value)}
              className="flex-1 rounded-xl border border-purple-200 px-4 py-2.5 text-xs text-gray-800 bg-white focus:outline-none focus:ring-1 focus:ring-purple-400"
              required
            />
            <button
              type="submit"
              disabled={joining}
              className="rounded-xl bg-purple-700 text-white font-bold text-xs px-6 py-2.5 hover:bg-purple-800 transition-all shadow-md shadow-purple-100 shrink-0"
            >
              {joining ? "যোগদান হচ্ছে..." : "গ্রুপে যোগ দিন"}
            </button>
          </form>
        </div>
      )}

      {/* 3. Grid Columns */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Active Items list (LHS) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Members order details card */}
          <div className="rounded-3xl bg-white border border-gray-100 p-6 shadow-md">
            <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-50 pb-3 flex items-center gap-1.5">
              <ShoppingBag className="h-4 w-4 text-orange-600" />
              গ্রুপের খাবার ঝুড়ি (Added Group Items)
            </h3>

            {/* Render items by sub-orders */}
            <div className="mt-4 divide-y divide-gray-100 space-y-4">
              {group.orders.length > 0 ? (
                group.orders.map((ord, idx) => (
                  <div key={ord.id} className="pt-4 first:pt-0">
                    <div className="flex items-center gap-1.5 mb-3">
                      <div className="h-6 w-6 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-extrabold text-orange-700 font-mono">
                        {idx + 1}
                      </div>
                      <span className="text-xs font-bold text-gray-800">
                        বন্ধুর নির্বাচন (Added Member)
                      </span>
                    </div>

                    <div className="pl-7 space-y-2">
                      {ord.orderItems.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-xs">
                          <div className="space-y-0.5">
                            <span className="font-semibold text-gray-700">{item.menuItem.name}</span>
                            <span className="text-[10px] text-gray-400 block font-mono">
                              ৳{item.price} × {item.quantity}
                            </span>
                          </div>
                          <span className="font-extrabold text-gray-800 font-mono">
                            ৳{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-2xl">
                  ঝুড়িতে এখনও কোনো খাবার যোগ করা হয়নি। ডানদিকের প্যানেল থেকে খাবার নির্বাচন করে যুক্ত করুন।
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Members list & Bill Split (RHS) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Bill splitting summary */}
          <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-55 pb-2 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-purple-600" />
              বিল স্প্লিট ক্যালকুলেটর (Bill Split)
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>গ্রুপ সদস্য সংখ্যা:</span>
                <span className="font-bold text-gray-700 font-mono">{membersCount} জন</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>একত্রিত মোট বিল:</span>
                <span className="font-extrabold text-gray-700 font-mono">৳{group.totalAmount}</span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 text-sm font-extrabold text-gray-800 bg-purple-50/50 p-2.5 rounded-xl">
                <span className="text-purple-900">জনপ্রতি বিল (Per Head):</span>
                <span className="text-purple-700 font-mono">৳{splitBillAmount}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-purple-50/30 rounded-2xl flex items-start gap-2 border border-purple-100/30">
              <Info className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
              <span className="text-[10px] text-purple-600/80 leading-normal">
                গ্রুপের যেকোনো সদস্য নতুন খাবার যোগ করলে এই বিল স্প্লিট হিসাব লাইভ আপডেট হয়ে যাবে।
              </span>
            </div>
          </div>

          {/* Add item directly to Group form */}
          {isJoined() && (
            <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg">
              <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-100 pb-2">
                গ্রুপে নতুন খাবার যোগ করুন
              </h3>
              
              <form onSubmit={handleAddItem} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600">খাবার নির্বাচন করুন:</label>
                  <select
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-orange-500 focus:outline-none bg-white font-semibold"
                    required
                  >
                    <option value="">খাবার সিলেক্ট করুন...</option>
                    {menuItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} (৳{item.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600">পরিমাণ (Quantity):</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-orange-500 focus:outline-none font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addingItem}
                  className="w-full rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white hover:bg-orange-700 shadow-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" /> সেশনে খাবার যোগ করুন
                </button>
              </form>
            </div>
          )}

          {/* Members List */}
          <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg">
            <h3 className="text-sm font-extrabold text-gray-800 border-b border-gray-100 pb-2">
              গ্রুপ সদস্যবৃন্দ ({group.members.length})
            </h3>
            
            <div className="mt-3.5 space-y-2.5">
              {group.members.map((member) => (
                <div key={member.id} className="flex items-center gap-2 text-xs font-bold text-gray-700">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <UserCheck className="h-3.5 w-3.5 text-purple-500" />
                  <span>{member.userName}</span>
                  {member.userId === group.creatorId && (
                    <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-bold ml-auto">
                      ক্রিয়েটর
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
