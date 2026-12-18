import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, Noto_Sans_Javanese } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { LightboxProvider } from "@/components/Lightbox";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { asset } from "@/lib/asset";
import { SITE } from "@/lib/site";

import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/tiles.css";
import "@/styles/shop.css";
import "@/styles/pages.css";
import "@/styles/play.css";
import "@/styles/games.css";

const display = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-display", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const jv = Noto_Sans_Javanese({ subsets: ["javanese"], weight: "600", variable: "--font-jv", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.brand} — Indonesian mahjong tiles`, template: `%s · ${SITE.brand}` },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.brand,
    title: SITE.brand,
    description: SITE.tagline,
    images: [{ url: asset("/og.jpg"), width: 1200, height: 630, alt: `${SITE.brand}: mahjong tiles in Indonesian motifs` }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#13264a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${jv.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="backdrop" aria-hidden="true" />
        <CartProvider>
          <LightboxProvider>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
            <CartDrawer />
          </LightboxProvider>
        </CartProvider>
      </body>
    </html>
  );
}
