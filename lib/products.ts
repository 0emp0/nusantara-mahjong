import { PRICES } from "./site";
import { SET_TOTAL } from "./tiles";

export type SceneId = "fan" | "wall" | "komodo" | "back" | "flowers" | "winds" | "fruit" | "custom" | "name" | "spares" | "aksara";

export type Product = {
  slug: string;
  kind: "set" | "custom" | "spares";
  name: string;
  short: string;
  tagline: string;
  price: number | null;
  /** shown after the price, e.g. "per tile" */
  priceUnit?: string;
  /** "from" pricing for configurable products */
  priceFrom?: boolean;
  scenes: SceneId[];
  highlights: string[];
  details: { title: string; body: string }[];
  faq: { q: string; a: string }[];
};

const ORDERING = {
  title: "Ordering and payment",
  body:
    "Checkout sends us an order request with everything you've chosen. We reply to confirm the final price, shipping cost and timing, and how to pay. Nothing is charged until you've agreed.",
};

export const PRODUCTS: Product[] = [
  {
    slug: "nusantara-set",
    kind: "set",
    name: "The Nusantara Set",
    short: "Nusantara Set",
    tagline: "The complete set. Every tile redrawn in Indonesian motifs.",
    price: PRICES["nusantara-set"],
    scenes: ["fan", "wall", "komodo", "flowers", "back", "winds"],
    highlights: [
      "47 original tile designs",
      "Angklung, aksara Jawa and landmark suits",
      "Komodo dragons, Bahasa winds, national flowers and fruit",
      "Indigo paisley tile backs",
    ],
    details: [
      {
        title: "The design",
        body:
          "Every classic suit has an Indonesian counterpart. Angklung replace bamboo, Javanese numerals replace characters and landmark medallions replace circles. The dragons are Komodos, the winds are spelled in Bahasa, the flowers include Indonesia's three national flowers, and the seasons are tropical fruit. Each suit maps one-to-one to its classic version, so any rules you already play still work.",
      },
      {
        title: "Faces and backs",
        body:
          "The faces are cream with a thin gold frame, drawn in vermilion, indigo, jade and angklung brown. Every tile shares the same indigo paisley back.",
      },
      ORDERING,
    ],
    faq: [
      {
        q: "Can I play my usual rules with it?",
        a: "Yes. Every suit maps one-to-one to a classic suit, and every suited tile also shows an ordinary number in its corner.",
      },
      {
        q: `How many tiles are in the set?`,
        a: `With four copies of each suited tile, wind and dragon, and one of each flower and fruit, that's ${SET_TOTAL} tiles, plus Jokers. We'll confirm the exact count, including Jokers, when we reply to your order.`,
      },
      {
        q: "Can I add my own tiles?",
        a: "Yes. The Custom Set is this set plus tiles with your names, logo or artwork.",
      },
    ],
  },
  {
    slug: "custom-set",
    kind: "custom",
    name: "The Custom Set",
    short: "Custom Set",
    tagline: "The full set, plus tiles with your names, logo or artwork.",
    price: PRICES["custom-set"],
    priceFrom: true,
    scenes: ["custom", "name", "fan", "back"],
    highlights: [
      "Everything in the Nusantara Set",
      "Your names, a logo or your own artwork on extra tiles",
      "Same cream face, gold frame and paisley back",
      "A proof of every custom tile before anything is made",
    ],
    details: [
      {
        title: "What you can put on a tile",
        body:
          "A family name for a wedding or Imlek gift, a company mark for the office set, or a drawing of the family dog among the flowers. Name tiles are set in the same type and inks as the rest of the set. Artwork is drawn into the same frame.",
      },
      {
        title: "How it works",
        body:
          "Choose what goes on your tiles and send the request. We reply with questions if we have any, then send a proof of every custom tile. Production starts only after you approve it.",
      },
      ORDERING,
    ],
    faq: [
      {
        q: "Can I order custom tiles for a set I already have?",
        a: "Yes. Choose “Custom tiles only” in the options.",
      },
      {
        q: "How do I send my artwork?",
        a: "Describe it in the request. When we reply, send the files by email or WhatsApp. A phone photo of a sketch is fine to start with.",
      },
      {
        q: "Will I see the tiles before they're made?",
        a: "Yes. You get a proof of every custom tile and nothing is made until you approve it.",
      },
    ],
  },
  {
    slug: "spare-tiles",
    kind: "spares",
    name: "Spare Tiles",
    short: "Spare Tiles",
    tagline: "Lost one under the sofa? Replace any tile in the set.",
    price: PRICES["spare-tile"],
    priceUnit: "per tile",
    scenes: ["spares", "aksara", "fruit"],
    highlights: [
      "Any of the 47 designs",
      "Matched to the set's face and back",
      "Order one tile or a handful",
    ],
    details: [
      {
        title: "Matching",
        body: "Spare tiles use the same artwork, face and paisley back as the full set, so they disappear back into the wall.",
      },
      ORDERING,
    ],
    faq: [
      {
        q: "Can I order extra Jokers?",
        a: "Yes. Choose the Joker in the tile picker and set how many you need.",
      },
    ],
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
