import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TaskBD — স্মার্ট মাইক্রো টাস্ক ও আর্নিং প্ল্যাটফর্ম",
  description:
    "সহজ মাইক্রো টাস্ক সম্পন্ন করে আয় করুন অথবা আপনার ব্যবসার জন্য রিয়াল ইউজার দিয়ে কাজ করিয়ে নিন।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${jakarta.variable}`}>
      <body className="antialiased selection:bg-violet-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
