import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "রসনা বিলাস AI - Modern Restaurant Platform",
  description: "AI-Powered Restaurant Ordering, Kitchen & Admin Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-gray-900 font-sans">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <footer className="w-full border-t border-gray-200 bg-white py-6 text-center text-xs text-gray-500">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <p>© {new Date().getFullYear()} রসনা বিলাস AI. সর্বস্বত্ব সংরক্ষিত।</p>
              <p className="mt-1 text-gray-400">Next.js App Router • Prisma ORM • Firebase Realtime Architecture</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
