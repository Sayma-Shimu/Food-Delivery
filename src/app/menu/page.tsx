import React from "react";
import { prisma } from "@/lib/prisma";
import MenuPageClient from "@/components/MenuPageClient";

export const revalidate = 0; // Disable server component caching so we get live db values on reload

export default async function MenuPage() {
  // Query all categories, including their related items and add-ons
  const categories = await prisma.category.findMany({
    include: {
      menuItems: {
        where: { isAvailable: true },
        include: {
          addons: true,
        },
      },
    },
  });

  // Query all active menu items
  const allItems = await prisma.menuItem.findMany({
    where: { isAvailable: true },
    include: {
      addons: true,
    },
  });

  return (
    <MenuPageClient
      categories={categories}
      allItems={allItems}
    />
  );
}
