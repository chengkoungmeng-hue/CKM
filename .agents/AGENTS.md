# Project Agent Rules — ckmkh.com

<RULE[project_scoped]>

## 0. How to use this file

- Every rule below describes **what the code actually does today**, not what it should
  ideally do. Before adding a rule, verify it against the source. Before trusting a rule,
  spot-check it — this file has drifted from reality before, and a confidently wrong rule
  is worse than no rule.
- If you change behaviour that a rule describes, update the rule in the same commit.
- Rules marked **[REGRESSION]** exist because that exact bug shipped to production.
  Do not "simplify" them away.
- Run `python devops/check_content.py` before committing content. It enforces the
  mechanical half of this file in under a second. `npm run build` runs it with `--strict`
  and fails on any error, and `.github/workflows/content_gate.yml` runs it on every push
  and PR touching content — Cloudflare Pages builds *after* merge, so CI is the real gate.
- **Verify with a different mechanism than the one that made the change.** A checker that
  shares an assumption with the code it checks is not a check: on Sunder a rename pass and
  its verification script used the same regex, so the script reported real breakage as a
  false positive. Confirm frontmatter budgets against rendered `dist/` HTML, `llms.txt`
  against built routes, and UI behaviour in a real browser.
- **Skills policy (revised 2026-08-20).** `.agents/skills/` was removed on 2026-08-14:
  the five skills either duplicated this file, restated specs that live in code, or were
  generic audit checklists producing findings untethered from §18's measured data, and
  `ckm_backlink_writer` described a programme §19 rejects. On 2026-08-20 the owner
  reinstated ONE skill, `ckm-seo`, under a strict boundary: this file stays the only home
  of RULES; the skill holds only execution material (Khmer FB voice, image prompts,
  platform mechanics with research dates, expired after 6 months). The skill must never
  restate a rule from this file; on conflict this file wins. Do not create further
  skills without recording the same boundary here.
- **Prefer measuring over reasoning.** Nearly every error found on 2026-08-14 — a
  fabricated audit script, a cache purge silently failing for want of a permission, a
  secret that reported success while still holding the old credential — was invisible to
  inspection and obvious to a single command. When a claim in this file can be checked,
  check it.

## 1. Work log

- Document significant work, decisions and outcomes in `WORKLOG.md` at the repo root.
- Record architectural decisions and recurring failure modes here, so the next session
  does not rediscover them.

## 2. Language scope

- The live site is **Khmer only**. `baseLang` in `src/layouts/Layout.astro` is hardcoded
  to `"km"`; `/zh/` and `/en/` are 301-redirected via `public/_redirects`.
- The `zh` / `en` entries in `brandDict`, `navTranslations` and `homeData.ts` are
  unreachable legacy. Do not extend them. Do not link to `/zh/…` or `/en/…` from content.
- The Khmer copy lives in `src/data/landingData.ts`, `src/data/homeData.ts`,
  `src/pages/*.astro`, `src/components/*.astro` (the bakery page is `MooncakePage.astro`) and
  `src/layouts/Layout.astro`.

## 3. Domain & canonical

- Canonical domain is exactly `https://ckmkh.com`. Never `www.`, never bare `http://`.
- `trailingSlash: 'always'`. Every internal link must end in `/` or Cloudflare issues a
  301 and the link equity is spent on a redirect.
- **[REGRESSION] One page is served at one URL.** Emitting both `/pulse/[slug]/` and
  `/pulse/[id]/` as 200 OK pages made Search Console flag "Duplicate, Google chose different
  canonical than user", and until 2026-10-08 `/blog/page/1/` sat in Google's index as a
  second copy of `/blog/`. Both sections are gone (§14, §15); any route added later follows
  the same rule.
- **[REGRESSION] Dynamic rules go at the end of `public/_redirects`, and a change to that
  file is verified on the live site, never against `dist/`.** Cloudflare's parser
  (`cloudflare/workers-sdk`, `packages/workers-shared/utils/configuration/parseRedirects.ts`,
  read 2026-11-14) treats a rule as dynamic when its source contains `*` or a
  `:placeholder`, counts every rule after the first dynamic one as dynamic too, and stops
  reading the file at the 101st dynamic rule without reporting anything. `/zh/*` sat on
  line 2, so the whole file counted as dynamic and its real limit was 100 rules, not
  2,000; at 90 rules it was ten from failing.
  - What shipped: `e0c2ee5` (2026-11-14) added 120 retired-pulse-slug 301s, taking the
    file to 210 rules. Requested one by one on `ckmkh.com` after the deploy, the first 98
    of the 208 static rules returned 301 and the other 110 returned 404, the break at
    line 119 of the file; 76 of the 110 had worked before the push. `a52bacf` reverted
    it, and the 90 original rules then checked 90 of 90 on the live site.
  - How it got past: both checks run before the push compared the file with `dist/`, and
    both assumed every rule in the file is applied. Nothing in the repository showed how
    many rules the host actually applies. This is §0's checker that shares an
    assumption with the change it checks.
  - Now: `/zh/*` and `/en/*` sit in their own block at the end of the file.
    `check_content.py` (`check_redirects`) fails the build on a static rule below a
    dynamic one, more than 2,000 static or 100 dynamic rules, a line over 1,000
    characters (the documented limit; the source constant is 2,000), a token count
    other than 2 or 3, a status outside 200/301/302/303/307/308, or a duplicate source.
    After any deploy that touches the file, run `python devops/verify_redirects_live.py`;
    that, not a build, is the verification. The 200 pulse rules went with the section on
    2026-12-23 (§15); since 2026-12-25 the file holds 33 rules (26 article
    addresses, three replaced share pictures, four for `/zh` and `/en`).
- **A removed page can keep answering 200 for up to a week. That is not a failed deploy.**
  Cloudflare Pages keeps files of earlier deployments in the cache of each data centre
  ("Asset retention", `developers.cloudflare.com/pages/configuration/serving-pages/`).
  Measured 2026-12-23, after the pulse removal (§15): all 41 pages still returned 200 through
  Singapore, where they had been requested minutes before the deploy, while the United
  States, Europe and Japan returned 404. The leftover copies carry `x-robots-tag: noindex`
  and an `Age` header, and the zone purge in `publish.yml` does not clear them.
  - To see what is really deployed, add a query string (`/pulse/?v=1`) or open the
    deployment's own `*.pages.dev` address.
  - It matters for a takedown request: tell the rights holder that a removed file can
    linger for up to a week, instead of saying it is gone everywhere.

## 4. Client-side scripts

- **[REGRESSION] Guard every listener against double-binding.** `<ClientRouter />` fires
  `astro:page-load` at window `load`, *and* module scripts run again at
  `readyState === "interactive"`. Registering in both places binds the same handler twice.
  This shipped: the mobile menu bound two click listeners, the first opened the overlay and
  the second closed it inside the same click, so the navigation was completely unusable on
  mobile for as long as it was live.
  - Mark the element: `if (el.dataset.ckmBound === "1") return; el.dataset.ckmBound = "1";`
    The marker rides on a node ClientRouter swaps, so navigation re-binds and never stacks.
  - Listeners on `window` / `document` are **never** swapped. Bind those once at module
    scope behind a boolean, and resolve the element lazily inside the handler.
- **[REGRESSION] Content must never depend on JavaScript to become visible.** `.reveal
  { opacity: 0 }` lived in `Layout.astro` with `.active` as the only route back to visible,
  and **nothing in this repository ever added `.active`** — there has never been an
  `IntersectionObserver` in `src/`. Eleven live elements carried the class, including the
  whole `<article>` body in `blog/[slug].astro`. It was harmless only because the rule was
  component-scoped and matched nothing in slotted children — meaning **§5's own correct
  advice, to move such styles into `<style is:global>`, would have blanked every article
  on the site.** Removed 2026-08-16. If you add a reveal animation, start from `opacity: 1`
  and let the script *enhance*, so a script that never loads costs an animation and not the
  content. Sunder shipped exactly this bug and an audit dismissed it as unreachable
  "because the observer always runs for JS-enabled visitors" — module loading fails
  independently of JS being enabled.
- **[REGRESSION] An accessible name must contain the visible label (WCAG 2.5.3).** The
  sticky mobile call bar showed `011 827 782` and had the accessible name `ហៅទូរស័ព្ទ`, so
  a voice-control user could not activate the primary CTA by saying what they saw. Note
  Lighthouse weights `label-content-name-mismatch` at **0** — the category can score 100
  while this fails. A 100 is not evidence.
- **Keep the skip link.** `<a href="#main-content" class="skip-link">` is the first element
  in `<body>`. The target is `<main id="main-content" tabindex="-1">`. It bypasses the
  shared navigation on every page (WCAG 2.4.1, Level A).
- **[REGRESSION] Keep the mobile panel below the toggle and out of filtered ancestors.**
  Chrome at 375×812 showed only two of four links in a 209 px panel. The blur on
  `Layout.astro`'s nav constrained the fixed panel, which also covered its own close
  button. Verify opening, closing, links and Escape after a ClientRouter navigation.
- No scroll-hijacking libraries. Lenis was removed: on touch devices it defaulted to
  `syncTouch: false` and intercepted nothing, while still shipping ~19 KB and leaking one
  immortal `requestAnimationFrame` loop per navigation. Native `scroll-behavior: smooth`
  on `html` is the whole solution.
- Respect `prefers-reduced-motion`. The guard lives in the global `<style is:global>` block
  in `Layout.astro`.

## 5. Astro & CSS scoping

- **[REGRESSION] A `<style>` block in an `.astro` file is scoped to that component.**
  `Layout.astro` defined `.reveal { opacity: 0 }` intending it to animate sections in
  `index.astro`. It compiled to `.reveal[data-astro-cid-…]` and matched nothing, so the
  animation was dead the entire time — and the `.prose` table-overflow guards in the same
  block died with it. Styles that must reach slotted children go in `<style is:global>`.
