import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import FoodDetailPageClient from "@/components/FoodDetailPageClient";

interface FoodDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const revalidate = 0; // Disable caching for dynamic db content

export default async function FoodDetailPage({ params }: FoodDetailPageProps) {
  const { id } = await params;

  // Fetch MenuItem with category and add-ons details
  const item = await prisma.menuItem.findUnique({
    where: { id },
    include: {
      category: true,
      addons: true,
    },
  });

  if (!item) {
    notFound();
  }

  return <FoodDetailPageClient item={item} />;
}
