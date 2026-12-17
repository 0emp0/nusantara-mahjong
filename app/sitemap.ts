import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { PRODUCTS } from "@/lib/products";
import { SITE } from "@/lib/site";
import { ALL_TILES } from "@/lib/tiles";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/shop", "/tiles", "/custom", "/story", "/faq", "/shipping-returns", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}/`, priority: p === "" ? 1 : 0.7 })),
    ...PRODUCTS.map((p) => ({ url: `${SITE.url}/shop/${p.slug}/`, priority: 0.9 })),
    ...ALL_TILES.map((t) => ({ url: `${SITE.url}/tiles/${t.slug}/`, priority: 0.4 })),
  ];
}
