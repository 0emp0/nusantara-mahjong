import { SET_TOTAL } from "./tiles";

/**
 * FAQ copy. Answers about process, timing and shipping are deliberately
 * general because none of those details have been confirmed yet. Tighten them
 * once they are.
 */
export const FAQ_GROUPS: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: "The set",
    items: [
      {
        q: "Can I play my usual rules with it?",
        a: "Yes. Each Indonesian suit stands in one-to-one for a classic suit: angklung for bamboo, aksara Jawa for characters, landmarks for circles, Komodo for the dragons, and so on. Every suited tile also shows an ordinary number in its corner.",
      },
      {
        q: "How many tiles are in a set?",
        a: `With four copies of each suited tile, wind and dragon, plus one of each flower and fruit, that's ${SET_TOTAL} tiles, plus Jokers. We confirm the exact count, including Jokers, when we reply to your order.`,
      },
      {
        q: "I can't read Javanese numerals. Is that a problem?",
        a: "Not at all. Every aksara tile carries an ordinary number in its corner, and the tile guide has a cheat sheet. Most people stop needing it within a few hands.",
      },
      {
        q: "What's on the back of the tiles?",
        a: "The same indigo paisley on every tile, in cream and vermilion.",
      },
    ],
  },
  {
    title: "Custom tiles",
    items: [
      {
        q: "What can I put on a custom tile?",
        a: "Names and short words, a logo, or artwork you send us: a drawing, a monogram, a favourite animal. Name tiles use the same type and inks as the rest of the set.",
      },
      {
        q: "Will I see my tiles before they're made?",
        a: "Yes. You get a proof of every custom tile and nothing is made until you approve it.",
      },
      {
        q: "Can I add custom tiles to a set I already own?",
        a: "Yes. Choose “Custom tiles only” on the Custom Set page.",
      },
    ],
  },
  {
    title: "Ordering",
    items: [
      {
        q: "How does ordering work?",
        a: "Add what you want and check out. That sends us an order request rather than taking a payment. We reply with the final price, shipping cost, timing and how to pay. Nothing is charged until you've agreed.",
      },
      {
        q: "Do you ship outside Indonesia?",
        a: "Tell us where the set is going in your request and we'll confirm shipping options and cost when we reply.",
      },
      {
        q: "I lost a tile. Can I replace it?",
        a: "Yes. Every design is available as a spare tile, Jokers included.",
      },
    ],
  },
];

export const HOME_FAQ = [FAQ_GROUPS[2].items[0], FAQ_GROUPS[0].items[0], FAQ_GROUPS[1].items[0], FAQ_GROUPS[0].items[1]];
