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
  title: "TaskBD — স্মার্ট টাস্ক গাইড ও প্রুফ সাবমিশন",
  description:
    "সহজ নিয়ম অনুসরণ করে কাজ সম্পন্ন করুন এবং স্ক্রিনশট প্রুফ সাবমিট করুন।",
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
