/**
 * Store settings. Everything a shop owner needs to change before launch lives
 * here: the brand, how orders reach you, and prices.
 *
 * Anything left `null` is shown honestly on the site ("Price on request",
 * contact option hidden) rather than filled with made-up values.
 */
export const SITE = {
  /** Working name. Replace before launch. */
  brand: "Nusantara Mahjong",
  shortBrand: "Nusantara",
  tagline: "Mahjong, drawn from the archipelago.",
  description:
    "A mahjong set redrawn in Indonesian motifs: angklung for bamboo, Javanese numerals for characters, Komodo dragons, national flowers and tropical fruit. Custom tiles on request.",

  /** Public URL (including any sub-path), used for the sitemap and social cards. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://0emp0.github.io/nusantara-mahjong",

  /** Where order requests go. Fill at least one. */
  contact: {
    email: "hello@example.com" as string | null,
    /** International format, digits only, e.g. "6281234567890". */
    whatsapp: null as string | null,
    instagram: null as string | null,
  },

  /** ISO currency code and locale for price formatting. */
  currency: "IDR",
  locale: "id-ID",
} as const;

/**
 * Prices in whole currency units (e.g. 1890000 for Rp 1.890.000).
 * `null` shows "Price on request" and the cart works as a quote request.
 */
export const PRICES: Record<string, number | null> = {
  "nusantara-set": null,
  "custom-set": null,
  /** per extra custom tile, on top of the base */
  "custom-tile": null,
  /** per spare tile */
  "spare-tile": null,
};

/**
 * Optional: also POST every order request and contact message as JSON to this
 * URL (an n8n / Make / Zapier / GHL webhook), so it lands in your CRM even if
 * the customer never presses send in WhatsApp or email. The site is static, so
 * the browser sends it directly; it's posted as text/plain to avoid a CORS
 * preflight. Set NEXT_PUBLIC_ORDER_WEBHOOK_URL at build time.
 */
export const ORDER_WEBHOOK = process.env.NEXT_PUBLIC_ORDER_WEBHOOK_URL || null;