- **[REGRESSION] This rule described the opposite of the config for as long as anyone
  can tell.** It read "`inlineStylesheets: 'always'` … the CSS is re-downloaded on every
  page view and can never be cached across pages", and built a trade-off argument on
  that. Measured 2026-08-23: `astro.config.mjs` line 45 is `inlineStylesheets: 'auto'`,
  and `public/_headers` line 26 gives `/_astro/*` `max-age=31536000, immutable`. So
  Astro inlines only small sheets, the rest are files, and those files ARE cached across
  pages for a year. Anyone acting on the old wording would have optimised a cost that
  does not exist. If you change the setting, change this line in the same commit.
- **Write `{' '}` between two inline elements that need a space.** Astro dropped the plain
  space in `</span> <span>` in the bakery page's heading on 2026-12-25, and two Khmer phrases
  ran together. Read the rendered text, not the source.

## 6. Images

- Use Astro's `<Image />` / `getImage()` for anything under `src/assets/`. It emits
  correctly sized variants, as WebP unless `format` says otherwise
  (`DEFAULT_OUTPUT_FORMAT` in `node_modules/astro/dist/assets/consts.js`).
- **[REGRESSION] A photograph meant to be found in Google Images ships AVIF to browsers and
  WebP in `<img src>`, and its `alt` says what is in the picture.** Measured 2026-12-23: the
  16 homepage dish photographs (15 since 2026-12-25) were AVIF only, Google Images listed 12 WebP, 2 PNG, 1 JPEG
  and no AVIF for `site:ckmkh.com`, and the homepage had 1 image impression in Cambodia in 90
  days. Every `alt` opened with a sales phrase before the dish name, which Google's image
  guide calls keyword stuffing, and one advertised a low price against §11.
  - `index.astro` now uses `<Picture formats={['avif']} fallbackFormat="webp">` with the dish
    name from `homeData.ts` as `alt`. Browsers download the same AVIF files as before. The
    WebP is for crawlers that read `<img src>` and for browsers without AVIF support, which
    had no picture at all until then.
  - Google's documentation lists AVIF as supported, so the format is a suspect and not a
    proven cause. The image section of `gsc_query_report.py` is how to find out (§18).
- **[REGRESSION] `og:image` must resolve.** Blog posts pointed at `/blog/og/{slug}.png`,
  a route that never existed, so all 15 articles shipped a 404 preview to Facebook and
  Telegram — the two channels this business actually runs on. Derive share cards from the
  cover with `getImage({ width: 1200, height: 630, format: 'jpeg' })`; use JPEG, because
  older social scrapers do not handle AVIF/WebP reliably. Today there are two, both files:
  `public/ckm-banquet-share.jpg`, the default in `Layout.astro`, and
  `public/tang-huot-share.jpg` on the bakery page. They are 1200×630, which `Layout.astro` declares in
  `og:image:width` and `og:image:height`. Facebook caches a picture by its URL and does not
  look again (its sharing documentation, read 2026-12-25), so a corrected picture needs a new
  file name, and the old name a redirect.
- **[REGRESSION] Decorative duplicates must be `loading="lazy"`.** The blurred backdrop in
  `CateringPulse.astro` had no `loading` attribute, so it eagerly fetched the same URL as
  the lazy foreground image. That put 122 KB of below-the-fold pulse imagery on the
  homepage critical path — 66% of the initial payload, each image larger than the LCP hero.
  The pulse article cover later shipped the same duplicate on the LCP path itself. Both
  components are gone (§15); the rule is not: render an image once.
- **[REGRESSION] A third party's photograph needs a credit on every surface that shows it,
  and is never hotlinked.** Until 2026-08-22 the pulse pipeline served 35 photographs
  downloaded from seven third-party blogs with no credit anywhere on the page. Re-encoding
  and renaming a file changes nothing about who owns it. The files were deleted that day,
  and the pipeline and its credit component went with the section (§15), so nothing in this
  repository downloads third-party photographs any more. If one is ever used again, check
  every surface that renders the image: the sister project credited its article pages while
  the listing pages and the homepage showed the same pictures bare. Section 6 of
  `src/pages/disclaimer.astro` still tells a rights holder how to ask for a removal; keep
  that route working.
- **Khmer text drawn into an image needs complex shaping, and a local render is not
  evidence.** A COENG subscript stacks below its base consonant; without shaping it lands
  beside it as a separate glyph. Pillow only shapes when built against raqm: measured
  2026-08-22, `ubuntu-latest` has it and Windows wheels report `raqm=False`. No code
  here draws Khmer onto images since the card renderer was removed (§15); the two share
  pictures were drawn once in a browser, which shapes, and read enlarged. Code that does so
  later is verified from a CI run, not from the owner's machine.
- **[REGRESSION] Enlarge any picture that has words in it and read them before it ships.** The
  bakery's logo, product card and share picture had its name printed as `គាំង ហួត` instead of
  `តាំង ហួត` for as long as they were live: image generators do not spell Khmer. On 2026-12-25
  the logo was replaced (§7), the card removed and the share picture drawn again in a browser.
- **The cake photographs are the bakery's own, from public posts on its Facebook page.** The
  owner's representative asked for this on 2026-12-25; before that the site showed drawings
  and two pictures that looked generated. They are cropped and scaled, never retouched. The
  files are in `src/assets/images/tanghuot/`, and `facebook.com/photo.php?fbid=` plus the
  number opens the post:

  | File | Post | Date |
  | :--- | :--- | :--- |
  | `nom-sen-preah-khae-gift-box` | 1672751951522322 | 2026-09-15 |
  | `nom-sen-preah-khae-with-tea` | 1672752811522236 | 2026-09-15 |
  | `nom-sen-preah-khae-red-stamp` | 1672752668188917 | 2026-09-15 |
  | `nom-sen-preah-khae-winter-melon` | 1672752141522303 | 2026-09-15 |
  | `nom-sen-preah-khae-salted-yolk` | 1672752044855646 | 2026-09-15 |
  | `nom-sen-preah-khae-green` | 1662015045929346 | 2026-09-04 |
  | `nom-sen-preah-khae-shop-name` | 1629054312558753 | 2026-07-31 |
  | `nom-laeng` | 1648972643900253 | 2026-08-21 |
  | `nom-laeng-poster-1`, `-2` and `-3` | 335953305202200 | 2022-01-25 |

  - Enlarge a new one first. Leave out prices, addresses, people and other brands: the shop's
    posters print its prices and addresses.
  - A caption says what is visible. It names a filling only where the shop did: the red card
    in the `winter-melon` picture.
  - The homepage belongs to another business, so its picture keeps the credit line.
  - The bakery page says its mooncake photographs were posted in 2026. Section 2 of
    `disclaimer.astro` says 2022 to 2026, because the three `poster` files are cut out of the
    cover picture of its Facebook page. Change both when the photographs change.
- All imagery must depict authentic Cambodian / Phnom Penh banquet reality. No Western
  stock kitchens, no industrial hardware.
- **[REGRESSION] The 15 dish photographs in the homepage `#gallery` are cut out of the owner's
  own advertisements, and nothing redraws them.** From March to December 2026 the site showed
  copies that an image tool had drawn after his pictures, with the captions typed again, so a
  dish name checked against them looked right when it was wrong (§12). His originals were still in
  git, as first uploaded on 2026-02-11 (`git show 9c90c2b:public/images/home/menu-NN.webp`,
  800×800), and four of them are on his Facebook page at 1080×1080, posted 2024-12-13.
  - The files in `src/assets/images/home/` are named after the dish and only cropped, to leave
    out the heading and the caption of the advertisement. The small mark he put on some of the
    dishes stays. The redrawn copies are in `devops/articles_archive/dishes-redrawn/`; do not
    put them back. Number 16, beef lok lak, never had an original.
  - The abalone soup (662 px wide) and the steamed grouper (626) are sharp on phones and
    ordinary desktops, a little soft on a large high-density screen. His public Facebook
    photographs and the git history hold no larger original (searched 2026-12-25). Leave them as
    they are: no enlarging or sharpening with a tool.
  - Each keeps its own proportions. `.dishes` in `index.astro` sets the photographs in rows of
    equal height, so no plate is cut off; the order in `homeData.ts` decides the rows.
- **The other pictures on the homepage are the caterer's own, from public posts on
  facebook.com/CKMFOODS.** On 2026-12-25 the owner's representative asked for the homepage to
  be done the way the bakery page had been. The tent that had been the hero and the ballroom
  that had been the share picture were computer-made; both are in
  `devops/articles_archive/home/`. The new files are in `src/assets/images/home/`, cropped and
  scaled, never retouched:

  | File | Post | Date |
  | :--- | :--- | :--- |
  | `mhob-kar-hot-soup` | 1664649485203675 | 2026-11-19 |
  | `mhob-kar-soup-table` | 1664653655203258 | 2026-11-19 |
  | `mhob-kar-starters-on-table` | 1433316711670288 | 2026-02-28 |
  | `menu-card-starter` | 1101068094895153 | 2024-12-16 |
  | `menu-card-phlea-sach-ko` | 1101068124895150 | 2024-12-16 |
  | `menu-card-roast` | 1101067908228505 | 2024-12-16 |
  | `menu-card-taro-dessert` | 1101068144895148 | 2024-12-16 |
  | `menu-card-2025` | 1353022389699721 | 2025-11-15 |
  | `trey-japon-bampong` | 1098618145140148 | 2024-12-13 |
  | `phlea-sach-ko-krao-angkar` | 1098618091806820 | 2024-12-13 |
  | `bangkear-bampong-krop-ovloek` | 1098618165140146 | 2024-12-13 |
  | `chrouk-phlet-tea-phlet` | 1098618115140151 | 2024-12-13 |

  - The header shows the table of starters, with the whole fish of dish 09 beside it, as the
    representative chose on 2026-12-25; `public/ckm-banquet-share.jpg` shows the same two. Keep the
    small plate unlike the large one and unlike the six dishes right below.
  - The menu card in `#menu` repeats his printed one, post 1101067854895177 of 2024-12-16, and
    the four plates beside it are dishes of that same meal. `#menu-2025` shows the pink card of
    another meal and repeats its list. Both are records of one event, not packages: keep the
    dates and the sentence that menus differ.
  - The pink card is cropped above its phone numbers, because two of them are not the ones he
    lists on Facebook now.
  - Enlarge a new picture first and leave out faces, other brands and addresses. Leave out
    tents too: next to the list of occasions, one reads as an offer to supply it (§11).
  - `disclaimer.astro` section 2 says these photographs are his, from 2024 to 2026. Change it
    when they change.
