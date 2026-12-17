import type { Metadata } from "next";
import Link from "next/link";
import { FlipTile } from "@/components/FlipTile";
import { Scene } from "@/components/Scene";
import { PageHero, Paper, SectionHead } from "@/components/ui";
import type { SceneId } from "@/lib/products";
import { tileByFile } from "@/lib/tiles";

export const metadata: Metadata = {
  title: "The story",
  description: "Why the Nusantara mahjong set keeps the game and changes the pictures: angklung, aksara Jawa, landmarks, Komodo dragons, national flowers and tropical fruit.",
};

const CHAPTERS: { scene: SceneId; eyebrow: string; title: string; body: string[]; link: string }[] = [
  {
    scene: "wall",
    eyebrow: "The suits",
    title: "Same game, new pictures.",
    body: [
      "Mahjong has a long history in Indonesia, especially at Imlek and family gatherings. The tiles on those tables usually carry the classic Chinese designs.",
      "This set keeps every rule and changes the pictures. The bamboo suit becomes angklung, the bamboo instrument from West Java. The characters suit counts in angka Jawa, the numerals of the Javanese script. The circles become medallions stamped with places, from Monas to the rice terraces.",
    ],
    link: "/tiles",
  },
  {
    scene: "komodo",
    eyebrow: "The dragons",
    title: "A country with real dragons.",
    body: [
      "Classic sets have red, green and white dragons. Indonesia has the real thing: the Komodo, the largest lizard alive, found only on a handful of islands in the east of the country.",
      "So the three dragon tiles are Komodos, one in each colour.",
    ],
    link: "/tiles#komodo",
  },
  {
    scene: "flowers",
    eyebrow: "The flowers",
    title: "National flowers, and a few giants.",
    body: [
      "The red flowers open with Indonesia's three national flowers: melati, anggrek bulan and the rafflesia. The fourth is the titan arum, the towering corpse flower of Sumatra. The blue set adds lotus, hibiscus and two white blooms.",
    ],
    link: "/tiles#bunga",
  },
  {
    scene: "fruit",
    eyebrow: "The seasons",
    title: "Two seasons, four fruits.",
    body: [
      "On the equator the year splits into wet and dry, not four seasons. So the season tiles are fruit: rambutan, durian, manggis and mango, each still labelled with its season so scoring works as usual.",
    ],
    link: "/tiles#buah",
  },
];

export default function StoryPage() {
  const joker = tileByFile("joker");
  return (
    <>
      <PageHero
        eyebrow="The story"
        title={
          <>
            Keep the game. <em>Change the pictures.</em>
          </>
        }
        sub="Every classic suit, redrawn in something from the archipelago: an instrument, a script, a landmark, an animal, a flower, a fruit."
      />

      {CHAPTERS.map((c, i) => (
        <section key={c.title} className={`chapter ${i % 2 ? "chapter-flip" : ""}`}>
          <div className="chapter-scene reveal">
            <Scene id={c.scene} eager={i === 0} />
          </div>
          <div className="chapter-copy dark-card reveal">
            <p className="eyebrow eyebrow-light">{c.eyebrow}</p>
            <h2>{c.title}</h2>
            {c.body.map((b) => (
              <p key={b.slice(0, 20)} className="split-text">
                {b}
              </p>
            ))}
            <Link className="btn btn-ghost-light" href={c.link}>
              See the tiles <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      ))}

      <Paper>
        <div className="story-close">
          <div className="reveal">
            <FlipTile src={joker.src} w={joker.w} h={joker.h} alt="Joker tile, face up" drag />
          </div>
          <div className="reveal">
            <SectionHead
              align="left"
              eyebrow="The details"
              title="A Joker in batik, and a paisley back."
              sub="The Joker wears batik and a crown of feathers, the most detailed drawing in the set. Turn any tile over and you'll find the same indigo paisley on its back."
            />
            <div className="hero-cta">
              <Link className="btn" href="/shop/nusantara-set">
                Shop the set
              </Link>
              <Link className="btn btn-ghost" href="/custom">
                Add your own tiles <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </Paper>
    </>
  );
}
