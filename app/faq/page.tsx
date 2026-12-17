import type { Metadata } from "next";
import Link from "next/link";
import { Accordion, PageHero, Paper } from "@/components/ui";
import { FAQ_GROUPS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Questions about the Nusantara mahjong set, custom tiles and how ordering works.",
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_GROUPS.flatMap((g) => g.items).map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero eyebrow="FAQ" title={<>Questions, <em>answered.</em></>} sub="About the set, custom tiles and how ordering works. Can’t find yours? Ask us." />
      <Paper>
        <div className="faq-page">
          {FAQ_GROUPS.map((g) => (
            <section key={g.title} className="faq-group reveal">
              <h2>{g.title}</h2>
              <Accordion items={g.items} />
            </section>
          ))}
          <div className="faq-more reveal">
            <p>Still wondering about something?</p>
            <Link className="btn" href="/contact">
              Contact us
            </Link>
          </div>
        </div>
      </Paper>
    </>
  );
}
