// Every tile design in the set.
//
// Captions only name a subject where the artwork is unambiguous. Tiles whose
// subject isn't certain (landmark 2, 6, 8; blue flowers 3 and 4; the scenes on
// the winds) get a generic caption. Rename them once the artist confirms.

import { SIZES } from "./tile-sizes";
import { asset } from "@/lib/asset";

export type Tile = {
  slug: string;
  file: string;
  src: string;
  w: number;
  h: number;
  name: string;
  note: string;
  suitId: SuitId;
};

export type SuitId = "angklung" | "aksara" | "landmarks" | "komodo" | "angin" | "bunga" | "buah" | "joker";

export type Suit = {
  id: SuitId;
  han: string;
  classic: string;
  name: string;
  /** columns in the suit browser grid and its tile width in px */
  cols: number;
  tileWidth: number;
  title: string;
  story: string;
  /** longer copy for the tile guide and tile pages */
  long: string;
  tiles: Tile[];
};

/** Javanese number words, 1 to 9 */
export const JAVANESE_NUMBERS = ["siji", "loro", "telu", "papat", "lima", "enem", "pitu", "wolu", "sanga"];
/** angka Jawa, the Javanese script's digits 1 to 9 */
export const JAVA_DIGITS = ["꧑", "꧒", "꧓", "꧔", "꧕", "꧖", "꧗", "꧘", "꧙"];

const t = (file: string, slug: string, name: string, note: string, suitId: SuitId): Tile => {
  const [w, h] = SIZES[file];
  return { slug, file, src: asset(`/assets/tiles/${file}.webp`), w, h, name, note, suitId };
};

const range9 = Array.from({ length: 9 }, (_, i) => i + 1);

