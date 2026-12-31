import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";

import "./globals.css";
import MainLayout from "@/shared/components/layout/header/main-layout";
import { ToastContainer } from "@/shared/components/toast/toast-container";
import { TooltipProvider } from "@/shared/ui/tooltip";
import Providers from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TechZone — Premium Electronics & Gear",
    template: "%s | TechZone",
  },
  description:
    "Shop phones, laptops, audio, gaming and smart accessories at TechZone. Free shipping over $100, 30-day returns and a 2-year warranty.",
  applicationName: "TechZone",
  keywords: [
    "electronics",
    "tech store",
    "smartphones",
    "laptops",
    "headphones",
    "gaming gear",
  ],
};

export const viewport: Viewport = {
  themeColor: "#111315",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} bg-background`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>
          <TooltipProvider delayDuration={200}>
            <MainLayout>{children}</MainLayout>
          </TooltipProvider>
          <ToastContainer />
        </Providers>
      </body>
    </html>
  );
}
