import "dotenv/config";
console.log("SEED DATABASE_URL:", process.env.DATABASE_URL);
import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear DB
  await prisma.addOn.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.menuItem.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.inventoryItem.deleteMany({});
  await prisma.settings.deleteMany({});

  // Seed Categories
  const starter = await prisma.category.create({
    data: {
      name: "স্টার্টার (Appetizers)",
      slug: "appetizers",
      description: "খাবারের শুরুতেই জিভে জল আনা মুখরোচক কিছু স্টার্টার",
    },
  });

  const mains = await prisma.category.create({
    data: {
      name: "মূল খাবার (Mains)",
      slug: "mains",
      description: "দুপুরের বা রাতের তৃপ্তিদায়ক পেটভরা মূল খাবারসমূহ",
    },
  });

  const drinks = await prisma.category.create({
    data: {
      name: "পানীয় (Drinks)",
      slug: "drinks",
      description: "রিল্যাক্সিং এবং রিফ্রেশিং নানা পদের পানীয়",
    },
  });

  const desserts = await prisma.category.create({
    data: {
      name: "ডেজার্ট (Desserts)",
      slug: "desserts",
      description: "খাবার শেষে মিষ্টিমুখ করতে জিভে লেগে থাকার মতো ডেজার্ট",
    },
  });

  // Seed Menu Items
  // 1. Starters
  const wings = await prisma.menuItem.create({
    data: {
      name: "হট বাফেলো উইংস (Buffalo Wings)",
      description: "মচমচে চিকেন উইংস ডুবানো রয়েছে স্পাইসি বাফেলো সসে।",
      price: 280,
      categoryId: starter.id,
      imageUrl: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500",
      isSpicy: true,
      isVegan: false,
      isGlutenFree: false,
    },
  });

  await prisma.addOn.create({
    data: { name: "এক্সট্রা চিজ ডিপ (Extra Cheese Dip)", price: 40, menuItemId: wings.id },
  });

  // 2. Mains
  const burger = await prisma.menuItem.create({
    data: {
      name: "ক্লাসিক বিফ স্ম্যাশড বার্গার (Classic Beef Burger)",
      description: "রসাল বিফ প্যাটি, গলানো চিজ এবং স্পেশাল বার্গার সস দিয়ে তৈরি প্রিমিয়াম বার্গার।",
      price: 350,
      categoryId: mains.id,
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500",
      isSpicy: false,
      isVegan: false,
      isGlutenFree: false,
    },
  });

  await prisma.addOn.createMany({
    data: [
      { name: "এক্সট্রা বিফ প্যাটি (Extra Beef Patty)", price: 120, menuItemId: burger.id },
      { name: "এক্সট্রা স্লাইস চিজ (Extra Cheese Slice)", price: 30, menuItemId: burger.id },
    ],
  });

  const biryani = await prisma.menuItem.create({
    data: {
      name: "শাহী খাসির কাচ্চি বিরিয়ানি (Shahi Kacchi Biryani)",
      description: "বাসমতি চাল ও নরম তুলতুলে খাসির মাংসের সাথে আলুর মেলবন্ধনে তৈরি ঐতিহ্যবাহী কাচ্চি।",
      price: 450,
      categoryId: mains.id,
      imageUrl: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=500",
      isSpicy: true,
      isVegan: false,
      isGlutenFree: true,
    },
  });

  await prisma.addOn.create({
    data: { name: "এক্সট্রা আলু (Extra Mutton Potato)", price: 20, menuItemId: biryani.id },
  });

  // 3. Drinks
  const mojito = await prisma.menuItem.create({
    data: {
      name: "ভার্জিন মিন্ট মোহিতো (Virgin Mint Mojito)",
      description: "তাজা পুদিনা পাতা, লেবুর রস ও সোডা ওয়াটারের এক রিফ্রেশিং কম্বিনেশন।",
      price: 180,
      categoryId: drinks.id,
      imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500",
      isSpicy: false,
      isVegan: true,
      isGlutenFree: true,
    },
  });

  // 4. Desserts
  const lavaCake = await prisma.menuItem.create({
    data: {
      name: "চকলেট লাভা কেক (Chocolate Lava Cake)",
      description: "ভিতরে গলানো গরম চকলেটে ভরপুর নরম চকলেট স্পঞ্জ কেক।",
      price: 240,
      categoryId: desserts.id,
      imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500",
      isSpicy: false,
      isVegan: false,
      isGlutenFree: false,
    },
  });

  await prisma.addOn.create({
    data: { name: "ভ্যানিলা আইসক্রিম স্কুপ (Vanilla Ice Cream)", price: 50, menuItemId: lavaCake.id },
  });

  // Inventory Seed
  await prisma.inventoryItem.createMany({
    data: [
      { name: "চিকেন উইংস (Chicken Wings)", quantity: 25.0, unit: "kg", minThreshold: 5.0 },
      { name: "বিফ প্যাটি (Beef Patties)", quantity: 40.0, unit: "pcs", minThreshold: 10.0 },
      { name: "বাসমতি চাল (Basmati Rice)", quantity: 50.0, unit: "kg", minThreshold: 10.0 },
      { name: "পুদিনা পাতা (Mint Leaves)", quantity: 5.0, unit: "kg", minThreshold: 1.0 },
      { name: "চকলেট গলানো (Chocolate Lava)", quantity: 15.0, unit: "kg", minThreshold: 3.0 },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
