# Nusantara Mahjong: storefront

A product site for an Indonesian mahjong set. Each classic suit is redrawn in an
Indonesian motif: angklung for bamboo, aksara Jawa numerals for characters,
landmark medallions for circles, Komodo dragons, Bahasa winds, national flowers
and tropical-fruit seasons.

Built with Next.js 16 (App Router, static export), React 19 and TypeScript,
matching the stack of the main emp0 site. Styling is plain CSS in `styles/`.

**Live:** https://0emp0.github.io/nusantara-mahjong/. Every push to `main` deploys
there through `.github/workflows/pages.yml`.

## Run it

```sh
npm install
npm run dev                      # http://localhost:3000
npm run build && npm run preview # static export in out/, served locally
```

The site is a fully static export (`output: "export"` in `next.config.ts`).
GitHub Pages serves it under `/nusantara-mahjong`, so the deploy workflow builds
with `BASE_PATH=/nusantara-mahjong`. Raw image URLs go through `asset()` in
`lib/asset.ts` so they pick up that prefix. Use it for any new `<img>`.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: hero fan, suit browser, set spotlight, flip-to-back, all 47 designs, shop and FAQ, with a tile game after the suits, the set, the back and the full set |
| `/shop` | All products |
| `/shop/nusantara-set` | The full set: gallery, quantity, what's in the set, details |
| `/shop/custom-set` | Configurator: full set or tiles only, names (live preview) or artwork, count, placement |
| `/tiles` | Tile guide: classic → Nusantara map, every suit with its story, Javanese numeral cheat sheet |
| `/tiles/[slug]` | One page per tile (47, statically generated) with flip and story |
| `/custom` | How custom tiles work: compare slider, name tile, ideas, steps |
| `/story` | The concept behind the set |
| `/faq`, `/shipping-returns`, `/contact` | Help pages |
| `/cart`, `/checkout` | Order review, then a button that hands the order off to WhatsApp |

Every page also has a sitemap and robots entry, per-page metadata, an Open Graph
card (`public/og.jpg`), JSON-LD for products and the FAQ, and a 404 page.

## How ordering works

There's no payment step yet, because no prices or payment provider have been set.

1. The cart (stored in `localStorage`) collects sets only: the Nusantara Set and the Custom Set with its custom-tile settings. Single tiles aren't sold.
2. Checkout builds an order request with a reference like `NM-261217-AB12` and opens WhatsApp (+62 821-1111-1158) with the order filled in. Email is the fallback only if no WhatsApp number is set.
3. Optional webhook: if `NEXT_PUBLIC_ORDER_WEBHOOK_URL` is set at build time, the browser also POSTs the order as JSON to it, e.g. an n8n, Make, Zapier or GHL webhook. Orders then land in your CRM even if the customer never presses send. It's sent as `text/plain` to avoid CORS preflight, so parse the body as JSON on the receiving side. In the workflow, uncomment the line and add a repo variable `ORDER_WEBHOOK_URL`.

Taking real payments needs a server or a hosted checkout (Midtrans, Xendit or Stripe Payment Links). GitHub Pages is static only, so that would mean moving hosting (e.g. to Vercel) or linking out to the provider's checkout.

## Before launch: fill these in

All store settings live in **`lib/site.ts`**:

- **`brand`**: "Nusantara Mahjong" is a working name.
- **`url`**: the public URL, used for the sitemap and social cards. It defaults to the GitHub Pages address and can be overridden with `NEXT_PUBLIC_SITE_URL`.
- **`contact.email` / `contact.whatsapp` / `contact.instagram`**: WhatsApp is `6282111111158`, where checkout and the contact form send. The email is still the placeholder `hello@example.com`.
- **`PRICES`**: every price is `null`, which shows "Price on request" and makes checkout a quote request. Fill the numbers in IDR and prices, totals and the custom-set estimate appear everywhere.

Content that still needs confirming:

