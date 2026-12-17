// Every tile design in the set. Pixel sizes come from js/tile-sizes.js, which
// tools/build-assets.sh regenerates, so width/height attributes always match.
//
// Captions only name a subject where the artwork is unambiguous. Tiles whose
// subject isn't certain (landmark 2, 6, 8; blue flowers 3 and 4) get a generic
// caption. Rename them here once the artist confirms what they show.

import { SIZES } from "./tile-sizes.js";

const t = (src, name, note = "") => ({ src: `assets/tiles/${src}.webp`, w: SIZES[src][0], h: SIZES[src][1], name, note });

const JAVANESE_NUMBERS = ["siji", "loro", "telu", "papat", "lima", "enem", "pitu", "wolu", "sanga"];

export const SUITS = [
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
    tiles: Array.from({ length: 9 }, (_, i) => t(`bamboo-${i + 1}`, `Angklung ${i + 1}`, i === 0 ? "One angklung, drawn large" : `${i + 1} angklung`)),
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
    tiles: Array.from({ length: 9 }, (_, i) => t(`char-${i + 1}`, `Aksara ${i + 1}`, `${JAVANESE_NUMBERS[i]} · ${i + 1}`)),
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
    tiles: [
      t("dots-1", "Landmark 1", "Monas, Jakarta"),
      t("dots-2", "Landmark 2", "Two bridges"),
      t("dots-3", "Landmark 3", "Komodo Island"),
      t("dots-4", "Landmark 4", "Temple stupas"),
      t("dots-5", "Landmark 5", "Rice terraces"),
      t("dots-6", "Landmark 6", "Six medallions"),
      t("dots-7", "Landmark 7", "Minangkabau rooftops"),
      t("dots-8", "Landmark 8", "Eight medallions"),
      t("dots-9", "Landmark 9", "Garuda"),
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
    tiles: [
      t("dragon-red", "Komodo merah", "Red dragon"),
      t("dragon-white", "Komodo putih", "White dragon"),
      t("dragon-green", "Komodo hijau", "Green dragon"),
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
    tiles: [
      t("wind-e", "Timur", "East wind"),
      t("wind-s", "Selatan", "South wind"),
      t("wind-w", "Barat", "West wind"),
      t("wind-n", "Utara", "North wind"),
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
    tiles: [
      t("flower-red-1", "Melati", "Jasmine · red 1"),
      t("flower-red-2", "Anggrek bulan", "Moon orchid · red 2"),
      t("flower-red-3", "Rafflesia", "Rafflesia · red 3"),
      t("flower-red-4", "Bunga bangkai", "Titan arum · red 4"),
      t("flower-blue-1", "Teratai", "Lotus · blue 1"),
      t("flower-blue-2", "Kembang sepatu", "Hibiscus · blue 2"),
      t("flower-blue-3", "Bunga putih", "White bloom · blue 3"),
      t("flower-blue-4", "Bunga putih", "White bloom · blue 4"),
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
    tiles: [
      t("season-1", "Rambutan", "Summer · 1"),
      t("season-2", "Durian", "Autumn · 2"),
      t("season-3", "Manggis", "Winter · 3"),
      t("season-4", "Mangga", "Spring · 4"),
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
    story:
      "The Joker wears batik and a crown of feathers. It can stand in for any tile in the set.",
    tiles: [t("joker", "Joker", "The wildcard")],
  },
];

export const ALL_TILES = SUITS.flatMap((s) => s.tiles.map((tile) => ({ ...tile, suit: s })));
