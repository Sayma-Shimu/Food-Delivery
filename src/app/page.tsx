import React from "react";
import { prisma } from "@/lib/prisma";
import LandingPageClient from "@/components/LandingPageClient";

export const revalidate = 0; // Disable server component caching so we get live db values on reload

export default async function LandingPage() {
  // Query featured items and all items from database via Prisma Client
  const allItems = await prisma.menuItem.findMany({
    where: { isAvailable: true },
    orderBy: { createdAt: "desc" },
  });

  const featuredItems = allItems.slice(0, 4);

  return (
    <LandingPageClient
      featuredItems={featuredItems}
      allItems={allItems}
    />
  );
}