- The gallery follows the hero. Keep the first six dishes visible and the remaining nine in
  native `<details>` so all 15 stay in the HTML without loading every photograph on a phone.
  Check both states in a browser.
- **[REGRESSION] A picture that a phone shows before any scrolling is `loading="eager"`.**
  Astro's `<Image />` and `<Picture />` are `lazy` unless told otherwise, and a lazy picture is
  not requested before the first layout. The logo had `fetchpriority="high"` and no `loading`
  from 2026-04-01, and the first dishes went live lazy on 2026-12-25. Measured that day on the
  live page (393×852, 1.6 Mbps, CPU four times slower, medians of eleven rounds in random order):
  the last picture of the first screen appeared after 3.5 s; with the logo and the first three
  dishes `eager` after 2.2 s, and the first paint hardly moved (2.1 and 2.2 s). Dishes two and
  three are the second row on a phone. Everything lower down stays lazy.
- **[REGRESSION] `sizes` states the width the page really gives the picture, measured in a
  browser, and `widths` reaches twice that.** On 2026-12-25 the pink menu card was 629 px wide on
  a desktop and `sizes` said 544, the round table 556 and 480, so the browser downloaded a file
  that was too small and enlarged it, while the source had the pixels. Three pictures of the
  bakery page had no file large enough for a 2x screen. `naturalWidth` does not show this,
  because the browser corrects it for density: compare the pixels of the downloaded file with
  the rendered width times `devicePixelRatio`.

## 7. Icons

- Use `@lucide/astro`.
- Known exceptions: the Facebook mark, drawn only in `FacebookGlyph.astro`, three phone glyphs
  in `homeData.ts`, one warning glyph in `404.astro` and the corner scrolls of the menu card in
  `index.astro`. These are brand marks or one-offs with no Lucide equivalent — leave them,
  but do not add more.
- **[REGRESSION] The tab icon is a small `.ico` or PNG, never a bitmap inside an SVG.**
  `9b260c8` (2026-08-21) replaced a 2.7 KB `favicon.svg` with one that held the 512 px PNG:
  363 KB, 272 KB compressed. Browsers prefer an SVG icon over every other size, so each
  visitor's first page downloaded it. Removed on 2026-12-25; a phone's first visit fell from
  906 to 554 KB on the homepage and from 560 to 310 KB on the bakery page (uncompressed). It
  went unseen because browser tools hide icon requests: count them at the server.
  - `Layout.astro` leaves its own icons out on the bakery page, which links `thicon.ico`.
- **The marks of the two businesses are a pair, and neither has words in it.** The owner's
  representative asked for both on 2026-12-25: two large Chinese characters filled the bakery's
  old one, and the thin gold lines of the caterer's could not be made out at 40 px.
  - Both have the grooved, scalloped edge of the bakery's own mould
    (`nom-sen-preah-khae-shop-name`, §6). Inside it the bakery has the lotus of that mould, a petal
    within each petal and leaves behind them, with a full moon, which is also the yolk, where the
    name was. The caterer has the tilted white chef's hat of his own Facebook logo on a gold plate
    with the dotted rim of the plates in the hero. The representative chose the hat over a table
    with a fish on it, because it is closer to him.
  - The drawings are `src/assets/images/tanghuot/logo-tanghuot.svg` and
    `src/assets/images/home/logo-ckm.svg`. Everything else is made from them, so change it
    together: the `.webp` beside each, `public/thicon.ico`, `public/favicon*` and
    `public/icon-*.png`, and the caterer's share picture. The 16 and 32 px icons are a simpler drawing.
  - The signs and the Facebook pages of the two businesses keep their own logos.
- **[REGRESSION] Never reference an icon font that is not loaded.** Four FontAwesome
  `<i class="fas …">` tags sat in `blog/[slug].astro` while `@fortawesome/fontawesome-free`
  was installed but imported nowhere, so the phone and Telegram CTAs on every article had
  a blank gap where the icon should be.

## 8. Fonts

- Khmer body text intentionally uses the **system fallback** for 0 CLS and instant LCP.
  Only Hanuman is self-hosted, from `public/fonts/`, for headings.
- **Do not name a font family that is not loaded.** `font-km-sans` still resolves to
  `'Kantumruy Pro'`, which has no `@font-face` anywhere — it silently falls through to
  `sans-serif`. It reads as a bug to every reviewer. Either load it or drop the name.
- `@fontsource/*` packages in `package.json` are unused. Do not import them without
  measuring the cost on 3G first.

## 9. Palette

Values are authoritative from `tailwind.config.mjs`. Keep this table in sync with it.

| Token | Hex | Use |
| :--- | :--- | :--- |
| `wine` | `#8C161B` | Red sections, bar, footer; headings, links and buttons on light |
| `wine-dark` | `#5F0C11` | Hover, and text on the menu card |
| `brass` | `#E2B25B` | Gold on red: plate rims, main button, large numerals |
| `brass-pale` | `#F9E4B3` | Headings and links on red |
| `blush` | `#FCF3F0` | Tinted sections between the white ones |
| `ink` | `#2C1013` | Primary text |
| `ink-soft` | `#4E3034` | Secondary text on white and blush |

- **The site is red since 2026-12-25**, at the owner's representative's request; it was black
  and champagne before. The red and gold were measured on his own sign (`#871a1d`) and logo
  (`#800b17`).
- `onyx`, `champagne`, `champagne-dark` and `pearl` remain for the bakery page only: its shared
  bar, menu, footer and contact strip.

- The `primary` / `gold` / `dark` / `cream` block in `tailwind.config.mjs` is legacy.
  Do not use it in new work.
- Avoid raw `amber-*` / `blue-*` / `slate-*` accents where a token exists.
- `brass` is for red backgrounds. On white its contrast is under 2: use `wine` there.
- **[REGRESSION] When the page background changes, open every page that sits on it.**
  `90b9a98` (2026-07-04) turned the background from dark to cream and left the text colours of
  the dark theme on the three legal pages and the 404 page. Contrast went down to 1.07, and
  they could hardly be read until 2026-12-25. No gate in this repository measures contrast.
- The bakery page has its own colours, scoped to `MooncakePage.astro`: the red and gold of a
  mooncake box (`#C4161C`, `#9E0F14`, `#FBE3A6`, `#E3B65A`), text `#2B1714` and `#4A3430`, tray
  `#FFF6DF`. The two marks (§7) share three baked golds, `#D8912E`, `#EDBB5C` and `#B9701F`; the bakery's moon is `#F5AE35`. The two businesses keep different reds, so that nobody takes one page for the
  other: do not swap them. The homepage's button to the bakery wears the bakery's red on purpose. The colours of the shared parts are one `skin` object per business
  in `Layout.astro`; in `ContactStrip.astro` the prop `red` means the bakery's red.

## 10. Brand voice

- Reader honorific: **`លោកអ្នក`**. Never plain `អ្នក`.
- Team self-reference: **`យើងខ្ញុំ`**.
- Zero hype. No `第一`, `最強`, `神級`, `無敵`, or Khmer equivalents.
- 100% Khmer in public copy. No parenthetical English or Chinese translations.
- **No English word or engineering abbreviation appears in Khmer copy.** Substitute:

  | English | Khmer |
  | :--- | :--- |
  | `Catering` | `សេវាកម្មម្ហូបការ` / `សេវាកម្មធ្វើម្ហូប` |
  | `VIP` | `ភ្ញៀវកិត្តិយស` |
  | `Buffet` | `អាហារប៊ូហ្វេ` |
  | `Cocktail` / `Finger food` | `អាហារសម្រន់ស្រាលៗ` |
  | `Food safety` / `HACCP` | `អនាម័យនិងសុវត្ថិភាពម្ហូបអាហារ` |
  | `Brand identity` | `អត្តសញ្ញាណរបស់ក្រុមហ៊ុន` |
  | `LED` | `អំពូលភ្លឺច្បាស់សន្សំសំចៃថាមពល` |
  | `Generator` | `ម៉ាស៊ីនភ្លើងបម្រុង` |
  | `FAQ` (as a heading) | `## សំណួរដែលសួរញឹកញាប់` — never `(FAQ)` |

  `50-100 KVA` → `កម្លាំងអគ្គិសនីខ្ពស់` with Khmer numerals, but see §11: prefer omitting
  the figure entirely.
- Cultural anchors: honour elders (`ចាស់ទុំ`) in menu advice; address dry-season heat and
  wet-season rain for outdoor events; answer real Phnom Penh logistics (borey approval,
  parking, narrow lanes).

## 11. Promotional boundaries

**We market this business on the owner's behalf. We cannot verify his operations, so we
never commit him to anything.** State what is generally true, and route every specific
commitment to a direct conversation.

- **[REGRESSION] Describe the food and the occasion, never what the owner will do.** Owner's
  representative, 2026-12-25: do not write tastings and the like, and do not write ahead of
  time, on his behalf, what he does. Until that day the site promised tent, table and chair
  rental, decoration, lighting, rain and blackout solutions, site visits, service in the
  provinces, a free quotation, menus customised without limit and the same taste every time.
  His own Facebook introduction says only that he cooks for weddings, parties and
  ceremonies. `check_content.py` fails on the wordings that shipped (`owner-commitment`);
  it cannot recognise a new promise, so read the copy with this rule in mind.
- **Neutral copy: no years of experience, no "high-class", no claims about how carefully or
  how often he works.** Same person, same day: the 60 years are true, but the site was saying
  too much. The number was on the hero, the mobile menu, the about section and `llms.txt`;
  the header tagline said `លំដាប់ខ្ពស់`; nine dish descriptions praised his fire control or
  hygiene. The bakery page said it bakes every day of the year, in small batches all day, and
  is fully stocked for wholesale at Chinese New Year. Describe the food instead.
  `check_content.py` covers the homepage, the shared layout and the bakery page.