- **Tile counts** (`lib/tiles.ts` → `SET_CONTENTS`): 148 tiles plus Jokers is the standard four-copy layout, not a confirmed spec. The number of Jokers is unknown.
- **Captions**: landmark 2, 6 and 8, the two white blue flowers and the wind scenes use generic captions because the art doesn't make the subject certain.
- **Policies** (`app/shipping-returns`, `lib/faq.ts`): written as process with no promised timings. Replace with the real policy.
- **Custom-order steps** describe a likely offering. Confirm it exists.
- **The paisley tile back** is inferred: it's the exact size of the orangutan tile (343×449). The site presents it as the back of every tile.
- **No materials, dimensions, reviews or founder story** are stated anywhere, since none were provided.

## Images

`public/assets/` is generated from the original sheets in `source/` by the
asset pipeline:

```sh
python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt
PY=.venv/bin/python ./tools/build-assets.sh      # also needs cwebp (brew install webp)
.venv/bin/python tools/og.py                       # social card
```

The pipeline:

1. `cut.py` cuts every tile out with a clean alpha edge.
2. `fix.py` patches problems in the source art:
   - removes the AI-generator sparkle watermarks
   - redraws the missing "4" on Spring and the faded "4" on blue flower 4
   - repairs the garbled "SP" in SPRING
3. `extras.py` builds the seamless paisley background, the tile back and the blank tile.
4. `bare.py` writes `char-1-bare` … `char-9-bare`: the aksara tiles with the printed corner number painted out, for Baca Angka.
5. `uniform.py` redraws all 47 designs on the blank tile into `public/assets/uniform/`, so the games that stack or grid tiles get one shape (the art ranges from 0.54 to 0.82 wide-to-tall). Each face is cropped inside its gold frame (the frameless winds by their ink), scaled to the blank's frame, and its paper flattened to the blank's colour.
6. `sizes.py` writes `lib/tile-sizes.ts`, so `width`/`height` attributes always match the files.

## The games

Each game is its own section of the home page (`components/games/GameSection.tsx`), placed after the section it plays off: Baca Angka after the suits, Borobudur after the set, Kembar after the tile back, Tebak Gambar after the full set. Baca Angka renders with the page; the others load once the page is up. A link to `#play-<id>` (e.g. `#play-tebak-gambar`) lands on that game, and the share buttons use these links.

| Game | What it is |
| --- | --- |
| **Baca Angka** (`baca-angka`) | 30 seconds of aksara Jawa tiles: tap the number each shows. Each tile is stacked over its `-bare` copy and the original fades, so the printed corner number fades numeral by numeral as the player learns it. |
| **Borobudur** (`borobudur`) | Tile solitaire on a 46-tile stepped temple. Deals are built backwards so every one can be cleared (`lib/solitaire.ts`); Shuffle rescues a stuck board, and if only stacked tiles are left they settle onto the base terrace. Hint, Undo, best time. |
| **Tebak Gambar** (`tebak-gambar`) | One close-up a day (`components/games/daily.ts`: day 1 is 1 Dec 2026, all 47 tiles come round before any repeats). Pick a suit, then a tile; each wrong guess zooms out and says right suit / higher / lower. Six guesses, a daily streak, shareable result, unlimited practice rounds. |
| **Kembar** (`kembar`) | Memory: eight pairs face down on their paisley backs. Each pair found names its tile; the result links to each tile's page. |

- Saved progress (best scores, Baca Angka's per-numeral progress, the daily results and streak, the sound setting) lives in `localStorage` via `lib/game-saves.ts`.
- Sound is an angklung synthesised with Web Audio in `lib/angklung.ts`; there are no audio files.
- Rules, timings and ranks are constants at the top of each game component.

There are no product photos yet. Product imagery is composed from the real tile art (`components/Scene.tsx`). Swap in photography once it exists.

`legacy/` holds the first single-page version for reference. It isn't part of the app.
