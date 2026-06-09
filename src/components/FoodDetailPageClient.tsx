"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, Sparkles, Plus, Minus, ShoppingCart, Flame, Leaf, Award, CheckCircle } from "lucide-react";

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
  isGlutenFree: boolean;
  addons: AddOn[];
  category: {
    name: string;
  };
}

interface FoodDetailPageClientProps {
  item: MenuItem;
}

export default function FoodDetailPageClient({ item }: FoodDetailPageClientProps) {
  const router = useRouter();
  const [selectedAddons, setSelectedAddons] = useState<AddOn[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);

  // Generate a mock AI review/story for the wow factor
  const aiStory = `আমাদের অভিজ্ঞ শেফদের তত্ত্বাবধানে তৈরি এই "${item.name}" খাবারটি একটি অনন্য স্বাদ সংমিশ্রণ। এটি তৈরি করতে ব্যবহার করা হয়েছে সম্পূর্ণ প্রিমিয়াম ও ফ্রেশ উপকরণ, যা প্রতিটি কামড়ে নিশ্চিত করবে খাঁটি তৃপ্তি।`;

  const toggleAddon = (addon: AddOn) => {
    if (selectedAddons.find((a) => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter((a) => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const handleAddToCart = () => {
    const savedCart = localStorage.getItem("rasana_cart");
    let cart = [];
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
      } catch (err) {
        console.error(err);
      }
    }

    const addonPrice = selectedAddons.reduce((sum, add) => sum + add.price, 0);
    const itemPrice = item.price + addonPrice;

    // Check if exists
    const existingIndex = cart.findIndex(
      (cartItem: any) =>
        cartItem.menuItemId === item.id &&
        JSON.stringify(cartItem.customizations.addons.map((a: any) => a.id).sort()) ===
          JSON.stringify(selectedAddons.map(a => a.id).sort())
    );

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        menuItemId: item.id,
        name: item.name,
        price: itemPrice,
        quantity,
        customizations: { addons: selectedAddons },
      });
    }

    localStorage.setItem("rasana_cart", JSON.stringify(cart));
    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
      router.push("/menu");
    }, 1500);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link
        href="/menu"
        className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-orange-600 transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> মেনু তালিকায় ফিরে যান
      </Link>

      <div className="grid gap-8 md:grid-cols-2 bg-white rounded-3xl p-6 border border-orange-50 shadow-md">
        {/* Left Col - Image & Tags */}
        <div>
          {item.imageUrl && (
            <div className="relative h-64 md:h-80 w-full overflow-hidden rounded-2xl bg-gray-50 shadow-inner">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                {item.isSpicy && (
                  <span className="bg-red-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-0.5 shadow">
                    <Flame className="h-3 w-3" /> ঝাল
                  </span>
                )}
                {item.isVegan && (
                  <span className="bg-green-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-0.5 shadow">
                    <Leaf className="h-3 w-3" /> ভেগান
                  </span>
                )}
                {item.isGlutenFree && (
                  <span className="bg-blue-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-0.5 shadow">
                    <Award className="h-3 w-3" /> গ্লুটেন-মুক্ত
                  </span>
                )}
              </div>
            </div>
          )}
          
          <div className="mt-4 p-4 rounded-2xl bg-orange-50/50 border border-orange-100/50">
            <span className="text-xs font-extrabold text-orange-800 flex items-center gap-1 uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-orange-500 animate-spin" />
              AI রন্ধন শৈলী ও গল্প (AI Story):
            </span>
            <p className="mt-2 text-xs text-orange-950/80 leading-relaxed font-medium italic">
              "{aiStory}"
            </p>
          </div>
        </div>

        {/* Right Col - Details & Actions */}
        <div className="flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full uppercase">
                {item.category.name}
              </span>
              <h1 className="text-2xl font-extrabold text-gray-900 mt-2">{item.name}</h1>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
            
            <div className="border-t border-b border-gray-100 py-3 flex items-center justify-between text-sm">
              <span className="font-semibold text-gray-500">মূল্য (Base Price):</span>
              <span className="text-xl font-extrabold text-orange-600 font-mono">৳{item.price}</span>
            </div>

            {/* Customizations */}
            {item.addons.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-600 uppercase block">পছন্দসই অ্যাড-অন যোগ করুন:</span>
                <div className="divide-y divide-gray-50 border border-gray-100 rounded-xl overflow-hidden bg-slate-50/50">
                  {item.addons.map((addon) => {
                    const isSelected = !!selectedAddons.find((a) => a.id === addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-orange-50/30 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleAddon(addon)}
                            className="rounded text-orange-600 focus:ring-orange-500 h-4 w-4 border-gray-200"
                          />
                          <span className="text-xs font-semibold text-gray-700">{addon.name}</span>
                        </div>
                        <span className="text-xs font-extrabold text-orange-600 font-mono">+ ৳{addon.price}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-gray-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-600 uppercase">অর্ডার পরিমাণ:</span>
              
              <div className="flex items-center gap-2 border border-gray-100 rounded-xl p-1 bg-gray-50 h-9">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="rounded-lg p-1.5 hover:bg-gray-200 text-gray-500"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="text-xs font-extrabold text-gray-700 px-2 font-mono">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="rounded-lg p-1.5 hover:bg-gray-200 text-gray-500"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={addedMessage}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-100 hover:opacity-95 transition-all"
            >
              {addedMessage ? (
                <>
                  <CheckCircle className="h-4 w-4 text-white" /> ঝুড়িতে যোগ হয়েছে...
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" /> ঝুড়িতে যোগ করুন - ৳{(item.price + selectedAddons.reduce((s, a) => s + a.price, 0)) * quantity}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