- **Two ways to get in touch: phone and Facebook.** Same person, same day: both pages exist to
  be found and to pass the reader on to the owners' own phones and Facebook pages. Until then
  every button said Telegram and opened a handle that is on neither owner's page.
  `check_content.py` fails on a `t.me` link (`contact-channel`). In his own posts the caterer
  marks 015 977 696 as his Telegram number; the pages show it as a phone number only. The order
  of his numbers is his own: 011 827 782 is the only one in his Facebook introduction and stands
  first on his advertisements and cover picture, before 012 and 015 977 696.
- **What he takes on, in his own words: `ពិធីមង្គលការ`, `ពិធីជប់លៀង`, `ពិធីបុណ្យផ្សេងៗ`**
  (weddings, parties, ceremonies), in his introduction and on his cover picture. The headings of
  the occasions stay inside these three: a housewarming is a `បុណ្យឡើងផ្ទះ`, a company party a
  `ជប់លៀង`. He has posted nothing about vegetarian food or allergies, so the copy tells the reader
  to ask him first.
- **Facts and photographs come from the two owners: their Facebook pages, their printed cards,
  and what they tell us.** Same person, same day. Three sample menus that had been made up for
  the homepage gave way to a second menu card of his. Advice that is true in general (tables,
  seasons, festival customs) may stay, worded as general.
- **Do not compare Khmer and Chinese food.** Same request. Say what the dish is. `ចូលឆ្នាំចិន`
  (Chinese New Year) and `ចន្ទគតិចិន` (the lunar calendar) are names, and stay.
- **Bakery copy repeats only what the shop has posted itself**: four fillings and two sizes
  (4 September 2026), winter melon (the card in a photograph of 15 September 2026), the cake
  list and wholesale (its cover poster), two phone numbers. The same posts carry prices and
  addresses; neither goes on the site. What the page says about the
  festival, the offering table and Chinese New Year is general custom, and is worded that way.
- **No price tier.** A `priceRange` with nothing behind it sat in the JSON-LD of both
  businesses (`$$$$` for the caterer). Both were removed on 2026-12-25.
- **No street address, postal code, coordinates, map link or opening hours, for the catering
  business or the bakery.** Same request, same day. City level (Phnom Penh) is fine, in copy
  and in JSON-LD. `check_content.py` fails on `address-published`. The address is still
  public on the owner's Facebook page; only he can change that.
- Forbidden claims: modern/automated kitchen technology, digital temperature monitoring,
  unlimited custom or international fusion menus, online booking/payment/plan-selection,
  VAT invoice guarantees.
- Forbidden absolutes: `១០០%` anything, "no hidden costs whatsoever", any unconditional
  guarantee. **[REGRESSION]** `សុវត្ថិភាពអនាម័យ១០០%` and `គ្មានការចំណាយលាក់កំបាំង` both
  shipped, and the latter was contradicted two articles later by our own FAQ.
- **Never publish the owner's margin.** A cost-breakdown table exposing
  `ប្រាក់ចំណេញ ១៥%-២០%` shipped on the one page that also publishes prices — handing a
  negotiating lever to every buyer who read it.
- Reserve hard figures (temperatures, kVA, exact prices, minimum table counts, service
  areas) for the owner's own phone or Facebook consultation. `check_content.py` warns on
  Celsius and kVA specs.
  - **Absolutes are an ERROR, not a warning**, as of 2026-08-16 — the backlog reached zero
    so the rule can block. `hard-spec` stays a warning: "prefer omitting" is a judgement,
    an unconditional guarantee is not.
  - **[REGRESSION] `check_hard_specs` used `re.search` and reported one hit per file.**
    Article 04 showed one Celsius warning while carrying three. The true count was 15, not
    5. Use `re.finditer` for any rule that can legitimately fire more than once — a silent
    undercount reads as "nearly clean".
  - Figures that are **general planning advice to the reader** (floor area per guest,
    kitchen-to-table distance, height off the ground) are not commitments about what CKM
    supplies and are deliberately kept. Do not write a blanket `ម៉ែត្រ` rule; it matches
    `ទែម៉ូម៉ែត្រ` ("thermometer").
- Forbidden topics: tipping, leftover packing, bargaining or cheapness framing. FAQs stay
  on elder care, service rhythm, ingredient freshness and venue coordination.

## 12. Content consistency

**[REGRESSION]** The same fact was stated three different ways across the site: abalone
broth simmer time (`៨ ទៅ ៨៦ ម៉ោង` — a corrupted number — vs `១២ ទៅ ២៤` vs `៨ ដល់ ១២`),
booking lead time (`៦ ទៅ ៨ ខែ` vs `៤ ទៅ ៦ សប្តាហ៍` vs `២ ទៅ ៣ ខែ`), and room-temperature
holding (article 06 said 3 hours, article 04 said 2). Before stating a fact, grep for it.

- Booking lead time: the site no longer states one. If it ever does, it is
  **`២ ទៅ ៤ សប្តាហ៍`** with an invitation to confirm the date.
- Simmer times and course positions vary by ingredient size and family custom. Say so;
  do not invent a fixed number.
- Dish names must match `src/data/homeData.ts` exactly. Lotus-leaf rice is
  **`បាយខ្ចប់ស្លឹកឈូក`** — `ខ្ចប់` means "to wrap" and is the root of `កញ្ចប់`; `ខ្ទប់` is
  not the word and was live on the homepage.
- **[REGRESSION] A dish name is copied letter by letter from the owner's original
  advertisement, never from a redrawn picture.** The captions of the redrawn copies (§6) had
  been typed again, so names checked against them on the morning of 2026-12-25 were still
  wrong. Read against the originals the same day, nine of the fifteen names on the live
  homepage changed, for example `ត្រីហឹរឡប់ពង` to `ត្រីហ្វីឡេបំពង` (07) and
  `បង្កងបំពងគ្រាប់ធញ្ញជាតិ` to `បង្គារបំពងគ្រាប់ឪឡឹក` (04).
  - The names and the two menu cards keep his spelling (`បង្គារ`, `ចំហ៊ុយ`, `ប៉ាវហ៊ឺ`), which
    others use as well. Sentences use the dictionary spelling: `បង្គា`, `ចំហុយ`, and `ជីរ` for the
    herb, because `ជី` is fertilizer.
  - Dish 03 ends in `អង្គការ`: that is on his card of 2025 and is the dictionary word. The
    advertisement has `អង្ការ`. `សម្ជូរ` on the card of 2024 is a common spelling and stays.
  - What he takes orders for at `សែនក្បាលទឹក` is `ហ៊ឺកឹង`, as on his posters and in the posts of
    others. The homepage had it without the sign above the first letter until 2026-12-25.
  - `check_content.py` catches the old spellings of 03 and 09, and `ជី` for the herb, but not
    the other old names. `devops/pulse_seeds.json` and the queued Facebook posts still carry
    them; correct a post before publishing it.
- The bakery is `ហាងនំ តាំង ហួត` (`陳發餅家` on its sign). Its first number is 070 677 710, the
  one in its Facebook introduction; 012 677 710 is on the sign. `ត្រចៀកកាំ` on its poster is
  bird's nest, not a cake, and the two sizes belong to the four fillings it announced, not to
  winter melon.
- **Festival dates: do not take them from JavaScript's `Intl` Chinese calendar.** In Node it
  gave the wrong Chinese New Year for 2027 and 2030 (2026-12-25). The dates on the bakery page
  were worked out from the new moons in Beijing time and run to 22 September 2029; add the next
  years before then.
- **[REGRESSION] The Mid-Autumn festival is `បុណ្យសែនព្រះខែ`** (also `បុណ្យសែនលោកខែ`). The
  bakery page said `បុណ្យភ្ជុំខែ`, which no search result uses. Khmer Wikipedia, two
  newspapers and the bakery's own poster (Facebook cover, January 2022) settled it on
  2026-12-25. That poster lists what the shop sells, in its words; check bakery copy there.
- **[REGRESSION] A translation model is not a source for a Khmer dish name.** Google
  Translate and Gemini both render `ត្រីតុកកែ` as marble goby, and their agreement was
  taken as confirmation; two pulse seeds were deleted on that basis and had to be
  restored. The two are not independent — overlapping training corpora make one shared
  error read as two. Google **Images** settled it in a single search: every result is
  grouper, which is what the owner says it is and what the menu sells.
  `ត្រីដំរី` ("elephant fish") is the marble goby, and appears nowhere here. §0's rule
  covers facts as well as code: verify with a different *kind* of mechanism, not with a
  second text model. For a dish name that means image search, or the owner.
  - The same goes for a review by a model. Claude Fable read both pages on 2026-12-25 and
    caught real mistakes, but it also called `សម្ជូរ` one (6,850 results on Google) and
    proposed `អត់ឆ្អន់`, which has 1. Look a correction up before using it. Asking the same
    model again is no check: Gemini proposed `ដុតគោម` for lighting a lantern and, shown the
    change, preferred the old wording.
- **Words about eating, settled by usage on 2026-12-25**: tired of a food is `ទ្រលាន់`
  (`ធុញទ្រាន់` is boredom); main courses are `មុខម្ហូបចម្បង`; food smells `ឈ្ងុយ` (`ក្រអូប` is
  said of perfume and flowers, and is part of the name of the herb `ជីរក្រអូប`); to eat
  vegetarian is `ហូបបួស`; to avoid or react to a food is `តម` or `ប្រតិកម្មជាមួយអាហារ`.

## 13. Khmer text integrity

**[REGRESSION]** Thai, Chinese, Japanese and Devanagari characters shipped inside Khmer
words — `หัวใจ`, `วัฒนธรรม`, `環境的控制與使用醬料調配提升風味`, a Devanagari `।` standing in
for `។`, and `ควរ` for `គួរ` inside an H3. Hanuman cannot render any of them, so they
reach Khmer readers as tofu boxes. `ដើមីបី` (for `ដើម្បី`) appeared 16 times, including in
a meta description that renders in the Google result.

- Khmer copy contains Khmer, Latin and Khmer numerals only.
- `devops/check_content.py` fails the build on any Thai / Devanagari / CJK / Kana
  codepoint in the copy listed in §2, and `make_fb_posts.py` applies the same check to Facebook posts.
