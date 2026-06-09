"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Plus, Minus, ShoppingCart, Sparkles, Flame, Leaf, Award, 
  Search, ShieldAlert, ShoppingBag, Eye, Trash2, CheckCircle 
} from "lucide-react";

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
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  menuItems: MenuItem[];
}

interface MenuPageClientProps {
  categories: Category[];
  allItems: MenuItem[];
}

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  customizations: {
    addons: AddOn[];
  };
}

export default function MenuPageClient({ categories, allItems }: MenuPageClientProps) {
  const router = useRouter();
  const { user } = useAuth();

  // Selected Category State
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("all");

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSpicy, setFilterSpicy] = useState(false);
  const [filterVegan, setFilterVegan] = useState(false);
  const [filterGlutenFree, setFilterGlutenFree] = useState(false);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Customization Modal State
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<AddOn[]>([]);
  const [customizingQuantity, setCustomizingQuantity] = useState(1);

  // Checkout State
  const [checkingOut, setCheckingOut] = useState(false);

  // Load cart from LocalStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("rasana_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {
        console.error("Cart loading failed:", err);
      }
    }
  }, []);

  // Sync cart to LocalStorage
  const saveCartToStorage = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem("rasana_cart", JSON.stringify(updatedCart));
  };

  // Add Item Logic
  const handleAddToCartClick = (item: MenuItem) => {
    if (item.addons.length > 0) {
      // Open customization modal
      setCustomizingItem(item);
      setSelectedAddons([]);
      setCustomizingQuantity(1);
    } else {
      // Add direct
      addToCartDirect(item, [], 1);
    }
  };

  const addToCartDirect = (item: MenuItem, addons: AddOn[], quantity: number) => {
    const addonPrice = addons.reduce((sum, add) => sum + add.price, 0);
    const itemPrice = item.price + addonPrice;

    // Check if duplicate item with same customizations exists
    const existingIndex = cart.findIndex(
      (cartItem) =>
        cartItem.menuItemId === item.id &&
        JSON.stringify(cartItem.customizations.addons.map(a => a.id).sort()) ===
          JSON.stringify(addons.map(a => a.id).sort())
    );

    let updatedCart = [...cart];
    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += quantity;
    } else {
      updatedCart.push({
        menuItemId: item.id,
        name: item.name,
        price: itemPrice,
        quantity,
        customizations: { addons },
      });
    }

    saveCartToStorage(updatedCart);
  };

  const finalizeCustomization = () => {
    if (customizingItem) {
      addToCartDirect(customizingItem, selectedAddons, customizingQuantity);
      setCustomizingItem(null);
    }
  };

  const toggleAddonSelection = (addon: AddOn) => {
    if (selectedAddons.find((a) => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter((a) => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  // Update Cart Quantity
  const updateQuantity = (index: number, change: number) => {
    let updatedCart = [...cart];
    updatedCart[index].quantity += change;
    if (updatedCart[index].quantity <= 0) {
      updatedCart.splice(index, 1);
    }
    saveCartToStorage(updatedCart);
  };

  // Clear Cart
  const clearCart = () => {
    saveCartToStorage([]);
  };

  // Cart total amount
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Filtered Menu Items logic
  const getFilteredItems = () => {
    let items = [...allItems];

    // Filter by Category
    if (selectedCategorySlug !== "all") {
      const cat = categories.find((c) => c.slug === selectedCategorySlug);
      if (cat) {
        items = items.filter((item) => item.categoryId === cat.id);
      }
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query))
      );
    }

    // Filter by Tags
    if (filterSpicy) items = items.filter((item) => item.isSpicy);
    if (filterVegan) items = items.filter((item) => item.isVegan);
    if (filterGlutenFree) items = items.filter((item) => item.isGlutenFree);

    return items;
  };

  const filteredItems = getFilteredItems();

  // Place Order API Checkout Call
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckingOut(true);

    const orderData = {
      userId: user?.uid || `mock-uid-guest-${Date.now()}`,
      totalAmount: cartTotal,
      items: cart.map((item) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price,
        customizations: item.customizations,
      })),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const createdOrder = await res.json();
        clearCart();
        
        // Save order tracking id in localStorage for guest access
        const orderHistory = JSON.parse(localStorage.getItem("order_history") || "[]");
        orderHistory.push(createdOrder.id);
        localStorage.setItem("order_history", JSON.stringify(orderHistory));

        router.push(`/orders/track?id=${createdOrder.id}`);
      } else {
        alert("অর্ডার সম্পন্ন করা সম্ভব হয়নি।");
      }
    } catch (err) {
      console.error(err);
      alert("নেটওয়ার্ক সমস্যার কারণে অর্ডার স্থাপন ব্যর্থ হয়েছে।");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Menu Listings (LHS) */}
        <div className="lg:col-span-8 flex flex-col">
          {/* Header & Sticky Category Nav */}
          <div className="flex flex-col gap-4 border-b border-gray-100 pb-5">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900">রসনা বিলাস মেনু (Food Menu)</h2>
              <p className="text-sm text-gray-500 mt-1">সবচেয়ে সেরা উপকরণ দিয়ে তৈরি সুস্বাদু খাবার সমাহার।</p>
            </div>

            {/* AI Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 rounded-xl bg-white border border-gray-200 p-1 flex items-center shadow-sm">
                <Search className="ml-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="মেনু থেকে খুঁজুন... (যেমন: উইংস, বার্গার)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border-0 px-3 py-1.5 text-xs text-gray-800 focus:outline-none"
                />
              </div>

              {/* Tags Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                <button
                  onClick={() => setFilterSpicy(!filterSpicy)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    filterSpicy
                      ? "bg-red-100 text-red-700 border border-red-200"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Flame className="h-3 w-3" /> ঝাল
                </button>
                <button
                  onClick={() => setFilterVegan(!filterVegan)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    filterVegan
                      ? "bg-green-100 text-green-700 border border-green-200"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Leaf className="h-3 w-3" /> ভেগান
                </button>
                <button
                  onClick={() => setFilterGlutenFree(!filterGlutenFree)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    filterGlutenFree
                      ? "bg-blue-100 text-blue-700 border border-blue-200"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Award className="h-3 w-3" /> গ্লুটেন-মুক্ত
                </button>
              </div>
            </div>

            {/* Category Nav Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto py-1.5 border-t border-gray-50 mt-1">
              <button
                onClick={() => setSelectedCategorySlug("all")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategorySlug === "all"
                    ? "bg-orange-600 text-white shadow-md shadow-orange-100"
                    : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                সব খাবার (All)
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategorySlug(cat.slug)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategorySlug === cat.slug
                      ? "bg-orange-600 text-white shadow-md shadow-orange-100"
                      : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items Grid */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  id={`item-${item.id}`}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    {item.imageUrl && (
                      <div className="relative h-40 w-full overflow-hidden rounded-xl bg-gray-50">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        {/* Tags on Image */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1">
                          {item.isSpicy && (
                            <span className="bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                              <Flame className="h-2.5 w-2.5" /> ঝাল
                            </span>
                          )}
                          {item.isVegan && (
                            <span className="bg-green-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                              <Leaf className="h-2.5 w-2.5" /> ভেগান
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    <h3 className="mt-3 font-bold text-gray-800 text-base">{item.name}</h3>
                    <p className="mt-1 text-xs text-gray-500 line-clamp-2 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3">
                    <span className="text-base font-extrabold text-orange-600 font-mono">৳{item.price}</span>
                    <button
                      onClick={() => handleAddToCartClick(item)}
                      className="flex items-center gap-1 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 px-3.5 py-1.5 text-xs font-bold transition-all"
                    >
                      <Plus className="h-3.5 w-3.5" /> যোগ করুন
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 py-20 text-center text-sm text-gray-400">
                কোনো খাবার খুঁজে পাওয়া যায়নি।
              </div>
            )}
          </div>
        </div>

        {/* Sticky Cart Panel (RHS) */}
        <div className="lg:col-span-4 lg:self-start lg:sticky lg:top-20">
          <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-lg flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 text-gray-800 font-bold">
                <ShoppingCart className="h-5 w-5 text-orange-600" />
                <span>আমার অর্ডার ঝুড়ি (Cart)</span>
              </div>
              <span className="text-xs bg-orange-100 text-orange-700 font-bold px-2 py-0.5 rounded-full">
                {cart.reduce((sum, i) => sum + i.quantity, 0)} টি
              </span>
            </div>

            {/* Cart Items List */}
            <div className="mt-4 max-h-[350px] overflow-y-auto divide-y divide-gray-55 space-y-3">
              {cart.length > 0 ? (
                cart.map((item, index) => (
                  <div key={index} className="flex justify-between py-3 gap-3">
                    <div className="flex-1">
                      <span className="text-xs font-bold text-gray-800 block line-clamp-1">{item.name}</span>
                      
                      {/* Customizable Add-ons names list */}
                      {item.customizations.addons.length > 0 && (
                        <span className="text-[10px] text-gray-400 italic block mt-0.5">
                          + {item.customizations.addons.map((a) => a.name).join(", ")}
                        </span>
                      )}

                      <span className="text-xs font-extrabold text-orange-600 mt-1 block font-mono">
                        ৳{item.price}
                      </span>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 border border-gray-100 rounded-xl p-1 bg-gray-50 h-8 self-center">
                      <button
                        onClick={() => updateQuantity(index, -1)}
                        className="rounded-lg p-1 hover:bg-gray-200 text-gray-500 transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-extrabold text-gray-700 px-1 font-mono">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(index, 1)}
                        className="rounded-lg p-1 hover:bg-gray-200 text-gray-500 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-gray-400 flex flex-col items-center gap-2">
                  <ShoppingBag className="h-8 w-8 text-gray-300" />
                  <span>আপনার ঝুড়ি বর্তমানে খালি রয়েছে।</span>
                </div>
              )}
            </div>

            {/* Checkout Pricing */}
            {cart.length > 0 && (
              <div className="mt-4 border-t border-gray-100 pt-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>সাব-টোটাল (Subtotal):</span>
                  <span className="font-semibold text-gray-700 font-mono">৳{cartTotal}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>সার্ভিস চার্জ (VAT/Service):</span>
                  <span className="font-semibold text-gray-700 font-mono">৳০</span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-sm font-extrabold text-gray-800">
                  <span>সর্বমোট বিল (Total):</span>
                  <span className="text-orange-600 font-mono">৳{cartTotal}</span>
                </div>

                {/* Checkout Trigger */}
                <button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="mt-3 w-full rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 py-3 text-sm font-bold text-white shadow-lg shadow-orange-100 hover:opacity-95 transition-all flex items-center justify-center gap-1.5"
                >
                  {checkingOut ? (
                    <span>অর্ডার প্লেস হচ্ছে...</span>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" /> অর্ডার প্লেস করুন (Place Order)
                    </>
                  )}
                </button>
                
                <button
                  onClick={clearCart}
                  className="w-full text-center text-[10px] text-gray-400 hover:text-red-500 mt-2 font-semibold transition-colors"
                >
                  ঝুড়ি খালি করুন
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add-ons Customization Popup Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-orange-500" />
                <h3 className="font-bold text-gray-900 text-sm">খাবার কাস্টমাইজ করুন</h3>
              </div>
              <button
                onClick={() => setCustomizingItem(null)}
                className="text-gray-400 hover:bg-gray-50 p-1.5 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-4">
              <span className="text-base font-extrabold text-gray-800">{customizingItem.name}</span>
              <p className="text-xs text-gray-500 mt-0.5">{customizingItem.description}</p>
              
              {/* Addons selection checklist */}
              <div className="mt-4">
                <span className="text-xs font-bold text-gray-600 block uppercase">পছন্দসই টপিং/অ্যাড-অন যোগ করুন:</span>
                <div className="mt-2 divide-y divide-gray-50 border border-gray-100 rounded-xl overflow-hidden bg-slate-50/50">
                  {customizingItem.addons.map((addon) => {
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
                            onChange={() => toggleAddonSelection(addon)}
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

              {/* Quantity inside modal */}
              <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="text-xs font-bold text-gray-600 uppercase">পরিমাণ (Quantity):</span>
                <div className="flex items-center gap-2 border border-gray-100 rounded-xl p-1 bg-gray-50 h-9">
                  <button
                    onClick={() => setCustomizingQuantity(Math.max(1, customizingQuantity - 1))}
                    className="rounded-lg p-1.5 hover:bg-gray-200 text-gray-500"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-xs font-extrabold text-gray-700 px-2 font-mono">{customizingQuantity}</span>
                  <button
                    onClick={() => setCustomizingQuantity(customizingQuantity + 1)}
                    className="rounded-lg p-1.5 hover:bg-gray-200 text-gray-500"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={finalizeCustomization}
              className="mt-6 w-full rounded-2xl bg-orange-600 py-3 text-sm font-bold text-white shadow-lg shadow-orange-100 hover:bg-orange-700 transition-colors"
            >
              ঝুড়িতে যোগ করুন - ৳{(customizingItem.price + selectedAddons.reduce((s, a) => s + a.price, 0)) * customizingQuantity}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
