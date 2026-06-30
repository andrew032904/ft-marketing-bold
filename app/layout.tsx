import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "F&T Marketing — Websites, Ads & AI for Fayetteville, AR Businesses",
  description:
    "Northwest Arkansas' bold growth agency. Custom websites, Google & Meta ads, and AI automation that turn local browsers into loyal buyers. Get a free quote in 24 hours.",
  keywords: [
    "web design Fayetteville AR",
    "marketing agency Northwest Arkansas",
    "local SEO",
    "Google Ads",
    "Meta Ads",
    "AI automation",
  ],
  openGraph: {
    title: "F&T Marketing — Built for local. Built to win.",
    description:
      "Custom websites, targeted ads, and AI tools for Northwest Arkansas businesses.",
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