- Anything that generates Khmer text rejects output containing foreign script; it never
  strips the characters. Removing a Chinese word from the middle of a sentence leaves broken
  Khmer grammar.
- Watch for doubled words (`លោកលោកអ្នក` shipped five times, once in an H2).
- **[REGRESSION] Browsers cut a Khmer word that they do not know.** They find line breaks with
  a dictionary. Until 2026-12-25 phones showed `ម៉ែ|ត្រការ៉េ`, `ចំ|ហ៊ុយ` and `អាឡែ|ស៊ី` on two
  lines. `keepWhole` in `index.astro`, `.whole` and Tailwind's `whitespace-nowrap` hold such
  words together. Run new copy through `new Intl.Segmenter('km', { granularity: 'word' })` and
  look for pieces that are not words. `text-wrap: balance` is no cure: on the headings of the
  legal pages it cut `រូប|ភាព`.

## 14. Articles removed on 2026-12-25; titles, descriptions and schema

The site had 15 Khmer articles under `/blog/`. On 2026-12-25 the owner's representative asked
for them and their generated pictures to be put away, and for the homepage to become a
landing page that carries the content worth finding. The rules the articles ran under are in
git: `git show af631be:.agents/AGENTS.md`, section 14.

- **What it costs, measured before the change.** 2026-09-25 to 12-23, all countries: the
  articles took 24 of 47 clicks, but in the last 28 days 6 of 15, all six on article 01 (the
  8-course menu). Eight of the fifteen had no click in 90 days. The menu content is on the
  homepage as `#menu` and the old URL redirects there. That is the best chance of keeping
  those clicks, not a guarantee.
- **Redirect only what the homepage covers.** Articles 01, 05, 06, 07, 10, 11, 13, 14, 15 and
  the listing go to the homepage. 02, 03, 04, 08, 09 and 12 return 404 on purpose (§15 has
  the reason). Search Console will list them under "Not found (404)" for months; that is not
  a finding. Keep the redirects for at least a year.
- **Where the text went.** `devops/articles_archive/`: the 15 Markdown files, which
  `make_fb_posts.py` still reads, and the pictures. The routes, components and article tools
  are in git at `af631be`. Do not bring an article back without the owner asking: several
  make promises §11 now forbids.
- **The copy is data.** `src/data/landingData.ts` holds the homepage's two printed menus, menu stages,
  occasions, the owner's latest Facebook posts, checklist, table guide and FAQ. The
  bakery's copy is in the frontmatter of `MooncakePage.astro`. Each page and its JSON-LD render
  from the same data, so they cannot disagree. `public/_redirects` points at section ids in
  `index.astro` and `landingData.ts`: rename them together. After an edit, run
  `python devops/generate_llms_txt.py`, which reads both.
- **Both pages were made longer the same day, at the representative's request**: the bakery page
  went from about 1,100 to 3,700 Khmer characters, the homepage from 4,000 to 7,700. The
  additions answer what a reader wants to know before calling: two real menus, how many tables,
  festival dates, how to set the offering table. §18 still holds: demand is the ceiling, and
  length does not create searches.

Rules for what a search result shows:

- **[REGRESSION] Title ≤ 60 units, description ≤ 155 units, measured in rendered width, never
  in `len()`.** `check_content.py` measures `const title` / `const description` in
  `src/pages/**/*.astro` and `seoTitle` / `seoDesc` in `MooncakePage.astro`. A title computed
  at render time is skipped, so keep them plain strings and check `dist/` HTML.
  **Do not "simplify" this to a character count.** Measured 2026-08-16: a Khmer base
  consonant is 1.6–2.0× a Latin character, but 22 of the 128 Khmer codepoints have *zero*
  advance width and a subscript after COENG costs 0.113 instead of 1.6–2.0. The errors
  nearly cancel, so `len()` looks right while being ±11% wrong per string. The
  per-codepoint table came from a browser (`devops/build_width_table.cjs`).
- **[REGRESSION] Truncate Khmer on cluster boundaries, never on a codepoint index.**
  `Layout.astro` used `slice(0, 152)` for the meta description; 9.1% of cut points split a
  base consonant from its COENG and shipped a dotted circle to the Google snippet. Use
  `truncateKhmer`. It is a safety net that counts codepoints, NOT the budget: sixteen pages
  once passed it and were still truncated by Google.
- **[REGRESSION] Do not append a brand suffix to a title.** `" - CKM"` cost 7.4 units and
  pushed six pages past the budget by itself; Google cut the headline, not the suffix.
- `make_fb_posts.py` **imports** `display_width` and the text checks from
  `check_content.py` — one measured table, two consumers. Do not copy the table.
- **[REGRESSION] Never stamp a date on deploy.** A missing `date:` once fell back to
  `new Date()`, so every deploy re-dated 14 evergreen articles as published that day — a
  textbook date-manipulation signal.
- **[REGRESSION] Before deleting a field or file on this file's authority, search the code
  for its readers.** This file once said a field "is read by nothing" while a page used it.
- Keep heading line-height loose: Khmer diacritics (`ើ ឹ ី`) collide with the line above.

## 15. Pulse — removed from the site on 2026-12-23. Do not rebuild it.

`/pulse/` was a section of short Khmer commentaries written by a Gemini pipeline from
2026-08-08, frozen on 2026-08-23 with 37 entries. The owner approved removing it on
2026-12-23. The rules it ran under are in git:
`git show 8ed28cf:.agents/AGENTS.md`, section 15.

- **Why.** From 2026-07-01 to 2026-12-21, all countries, the section took 7 clicks from 667
  impressions, on queries such as pickled daikon, amok and roast pork png; none was about
  catering. It was still 41 of the 63 URLs in the sitemap. Google's core update
  documentation says that removing sections made for search engines first can help the rest
  of a site. It promises nothing, and neither does this file.
- **Every `/pulse/` URL returns 404, on purpose.** Do not redirect them: Google's site-move
  documentation warns that many old URLs pointing at one irrelevant page might be treated as
  soft 404s. Do not block them in `robots.txt` either: Google has to fetch a URL to see the
  404. Search Console will list them under "Not found (404)" for months; that is not a
  finding.
- **What was kept, and who reads it.** `devops/Pulse/archive/` holds `pulseData.json` (37
  entries) and the 37 share cards, both read by `devops/Pulse/ckm_pdf_generator.py` for the
  owner's internal briefing, plus 11 AI illustrations that nothing referenced.
  `devops/pulse_seeds.json` (66 banquet topics) is read by `devops/make_fb_posts.py`.
  `devops/Pulse/` is that briefing tool; it was never part of the website.
- **What went.** The routes, `CateringPulse.astro`, `PhotoCredit.astro`, `khmerDate.ts`, the
  daily workflow, `fetch_catering_pulse.py`, `render_pulse_card.py` with `devops/fonts/`,
  `takedown.py`, `check_pulse_health.py`, `check_pulse_indexation.py`, the pulse rules in
  `check_content.py` and 200 redirect rules. `8ed28cf` is the last commit that has them.

Lessons that outlive the section, each from a defect that shipped:

- **Demand sets the ceiling, so measure it before building a content stream.** §18 puts the
  relevant Khmer searches at roughly 100 a month; no number of pages raises that. The same
  mechanism earned 3,833 impressions on the sister project, whose market has the demand.
- **[REGRESSION] Index only what changed, and only once it is live.** The order is commit,
  live page, Cloudflare purge, IndexNow, Search Console. Resubmitting unchanged URLs every day
  shipped twice: once through `if: always()` on the indexing step, once through a
  `workflow_run` trigger that fires on any successful run, including one that published
  nothing. `publish.yml` now runs on a content push or by hand, waits 240 seconds for the
  build, and calls `notify_indexing.py --changed`, which derives the URLs from the last
  commit only.
- **[REGRESSION] A failure that cannot turn a run red will not be noticed.** Fourteen
  distinct paths once ended in a green run with nothing published, and the Cloudflare purge
  failed silently on every run. `notify_indexing.py` returns a status from each of its three
  steps and exits non-zero if any failed; keep it that way.
- **[REGRESSION] URLs are permanent.** Ids and slugs were once derived from list position, so
  adding one entry rewrote 20 URLs and the previous day's pages returned 404 while the new
  ones were being submitted.
- **An instruction in a prompt is a request; only a gate is a standard.** The generator was
  asked for four subheadings and, unchecked, delivered them in one entry of six. A retry must
  also name what actually failed: one run was rejected three times for missing subheadings
  and told three times to fix characters that were correct.
- **Do not publish reworded or translated feeds at scale.** Google's scaled content abuse
  policy names "synonymizing, translating or other obfuscation techniques".

## 16. Secrets

**The agent is responsible for not exposing secrets. The user should never have to think
about it.** Assume the user will say "the token is in `.env`" and nothing more — take that
to mean `devops/.env`, and never ask them to paste a value.

**There is no `.env` at the repository root** (`grep '^X=' .env` there returns
"No such file or directory"). The local credential file is `devops/.env`, split out of the
shared central DevOps credential file on 2026-08-30. Every path in this section is written
against that location; earlier text that said a bare `.env` has been rewritten to it, while
the incidents themselves are unchanged.

### Reading a secret

Pipe it into an environment variable. It must never reach stdout.

```bash
export GH_TOKEN=$(grep '^GITHUB_PAT=' devops/.env | cut -d= -f2- | tr -d '\r\n"')
curl -H "Authorization: Bearer $GH_TOKEN" https://api.github.com/...
```

### **[REGRESSION] Mask before printing anything that can carry a credential**

A live `ghp_…` PAT was embedded in the git remote URL. A plain `git remote -v` printed it
in full into the transcript. The user had not pasted anything — the leak came entirely
from an unmasked diagnostic command.

Commands that require masking, always:

| Instead of | Use |
| :--- | :--- |
| `git remote -v` | `git remote -v \| sed 's#//[^@]*@#//<hidden>@#'` |
| `git config -l` | `git config -l \| sed 's/=.*token.*/=<hidden>/I'` |
| `cat devops/.env` | `sed 's/=.*/=<hidden>/' devops/.env` |
| `env` / `printenv` | never dump wholesale; read one named variable |

