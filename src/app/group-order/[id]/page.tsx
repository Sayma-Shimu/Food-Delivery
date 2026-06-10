import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import GroupOrderClient from "@/components/GroupOrderClient";

interface GroupOrderPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const revalidate = 0; // Disable server component caching

export default async function GroupOrderPage({ params }: GroupOrderPageProps) {
  const { id } = await params;

  // 1. Verify if this GroupOrder exists in the DB
  const groupOrder = await prisma.groupOrder.findUnique({
    where: { id },
  });

  if (!groupOrder) {
    notFound();
  }

  // 2. Query available menu items to pass to the group order basket selector
  const menuItems = await prisma.menuItem.findMany({
    where: { isAvailable: true },
    select: {
      id: true,
      name: true,
      price: true,
      imageUrl: true,
    },
  });

  return (
    <GroupOrderClient
      groupId={id}
      menuItems={menuItems}
    />
  );
}
