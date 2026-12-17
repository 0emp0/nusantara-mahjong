import type { Metadata } from "next";
import Link from "next/link";
import { CompareSlider } from "@/components/CompareSlider";
import { NameTileStudio } from "@/components/NameTile";
import { Scene } from "@/components/Scene";
import { Steps } from "@/components/sections";
import { Accordion, PageHero, Paper, SectionHead } from "@/components/ui";
import { FAQ_GROUPS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Custom tiles",
  description: "Add tiles with your family name, company logo or own artwork to the Nusantara mahjong set. See a proof of every tile before it's made.",
};

const IDEAS = [
  { scene: "name" as const, title: "A family name", body: "For a wedding, a housewarming or an Imlek gift. Choose the ink and add a second line, like a date." },
  { scene: "custom" as const, title: "Your artwork", body: "A drawing, a pet, a monogram. Send it and it gets drawn into the same gold frame as the rest of the set." },
  { scene: "winds" as const, title: "A company set", body: "Your mark on the Jokers or the winds, for the office table or for client gifts." },
];

export default function CustomPage() {
  return (
    <>
      <PageHero
        eyebrow="Custom tiles"
        title={
          <>
            Put your own picture <em>in the set.</em>
          </>
        }
        sub="Add tiles with names, a logo or your own artwork to a full set, or to the set you already have. You see a proof of every tile before anything is made."
      >
        <div className="hero-cta">
          <Link className="btn" href="/shop/custom-set">
            Design a custom set
          </Link>
        </div>
      </PageHero>

      <Paper>
        <SectionHead n={1} eyebrow="Try it" title="See it on a tile." sub="Drag the slider to compare flat artwork with a finished tile, or type a name to see a name tile." />
        <div className="custom-grid">
          <div className="card reveal">
            <CompareSlider />
          </div>
          <div className="card reveal">
            <NameTileStudio />
          </div>
        </div>
      </Paper>

      <section className="ideas">
        <SectionHead n={2} light eyebrow="Ideas" title="What people put on them" />
        <div className="ideas-grid">
          {IDEAS.map((it) => (
            <article key={it.title} className="idea reveal">
              <Scene id={it.scene} />
              <h3>{it.title}</h3>
              <p>{it.body}</p>
            </article>
          ))}
        </div>
      </section>

      <Paper>
        <SectionHead n={3} eyebrow="How it works" title="From idea to tile in three steps." />
        <Steps />
        <div className="custom-faq reveal">
          <Accordion items={FAQ_GROUPS[1].items} />
        </div>
        <div className="center-cta reveal">
          <Link className="btn" href="/shop/custom-set">
            Start your custom set
          </Link>
          <Link className="btn btn-ghost" href="/contact">
            Ask a question first <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Paper>
    </>
  );
}