Before running any command that prints a URL, a config file, or an environment, ask
whether it could contain a credential. If it could, mask it.

### Storage

The rule used to read "one secret, one home", immediately followed by "Local: `devops/.env`.
CI: GitHub Actions secrets" — two homes. That was self-contradictory and is replaced by:

> **A credential lives only where it is genuinely needed, with only the power it needs
> there. Everywhere else, it must not exist.**

Two consequences, applied in order:

1. **Delete unnecessary copies.** A copy that nothing reads is pure risk at zero benefit.
   This is what the original rule was reaching for: the leaked PAT was in `devops/.env` *and*
   `.git/config` on the same machine for the same purpose, and the redundant one leaked.
2. **Downgrade the necessary ones.** A copy that cannot be deleted should be able to do
   as little as possible. Splitting a credential in two is worthless unless the second is
   strictly weaker — the point is least privilege, not the split.

The gain from (2) is not fewer copies, it is: a lower damage ceiling if one leaks,
revocation that does not break the other environment (so it actually happens promptly),
and knowing which environment leaked when a key is abused.

**"Not currently in use" and "not needed" are the same risk.** A credential that is used
a few times a year should be created when needed, given an expiry, and revoked after —
not parked in `devops/.env` between uses.

### Which copies are justified — audit, do not assume

Run this before claiming any credential is needed:

```bash
grep -rhoE "os\.(getenv|environ(\.get)?)\(\s*[\"'][A-Z_0-9]+[\"']" devops/ src/
grep -rhoE "(process\.env|import\.meta\.env)\.[A-Z_0-9]+" src/ devops/
grep -rhoE "secrets\.[A-Z_0-9]+" .github/workflows/
```

Audited 2026-08-14:

| Credential | Read by | Home |
| :--- | :--- | :--- |
| `CLOUDFLARE_API_TOKEN` | CI: `notify_indexing.py` (purge only). Local: `apply_cf_settings.py`, `cloudflare_audit.js` | CI + local `devops/.env` (key verified present 2026-08-30). The CI copy is scoped to **Cache Purge**; establish what the local copy can do with the token-verify call below before using it |
| `GEMINI_API_KEY` | **nothing** since 2026-12-23. Its readers, the pulse generator and the `gemini` job of `verify_credentials.yml`, were removed (§15) | **Gone.** The owner deleted the key itself by 2026-11-14 and the repository secret on 2026-12-23; `gh secret list` no longer shows it (checked 2026-12-25) |
| `GSC_SERVICE_ACCOUNT_JSON` | CI, written transiently to `google_service_account.json` and deleted in the same step | GitHub Actions secrets |
| `google_service_account.json` | Local: `gsc_query_report.py` | Local only. Should be a **read-only** (`webmasters.readonly`) service account, separate from the CI one that can submit indexing |
| `GSC_GA4_SERVICE_ACCOUNT_EMAIL` | **nothing** — re-audited 2026-08-17. Both readers (`generate_analytics_report.py`, `gsc_ga4_audit.js`) were deleted in `6292696`; `git grep` outside `*.md` returns zero hits | **Delete.** Not a secret — an email address — but a variable nothing reads is a variable nobody maintains |
| `GSC_API_KEY` | **nothing** | **Delete.** GSC authenticates by service account, not API key |
| `GITHUB_PAT` | **nothing** | **Never store.** CI uses `secrets.GITHUB_TOKEN`; local pushes use the OS credential manager |

### Google Cloud project surface

The project `just-turbine-503117-k9` exists for one purpose. The tracked code calls one
Google API, Search Console — verified 2026-12-23 with the command below. The Gemini API was
the second until the pulse section was removed (§15).

**[REGRESSION] The account this paragraph used to name — `gsc-and-ga4@just-turbine-…` —
no longer exists.** It was deleted on 2026-08-15 over a leak concern and replaced by two,
split by privilege. A rule file that names a deleted account is the "confidently wrong
rule" section 0 warns about, so the current pair is written down here instead:

| Account | Scope | Used by |
| :--- | :--- | :--- |
| `ckm-indexing@just-turbine-503117-k9` | `auth/webmasters` (write) | CI only, via `SEARCH_CONSOLE_SA_JSON`, to resubmit the sitemap |
| `ckm-analytics@just-turbine-503117-k9` | `webmasters.readonly` + `analytics.readonly` | local `google_service_account.json`, for `gsc_query_report.py` |

This satisfies the split the table above asks for: the local key is read-only and cannot
submit indexing. Verified 2026-08-16 — the local key resubmitting a sitemap returns 403,
while `gsc_query_report.py` returns live data.

```bash
git grep -hoE "https://[a-z0-9.-]*googleapis\.com/[a-zA-Z0-9/._-]*" -- devops | sort -u
#   https://www.googleapis.com/webmasters/v3/…          -> Search Console
#   https://www.googleapis.com/auth/webmasters…         -> its two OAuth scopes
```

**Grade by damage, not by usage.** "Nothing calls it" is a weak reason on its own — the
question is what a leaked key could do through that API. Disabling something harmless is
churn, and worse, it dilutes the recommendations that matter:

| Tier | Examples | Worst case if a key leaks | Action |
| :--- | :--- | :--- | :--- |
| **Billable / storage** | BigQuery (×7), Cloud SQL, Cloud Storage (×3) | Someone else's compute and file hosting on your invoice | **Disable** |
| Read-only, not billable | Google Analytics Data / Admin API | Someone reads your traffic numbers | Either state is fine — not a security decision |
| Infrastructure | Service Usage, Service Management, Telemetry, Logging, Monitoring, Trace | Nothing | **Keep.** Disabling Service Usage can lock you out of the enable/disable controls themselves |
| In use | Google Search Console API (56 requests) | — | **Keep** — the only API anything here calls |

State as of 2026-08-14: everything in the billable tier is disabled, along with Analytics
Hub, Dataplex, Dataform and Datastore. The GA4 pair is also disabled, which was optional.

Disabling an API does **not** revoke IAM roles; the service account's roles are still the
primary control. It is a cheap second layer for the billable tier and close to pointless
for the rest. Re-enabling is one click.

- **[REGRESSION] A scoped token is not automatically a small one.** The single
  `CLOUDFLARE_API_TOKEN` also carried `PUT /rulesets/phases/…/entrypoint`, i.e. the power
  to rewrite the zone's entire WAF, rate-limit and cache rulesets — while CI used it only
  to purge cache. Verify what a token can do, not just that it is scoped:

  ```bash
  export CF_TOKEN=$(grep '^CLOUDFLARE_API_TOKEN=' devops/.env | cut -d= -f2- | tr -d '\r\n"')
  curl -s https://api.cloudflare.com/client/v4/user/tokens/verify \
    -H "Authorization: Bearer $CF_TOKEN"
  ```

- **[REGRESSION] `devops/apply_cf_settings.py` replaces rulesets, it does not add to
  them.** Each `put_ruleset_phase()` is a `PUT` on the phase entrypoint, and each phase in
  that file holds exactly one rule. Running it silently deletes every rule added through
  the dashboard since it was last edited. Change Cloudflare settings in the dashboard;
  treat that file as a record of intent, not a tool.
- The repository is **public**. `devops/.env` and `google_service_account.json` are gitignored and
  have never been committed (verified across all refs, 2026-08-14). No workflow uses
  `pull_request` or `pull_request_target`, so fork PRs cannot reach the secrets — do not
  add such a trigger.
- **GitHub Actions secrets are write-only and cannot be read back**, not by the API, the
  `gh` CLI, or an agent. To use a CI-only secret, move the *work* into a workflow; there is
  no way to move the *value* out.
- Anyone who can push a workflow to this repo can exfiltrate every secret in it (masking
  only matches the raw string; base64 defeats it). Repo write access **is** secret access.
- Never write a live token into `WORKLOG.md`, this file, or any tracked file.
  `devops/check_content.py` scans for common credential patterns and fails on a hit.

### If a secret is exposed anyway

Say so immediately and plainly, establish the blast radius before advising
(tracked files? git history? remote?), then clean every local copy. Revoking and issuing
credentials is the user's action — never do it for them, and never enter credentials.

## 17. Formatting

- Break Khmer paragraphs at sensible lengths; single lines beyond ~300 multi-byte
  characters stall editor word-wrap engines.
- Markdown tables must use explicit alignment delimiters (`| :--- |`) — linters can
  backtrack catastrophically on multi-byte cells without them.
- Blank line before and after every heading, list and fenced block. No consecutive blank
  lines. Exactly one trailing newline.

## 18. Search demand — measured, not assumed

**Read this before proposing any SEO work.** Every number below was pulled live on
2026-08-14 and is reproducible:

```bash
python devops/gsc_query_report.py --days 90
```

- **`devops/gsc_query_report.py` is the only trustworthy analytics script.** It exits
  non-zero on an API failure, so a caller can never mistake a placeholder for a
  measurement. Raw output lands in `devops/reports/gsc_search_queries.json`.
- **[REGRESSION] Never rebuild `devops/generate_analytics_report.py`.** The script was
  deleted in `6292696` ("delete the fabricated analytics scripts and their output") and
  verified gone on 2026-08-17; this rule records *why*, so nobody writes it again. It fell
  back to hardcoded numbers (`35` clicks / `1369` impressions / `2.56%` / `6.43`) that were
  indistinguishable from live output in the file it wrote, and its "關鍵字亮點" section was
  hardcoded prose **not** derived from the data it had just fetched. It called
  rank-1-with-zero-clicks a success. Any replacement must exit non-zero on API failure
  rather than degrade to a plausible-looking placeholder.