export const SUITS: Suit[] = [
  {
    id: "angklung",
    han: "索",
    classic: "Bamboo",
    name: "Angklung",
    cols: 3,
    tileWidth: 128,
    title: "Bamboo, still. Just tuned.",
    story:
      "The bamboo suit becomes the angklung, the bamboo instrument from West Java that rings when you shake it. One large angklung on the one, then counted out in rows up to nine.",
    long:
      "An angklung is a frame of bamboo tubes, each cut to sound one note when the frame is shaken. It comes from West Java, and it's a fitting stand-in for the classic bamboo suit: the material stays the same and only the shape changes. The one shows a single angklung drawn large. From two to nine they're counted out in neat rows, so you can read the number at a glance, just like the sticks they replace.",
    tiles: range9.map((n) =>
      t(`bamboo-${n}`, `angklung-${n}`, `Angklung ${n}`, n === 1 ? "One angklung, drawn large" : `${n} angklung`, "angklung")
    ),
  },
  {
    id: "aksara",
    han: "萬",
    classic: "Characters",
    name: "Aksara Jawa",
    cols: 3,
    tileWidth: 128,
    title: "Count in Javanese.",
    story:
      "The characters suit is written in angka Jawa, the numerals of the Javanese script. By the end of the first game you'll be reading them across the table.",
    long:
      "The classic characters suit counts in Chinese numerals. This set counts in angka Jawa, the numerals of the Javanese script (aksara Jawa). Every tile also carries an ordinary number in its corner, so nobody gets stuck. Within a few hands, most players stop looking at the corner.",
    tiles: range9.map((n) =>
      t(`char-${n}`, `aksara-${n}`, `Aksara ${n}`, `${JAVANESE_NUMBERS[n - 1]} · ${n}`, "aksara")
    ),
  },
  {
    id: "landmarks",
    han: "筒",
    classic: "Circles",
    name: "Landmarks",
    cols: 3,
    tileWidth: 136,
    title: "Circles, stamped with places.",
    story:
      "Every circle is a medallion. Monas stands alone on the one, Komodo Island fills the three, temple stupas take the four, rice terraces the five, Minangkabau rooftops the seven and Garuda the nine.",
    long:
      "The circles (dots) suit keeps its round shapes, but each circle becomes a stamped medallion with a place or symbol inside. The number of medallions still tells you the value, so the suit plays exactly like circles. Monas, the National Monument in Jakarta, gets the one to itself.",
    tiles: [
      t("dots-1", "landmark-1", "Landmark 1", "Monas, Jakarta", "landmarks"),
      t("dots-2", "landmark-2", "Landmark 2", "Two bridges", "landmarks"),
      t("dots-3", "landmark-3", "Landmark 3", "Komodo Island", "landmarks"),
      t("dots-4", "landmark-4", "Landmark 4", "Temple stupas", "landmarks"),
      t("dots-5", "landmark-5", "Landmark 5", "Rice terraces", "landmarks"),
      t("dots-6", "landmark-6", "Landmark 6", "Six medallions", "landmarks"),
      t("dots-7", "landmark-7", "Landmark 7", "Minangkabau rooftops", "landmarks"),
      t("dots-8", "landmark-8", "Landmark 8", "Eight medallions", "landmarks"),
      t("dots-9", "landmark-9", "Landmark 9", "Garuda", "landmarks"),
    ],
  },
  {
    id: "komodo",
    han: "龍",
    classic: "Dragons",
    name: "Komodo",
    cols: 3,
    tileWidth: 168,
    title: "The dragons are real.",
    story:
      "Red, white and green dragons, taken literally. The three dragon tiles are Komodo dragons, the largest lizards alive and found only in Indonesia.",
    long:
      "Classic sets have three dragon tiles: red, green and white. Indonesia has a real dragon, the Komodo, the largest living lizard, found only on a handful of islands in the east of the country. So the dragons here are Komodos in red, white and green, each drawn in the same pose.",
    tiles: [
      t("dragon-red", "komodo-merah", "Komodo merah", "Red dragon", "komodo"),
      t("dragon-white", "komodo-putih", "Komodo putih", "White dragon", "komodo"),
      t("dragon-green", "komodo-hijau", "Komodo hijau", "Green dragon", "komodo"),
    ],
  },
  {
    id: "angin",
    han: "風",
    classic: "Winds",
    name: "Angin",
    cols: 4,
    tileWidth: 150,
    title: "The four winds, in Bahasa.",
    story:
      "East, South, West and North keep their classic characters and add the Indonesian word underneath: Timur, Selatan, Barat, Utara. Each one sits over a city scene.",
    long:
      "The wind tiles keep the characters players already know, so seating and rounds work as usual. Underneath, each wind is spelled in Bahasa Indonesia (Timur, Selatan, Barat, Utara) above a city scene.",
    tiles: [
      t("wind-e", "angin-timur", "Timur", "East wind", "angin"),
      t("wind-s", "angin-selatan", "Selatan", "South wind", "angin"),
      t("wind-w", "angin-barat", "Barat", "West wind", "angin"),
      t("wind-n", "angin-utara", "Utara", "North wind", "angin"),
    ],
  },
  {
    id: "bunga",
    han: "花",
    classic: "Flowers",
    name: "Bunga",
    cols: 4,
    tileWidth: 128,
    title: "Eight flowers, two colours.",
    story:
      "The red set opens with Indonesia's three national flowers, melati, anggrek bulan and rafflesia, then adds the titan arum. The blue set follows with lotus, hibiscus and two white blooms.",
    long:
      "Indonesia has three national flowers: melati (white jasmine), anggrek bulan (the moon orchid) and the rafflesia. The red flower set opens with all three, then adds the titan arum, the giant 'corpse flower' of Sumatra. The blue set follows with lotus, hibiscus and two white blooms.",
    tiles: [
      t("flower-red-1", "bunga-merah-1", "Melati", "Jasmine · red 1", "bunga"),
      t("flower-red-2", "bunga-merah-2", "Anggrek bulan", "Moon orchid · red 2", "bunga"),
      t("flower-red-3", "bunga-merah-3", "Rafflesia", "Rafflesia · red 3", "bunga"),
      t("flower-red-4", "bunga-merah-4", "Bunga bangkai", "Titan arum · red 4", "bunga"),
      t("flower-blue-1", "bunga-biru-1", "Teratai", "Lotus · blue 1", "bunga"),
      t("flower-blue-2", "bunga-biru-2", "Kembang sepatu", "Hibiscus · blue 2", "bunga"),
      t("flower-blue-3", "bunga-biru-3", "Bunga putih", "White bloom · blue 3", "bunga"),
      t("flower-blue-4", "bunga-biru-4", "Bunga putih", "White bloom · blue 4", "bunga"),
    ],
  },
  {
    id: "buah",
    han: "季",
    classic: "Seasons",
    name: "Buah",
    cols: 4,
    tileWidth: 128,
    title: "Two seasons, four fruits.",
    story:
      "Indonesia has a wet season and a dry one, so the season tiles are fruit: rambutan, durian (the king of fruits), manggis (the queen) and mango.",
    long:
      "Four seasons don't mean much on the equator, where the year splits into wet and dry. So the season tiles are four fruits instead: hairy red rambutan, durian (the king of fruits), manggis (the mangosteen, its queen) and mango. Each still carries its season name and number, so scoring works as usual.",
    tiles: [
      t("season-1", "buah-rambutan", "Rambutan", "Summer · 1", "buah"),
      t("season-2", "buah-durian", "Durian", "Autumn · 2", "buah"),
      t("season-3", "buah-manggis", "Manggis", "Winter · 3", "buah"),
      t("season-4", "buah-mangga", "Mangga", "Spring · 4", "buah"),
    ],
  },
  {
    id: "joker",
    han: "百搭",
    classic: "Joker",
    name: "Joker",
    cols: 1,
    tileWidth: 230,
    title: "One wildcard, in batik.",
    story: "The Joker wears batik and a crown of feathers. It can stand in for any tile in the set.",
    long:
      "Plenty of house rules play with jokers. This one wears batik and a tall crown of feathers, and it's the largest, most detailed drawing in the set.",
    tiles: [t("joker", "joker", "Joker", "The wildcard", "joker")],
  },
];

export const ALL_TILES: Tile[] = SUITS.flatMap((s) => s.tiles);
export const SUIT_BY_ID = Object.fromEntries(SUITS.map((s) => [s.id, s])) as Record<SuitId, Suit>;
export const tileBySlug = (slug: string) => ALL_TILES.find((x) => x.slug === slug);
export const tileByFile = (file: string) => ALL_TILES.find((x) => x.file === file)!;

/** Standard four-copy layout, used for "what's in the set". Confirm with the maker. */
export const SET_CONTENTS = [
  { suit: "angklung" as SuitId, label: "Angklung 1–9", copies: 4, count: 36 },
  { suit: "aksara" as SuitId, label: "Aksara Jawa 1–9", copies: 4, count: 36 },
  { suit: "landmarks" as SuitId, label: "Landmarks 1–9", copies: 4, count: 36 },
  { suit: "angin" as SuitId, label: "Winds: Timur, Selatan, Barat, Utara", copies: 4, count: 16 },
  { suit: "komodo" as SuitId, label: "Komodo dragons: merah, putih, hijau", copies: 4, count: 12 },
  { suit: "bunga" as SuitId, label: "Flowers: red 1–4, blue 1–4", copies: 1, count: 8 },
  { suit: "buah" as SuitId, label: "Fruits (seasons) 1–4", copies: 1, count: 4 },
];
export const SET_TOTAL = SET_CONTENTS.reduce((n, r) => n + r.count, 0);
