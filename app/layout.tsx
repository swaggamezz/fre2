import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope } from "next/font/google";

import Providers from "@/components/providers";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap"
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "atelierfernfashion | Fern Fashion",
    template: "%s | atelierfernfashion"
  },
  description:
    "Custom creations, repair, and upcycles made with love. Maatwerk en upcycling door Fern Fashion uit Breda.",
  openGraph: {
    title: "atelierfernfashion | Fern Fashion",
    description:
      "Custom creations, repair, and upcycles made with love. Maatwerk en upcycling door Fern Fashion uit Breda.",
    url: siteUrl,
    siteName: "atelierfernfashion",
    locale: "nl_NL",
    type: "website"
  },
  icons: {
    icon: "/favicon.ico"
  }
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <html lang="nl" className={`${manrope.variable} ${fraunces.variable}`}>
      <body className="min-h-screen bg-sand font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