- **Always filter to `country = khm`.** Taiwan and US rows are the owner's own team and
  crawlers. Unfiltered totals overstate reach by roughly 25%.
  - **[REGRESSION] Except per page: the khm-filtered page table is partial.** Measured
    2026-11-14 over 2026-08-15 → 2026-11-12: khm with no dimension is 38 clicks / 2,473
    impressions, but `dimensions=["page"]` with the khm filter returns 17 rows summing
    to 8 / 820 (33% of impressions, 21% of clicks). `["country","page"]` unfiltered and
    `aggregationType: "byPage"` return the same 17 rows; the all-countries page table
    is 83 rows, 47 / 2,973. The cause is not established. `gsc_query_report.py` prints
    the coverage under that table and warns below 80%; for per-page judgement use the
    all-countries page table and state Cambodia's share of all impressions (88.1% in
    that window). The khm query table is partial as well (778 / 2,473); that one is
    Search Console withholding anonymised queries, which is known behaviour.

### [REGRESSION] The analytics tag is not in this repository — verify it in a browser

**The transferable rule, and the one that caught the change below: front-end injection
must be verified in a real browser.** Cloudflare injects at the edge, so `git grep` finds
nothing (the tag was never in the source) *and* `curl` finds nothing (injection is skipped
for non-browser user agents). Two independent negatives, both wrong, both easy to mistake
for "this site has no analytics". Load the page in a browser and read `window` and
`document.cookie`.

**What is true as of 2026-08-22: Cloudflare Web Analytics only.** The owner switched
Cloudflare Zaraz and its GA4 tool off in the dashboard that day, across all four of their
sites. Verified the same day in a real browser on `ckmkh.com`:

| Check | Result |
| :--- | :--- |
| `window.zaraz` | `undefined` |
| `window.dataLayer` | `undefined` |
| `document.cookie` | empty |
| third-party scripts | `static.cloudflareinsights.com/beacon.min.js`, and nothing else |

Consequences that other rules depend on:

- **Measurement is cookieless and stores nothing on the visitor's device**, so no consent
  banner is required. `src/pages/privacy.astro` was corrected the same day to say so; it
  had described a consent banner that has never existed in this repo. If anything is ever
  added that does set a cookie, that page stops being true.
- **No GA4 collection after 2026-08-22.** The property (`534450350`) and the
  `ckm-analytics@` reader still exist and whatever they hold ends on that date; it does
  not grow. Whether the Data API still answers is a separate question — §16 records the
  GA4 API pair as disabled in the Google Cloud project since 2026-08-14 — so check before
  claiming either way. Either way, do not present GA4 output as current traffic.
- **Do not "fix" the missing tag by adding `gtag.js` to `Layout.astro`.** GA4 was removed
  deliberately; re-adding it by hand would reinstate the tool the owner turned off, put
  back the cookie the privacy page now says is absent, and ship a payload larger than the
  19 KB §4 rejected Lenis over. Analytics on this site is a dashboard decision, not a
  `Layout.astro` edit.

### Frozen GA4-era baseline — 90 days to 2026-08-14

The reference point for whether distribution work is doing anything. 150 sessions,
102 users, 1,322 page views. **This table is history, not a live report** — GA4 stopped
collecting on 2026-08-22 (above), so it can never be extended and there is no "same
measurement, later" to compare against. Cloudflare Web Analytics does not model sessions
and users the way GA4 did, so a number taken from it is not a continuation of this series.
Treat 2026-08-22 as a hard break: keep the table for what it establishes about the
starting point, and state the source and date of any later figure rather than setting it
beside these.

| Channel | Sessions | | Country | Sessions |
| :--- | ---: | :--- | :--- | ---: |
| Direct | 87 | | Taiwan (the team) | 50 |
| Organic Search | 61 | | **Cambodia** | **47** |
| Referral | 2 | | United States (crawlers) | 35 |
| **Social** | **0** | | everything else | 18 |

- **Facebook referral is zero.** Not small — none.
- **Direct is 58% and unattributable.** Telegram strips the referrer, so Telegram clicks
  land here alongside the team's own visits. Tag every posted link with
  `?utm_source=facebook|telegram&utm_medium=social&utm_campaign=<date-or-topic>` from the
  first post — traffic that arrives untagged can never be separated retroactively.
- **8.8 page views per session is not human behaviour** for a catering enquiry. After the
  team's own visits and crawlers, the count of real prospects is single digits, not 47.
  Treat that as calibration, not failure: the site is not underperforming, it is unknown.

**Behavioural metrics were never worth reading here, which is most of why losing GA4
costs little.** Engagement time, bounce rate and scroll depth are *distributions* and need
a sample; most articles take 0 clicks per quarter, so those numbers describe the one
visitor, not the page. Revisit that argument somewhere north of 1,000 sessions per month;
the site is at roughly 15. The one thing that does stay meaningful at any volume is
discrete events — how many people tapped the phone or Facebook button — and the current
setup does not report them. Nothing was lost, because they were never instrumented; but
do not claim conversion data the site does not collect, and if the owner ever wants it,
weigh it against the cookieless, banner-free position just gained.

### Measured demand, Cambodia only, 2026-05-15 → 2026-08-12

| Query | Impressions | Clicks | Position | Verdict |
| :--- | ---: | ---: | ---: | :--- |
| `ម្ហូបការ` | 240 | 11 | 3.95 | The only term with real buying intent and clicks |
| `ចុងភៅ` | 153 | 0 | 7.59 | Image intent — do not target |
| `រូបចុងភៅ` | 68 | 0 | 6.46 | Image intent — do not target |
| `មុខម្ហូបការ` | 60 | 2 | 5.23 | Secondary, real |
| `ម៉ឺនុយ` | 48 | 0 | 5.52 | Generic-term intent mismatch — do not target |
| `catering service in phnom penh` | 31 | 0 | **1.00** | Rank 1, zero clicks — local pack owns the fold |

- **The `ចុងភៅ` cluster is a trap.** `ចុងភៅ` + `រូបចុងភៅ` + `រូបភាពចុងភៅ` + `logo ចុងភៅ`
  total ~240 impressions and **0 clicks**. Those searchers want chef photos and logo
  assets, not catering. The cluster also collapsed to 5 impressions in the last 28 days.
- **`ម៉ឺនុយ` is not a catering query.** `/blog/01-traditional-8-course-wedding-menu/`
  has an exactly-matching title (`ម៉ឺនុយម្ហូបការ ៨ មុខ…`), ranks 5.52, and took 0 clicks
  from 48 impressions. A perfect keyword match that never gets clicked is an intent
  mismatch, not an optimisation problem.
- **Coverage is not the constraint.** Do not propose "more content" as an SEO fix; the
  articles were taken off the site on 2026-12-25 (§14), so the figures below are history. Measured 2026-11-14 over 2026-08-15 →
  2026-11-12 in the all-countries page table: the 15 articles took 1,212 impressions and
  20 clicks combined, and two carry most of it (`/blog/07-…` 534 / 8, `/blog/01-…`
  236 / 5). The median article took 19 impressions and 13 of 15 took under 100. The
  homepage alone took 950 / 19.
  **[REGRESSION] This line said "~150 impressions per 90 days combined" and "~10
  impressions per quarter" for a sixteenth article, and a 2026-09 worklog entry said
  ~120 and 1 click.** Both were read from the khm-filtered page table, which holds about
  a third of Cambodia's impressions (bullet above). Neither table gives the Cambodian
  article total: the khm-filtered table shows 250 / 2 and undercounts, the all-countries
  table includes other countries and overcounts, so it lies between the two.
- **Rankings are a smaller constraint than demand.** `ម្ហូបការ` sat at position 2.66 over the
  28 days to 2026-08-12 and at 5.99 over the 90 days to 2026-12-21 (see December below). The
  ceiling on this channel is still total demand — roughly 300 commercial impressions per 90
  days — not placement.
- **[REGRESSION] Non-Cambodian clicks are not signal.** A prior report highlighted
  `/blog/07-housewarming-catering-setup/` at "20% CTR". Filtered to Cambodia that page is
  1 impression and 0 clicks; the clicks came from Taiwan, i.e. the team itself.

### December 2026 — two core updates, and Google Images measured for the first time

Measured 2026-12-23. The full tables are in `Docs/SEO_MONTHLY_CHECKUP.md` §4c.

- **`ម្ហូបការ` slipped from 4.51 to 7.31** on the homepage in Cambodia, comparing the 35 days
  before and after 2026-11-16; clicks went from 3 to 0. Google's core updates ran from 11-10
  to 11-24 and from 12-02 to 12-18. `src/content` had no commit after 2026-10-08, and the
  articles other than 01 still lost 80% of their impressions, so a change of ours is the
  unlikely explanation. The timing fits a core update; nothing proves it.
- **A position is not the number of sites ahead.** Search Console gives image packs, AI
  Overviews and maps positions of their own. Looked at from a Phnom Penh address on the same
  day, the homepage was the second website in the desktop results for `ម្ហូបការ`.
- **[REGRESSION] Google Images is a separate report, and it had never been pulled.** The API
  answers for web search unless the request says `"type": "image"`. Cambodia, 90 days to
  2026-12-21: 1,987 impressions, 2 clicks, average position 52, beside 2,342 impressions in
  web search. `gsc_query_report.py` prints it since 2026-12-23. Never add the two together.

### Homepage title and description

`const title` and `const description` in `src/pages/index.astro`. Rewritten 2026-08-14 from
measured data and again on 2026-12-25 — do not "optimise" it back:

- **Keyword first, brand last**, so truncation eats the brand, not the term. It used to open
  with `ចេង គួងម៉េង (CKM)`, spending the most valuable characters on a name nobody searches.
  Now `សេវាកម្មម្ហូបការ ភ្នំពេញ | មុខម្ហូបការ | ចេង គួងម៉េង (CKM)`, 57.2 units.
- **`មុខម្ហូបការ` replaced `៦០ ឆ្នាំ` on 2026-12-25.** In the 90 days to 12-23 that query had
  127 impressions and 4 clicks, the best rate of any, and three of the four went to article
  01, which the homepage has now absorbed.
- **`ចុងភៅ` is not in the title on purpose.** See the cluster note above.
- **The description names the occasions and nothing the owner has not said himself** (§11).
  151.4 units. The one before promised venue set-up and the provinces.
- `title` also feeds `og:title` and the breadcrumb JSON-LD, so it is the Facebook share
  headline too. Changing it changes both.

