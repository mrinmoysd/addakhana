import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Addakhana — Street Food Truck | Kalna, West Bengal",
  description:
    "Where food meets adda. Your neighbourhood street food stop in Kalna. Scan our QR code to claim your exclusive discount!",
  keywords: ["street food", "Kalna", "West Bengal", "food truck", "Bengali food"],
  openGraph: {
    title: "Addakhana — Street Food Truck",
    description: "Where food meets adda. Scan to claim your discount!",
    siteName: "Addakhana",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream text-charcoal">
        {children}
      </body>
    </html>
  );
}
