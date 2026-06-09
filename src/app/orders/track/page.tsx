import React, { Suspense } from "react";
import OrderTrackingClient from "@/components/OrderTrackingClient";
import { RefreshCw } from "lucide-react";

export const revalidate = 0; // Prevent server component caching

export default function OrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex flex-col items-center justify-center py-20">
          <RefreshCw className="h-10 w-10 text-orange-600 animate-spin" />
          <span className="text-xs font-bold text-gray-500 mt-3">অর্ডার বিবরণী লোড হচ্ছে...</span>
        </div>
      }
    >
      <OrderTrackingClient />
    </Suspense>
  );
}