## 19. External backlinks — dropped, and why

**Decision, 2026-08-14: this site does not pursue backlinks. Do not restart it, and do not
propose it as an SEO fix.** `.agents/skills/ckm_backlink_writer/SKILL.md` and
`Docs/backlink_ledger.md` were deleted; the three ledger entries were all 待發佈 with no
live URL, so nothing was sunk. The reasoning is recorded here so it is not re-derived.

Four independent reasons, any one of which is sufficient:

1. **There was no ranking gap for a link to close.** `ម្ហូបការ` sat at position 2.66 over the
   28 days before this decision. It has slipped since (§18, December 2026), so this reason
   is weaker than it was; the other three stand on their own.
2. **Demand caps the channel, not placement.** Roughly 300 commercial impressions per 90
   days in Khmer search. Perfect rankings across every term is on the order of 50 clicks a
   quarter. No amount of link building creates searches that nobody performs.
3. **The links carry no signal.** Medium and Substack are understood to mark outbound
   links `rel="nofollow"`, and `*.blogspot.com` carries near-zero authority. The nofollow
   claim was **not verified from source** — both platforms blocked a scripted fetch — so
   treat it as unconfirmed, which is itself a reason not to build a plan on it.
4. **No distribution value either.** Neither platform has meaningful Cambodian readership.
   Khmer content posted there is read by nobody, so it does not even work as marketing
   independent of SEO.

**[REGRESSION] Verify a keyword against `gsc_query_report.py` before targeting it.** Ledger
entry 002 targeted `ចុងភៅនៅភ្នំពេញ`, recorded in `WORKLOG.md` as a "GSC/Bing high-impression
query". Measured: **1 impression in 90 days**, and its parent term is the zero-click image
cluster in §18. The whole plan rested on a number nobody had checked.

### When the tactic would be right — for a different project

The technique is not universally worthless; it was wrong *here*. Posting to Medium or
Substack works when the audience genuinely reads those platforms — English-language B2B,
SaaS, developer tooling. The value then comes from readers seeing the piece, not from the
link passing authority. If a future project has that audience, apply that reasoning rather
than resurrecting the deleted skill.

### What reaches this market instead

- **Google Business Profile.** Reviews are local SEO's equivalent of links, and GBP is what
  wins the local pack currently absorbing the rank-1, zero-click
  `catering service in phnom penh` result.
- **Facebook.** Referral is **0** (§18 baseline). This is the largest gap and the one that
  does not depend on Google at all. Tag every posted link with UTM parameters from the
  first post — untagged traffic lands in Direct and can never be separated afterwards.
- **Telegram.** The site's buttons pointed there until 2026-12-25; they lead to phone and
  Facebook now (§11). Nothing circulates on it.

## 20. Communication

**Moved to the global rule file on 2026-08-17.** This section said: ground every diagnosis
in a file, a line, a measurement or a log rather than in plausibility; state what was
verified and what was assumed; say so when a check was not run; report failures plainly,
including your own. All four are now in `~/.agents/GLOBAL.md` §2 (誠實) and §3 (驗證優先
於推理), which every agent tool loads from its own global config path. Keeping a second
copy here only creates a place for the two to drift apart.

§0's "verify with a different mechanism than the one that made the change" was promoted
to the global file in the same pass — it generalises beyond this project, and the incident
it cites happened on Sunder.

## 21. Facebook Page — zero-link Khmer image-and-copy programme

**Stopped by the owner's representative on 2026-12-25.** The queued drafts stay where they are:
do not publish, correct or bring them up unless asked. The rules below apply if it starts again.

Decision 2026-08-19 (owner directive): CKM's social channel is the Facebook Page
(粉絲團), run as image + copy posts in Khmer. Goals are reach and follower
accumulation on-platform; no traffic funneling.

- **Zero links in posts.** No URLs, no "search for X" hints; the Page name and
  profile are the brand asset. Consistent with §19 (backlinks dropped).
- **Every post ships as a triple**: (1) Khmer copy — native, colloquial,
  pain-point or interest-first for wedding/banquet audiences; (2) zh-TW
  line-by-line translation for owner review before publishing; (3) an English
  image-generation prompt (luxury banquet food / table-setting close-ups).
- **Engagement without bait**: invite comments through genuine questions or
  useful specifics (menus, seasonal dishes, planning tips) — Meta demotes
  explicit engagement bait. Khmer-only on the public side, per §2.
- **Execution engine**: the project skill `.agents/skills/ckm-seo/`
  (2026-08-20, moved in-project from the retired user-level engine). This file
  overrides the skill where they conflict; see §0 Skills policy for the boundary.

## 22. Tooling lives in `devops/`

Renamed from `scripts/` on 2026-08-20. Every workflow, `package.json`, this file, `Docs/`
and the two `public/llms*.txt` generator lines were updated in the same pass; `WORKLOG.md`
keeps its historical `scripts/` references on purpose.

- **Every tool in `devops/` is tracked, and `devops/` is never gitignored wholesale.** CI
  invokes them out of the checkout, from the repo root — no workflow step sets
  `working-directory`, so CWD-relative constants inside the scripts survive the rename.
- **Exactly two subfolders are ignored**: `devops/local/` (one-off scratch — the three
  retired pulse seeders moved there) and `devops/reports/` (generated output: audit JSON,
  the GSC raw dump, the width table, screenshots).
- Broader one-off exploration still lives in `scratch/`, which is ignored wholesale.
- `devops/README.md` lists every tool, its purpose, and how it is invoked.

## 23. Multi-Account Git & GitHub Deployment Protocol

This machine manages four isolated client identities (`CKM`, `Sunder`, `TWProbe`, `PressaGen`).
To prevent identity graph cross-contamination, all Git operations enforce strict per-account
isolation.

### Identity Mapping

| Project | GitHub Account | SSH Host Alias | Key Path |
| :--- | :--- | :--- | :--- |
| **CKM** | `chengkoungmeng-hue` | `github.com-chengkoungmeng` | `~/.ssh/id_ed25519_chengkoungmeng` |
| **Sunder** | `sundermou-ship-it` | `github.com-sundermou` | `~/.ssh/id_ed25519_sundermou` |
| **TWProbe** | `TWProbe` | `github.com-twprobe` | `~/.ssh/id_ed25519_twprobe` |
| **PressaGen** | `pressagencom-svg` / `PressaGen-me` | `github.com-pressagen` | `~/.ssh/id_ed25519_pressagen` |

`git remote -v` is the authority. If this table disagrees with it, the table is wrong — fix
the table, not the remote. Verified for CKM on 2026-08-30: the remote is exactly the URL in
rule 1 below. The other three rows are recorded from their own repositories and cannot be
verified from here.

### Non-Interactive Shell Rules for AI Agents

1. **Git Remote & Push**: Remote URL is `git@github.com-chengkoungmeng:chengkoungmeng-hue/CKM.git`.
   In non-interactive background subshells on Windows, pass `BatchMode=yes` to avoid SSH prompt hangs:
   `git -c core.sshCommand="ssh -o BatchMode=yes" push origin <branch>`
2. **GitHub CLI (`gh`) Operations**: Before creating/merging PRs or calling GitHub APIs:
   `gh auth switch --hostname github.com --user chengkoungmeng-hue`

## 24. Maintenance-free period, 2026-11-14 to the 2027-05 checkup

**Owner decision, 2026-11-14.** The owner moves between many project windows and loses
them, so this project has to run for about six months with nobody looking after it.

- **Start here:** `Docs/SEO_MONTHLY_CHECKUP.md`, the entry point for the next checkup.
  The checkup cadence is now every six months; the next one is due in May 2027.
- **No pushes for six months** once the 2026-11-14 redirect fix has been verified on the
  live site (§3). A push rebuilds and redeploys the site, and the deployed site is the
  thing that has to keep working untended. On 2026-12-23 the owner approved two exceptions,
  first the pulse removal (§15) and homepage image formats (§6), then the homepage layout
  and shared navigation update. On 2026-12-25 the owner's representative asked for the
  landing page (§14); whether and when it was deployed is on the hand-over page. The no-push
  rule resumes after each release.
- **Nothing runs on a schedule.** The pulse workflow, whose cron had been commented out since
  2026-08-23, was removed with the section (§15). On 2026-11-14 `search_report.yml` and
  `verify_credentials.yml` had their `schedule:` blocks commented out, not deleted; both keep
  `workflow_dispatch` and are run by hand at each checkup. The reasons are written above
  each commented-out block:
  - `Verify Credentials` failed on schedule on 2026-10-25, 11-01 and 11-08, and nobody
    acted until the 2026-11-14 checkup. A scheduled alert here reaches no one.
  - Nothing depends on either scheduled run: `publish.yml` runs on a content push or by
    hand, and nothing downloads the `search-report` artifact.
  - GitHub's documentation, read 2026-11-14: "In a public repository, scheduled
    workflows are automatically disabled when no repository activity has occurred in 60
    days." It does not define "activity", so a schedule left on through six months
    without pushes would stop at a point nobody could predict.
- **Astro 7 is not being taken now.** The deployed site is static files and does not
  run Astro. The five `npm audit` findings left after 2026-11-14 (astro, sharp and
  esbuild, which need astro 7, and `@tailwindcss/typography` with
  `postcss-selector-parser`, which no 0.5.x release fixes) are all in the build
  toolchain, which nothing runs while nothing is built. Decide again at the next
  checkup, with these facts:
  - `@astrojs/tailwind` cannot come along. 5.1.5, installed here, declares
    `astro: ^3.0.0 || ^4.0.0 || ^5.0.0` and `npm ls` already marks astro 6.4.8 invalid.
    The latest release, 6.0.2, declares the same range (`npm view`, 2026-11-14).
  - The sister project Sunder shows a way through. Its `.github/dependabot.yml` holds
    the astro major back because "astro 7 requires vite 8", and its
    `postcss.config.cjs` wires Tailwind 3 through Astro's own PostCSS support instead
    of `@astrojs/tailwind`, so dropping the integration does not force the Tailwind 4
    migration. Both were read in Sunder's repository on 2026-11-14.

</RULE[project_scoped]>
