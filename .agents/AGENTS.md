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
- Only edit Khmer content at the root of content folders (`src/content/blog/*.md`,
  `src/pages/index.astro`).

## 3. Domain & canonical

- Canonical domain is exactly `https://ckmkh.com`. Never `www.`, never bare `http://`.
- `trailingSlash: 'always'`. Every internal link must end in `/` or Cloudflare issues a
  301 and the link equity is spent on a redirect.
- **[REGRESSION] One page is served at one URL.** Emitting both `/pulse/[slug]/` and
  `/pulse/[id]/` as 200 OK pages made Search Console flag "Duplicate, Google chose different
  canonical than user", and until 2026-10-08 `/blog/page/1/` sat in Google's index as a
  second copy of `/blog/`. The pulse section is gone (§15);
  `src/pages/blog/page/[page].astro` still drops page 1 from `paginate()`, and any route
  added later follows the same rule.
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
    that, not a build, is the verification. The file has held 10 rules since 2026-12-23,
    when the 200 pulse rules went with the section (§15).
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

## 6. Images

- Use Astro's `<Image />` / `getImage()` for anything under `src/assets/`. It emits
  correctly sized variants, as WebP unless `format` says otherwise
  (`DEFAULT_OUTPUT_FORMAT` in `node_modules/astro/dist/assets/consts.js`).
- **[REGRESSION] A photograph meant to be found in Google Images ships AVIF to browsers and
  WebP in `<img src>`, and its `alt` says what is in the picture.** Measured 2026-12-23: the
  16 homepage dish photographs were AVIF only, Google Images listed 12 WebP, 2 PNG, 1 JPEG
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
  older social scrapers do not handle AVIF/WebP reliably.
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
  2026-08-22, `ubuntu-latest` has it and Windows wheels report `raqm=False`. Nothing here
  draws Khmer onto images since the card renderer was removed (§15). Anything that does so
  later is verified from a CI run, not from the owner's machine.
- Blog inline images are `1600×900` (16:9) WebP in `public/images/`, named
  `blog_NN_inline_khmer.webp`. Article `NN` references image `NN` — nothing else.
  `check_content.py` enforces this.
- All imagery must depict authentic Cambodian / Phnom Penh banquet reality. No Western
  stock kitchens, no industrial hardware.
- Only put genuine photos in the homepage `#gallery`. Illustrative or AI-assisted
  imagery belongs in blog bodies. The gallery now follows the hero. Keep the first
  six dishes visible and the remaining ten in native `<details>` so all 16 stay in
  the HTML without loading every photograph on a phone. Check both states in a browser.

## 7. Icons

- Use `@lucide/astro`.
- Known exceptions, all pre-existing: the Facebook glyph in `index.astro`, three phone
  glyphs in `homeData.ts`, one warning glyph in `404.astro`, one in `MooncakePage.astro`.
  These are brand marks or one-offs with no Lucide equivalent — leave them, but do not add
  more.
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
| `onyx` | `#171717` | Dark sections, primary text |
| `champagne` | `#C5A059` | Gold accent on dark backgrounds |
| `champagne-dark` | `#8C6D31` | Gold accent on light backgrounds (contrast) |
| `pearl` | `#FDFCF8` | Light section background |

- The `primary` / `gold` / `dark` / `cream` block in `tailwind.config.mjs` is legacy.
  Do not use it in new work.
- Avoid raw `amber-*` / `blue-*` / `slate-*` accents where a token exists. Plain primary
  colours undercut the quiet-luxury positioning.

## 10. Brand voice

- Reader honorific: **`លោកអ្នក`**. Never plain `អ្នក`.
- Team self-reference: **`យើងខ្ញុំ`**.
- Zero hype. No `第一`, `最強`, `神級`, `無敵`, or Khmer equivalents.
- 100% Khmer in public copy. No parenthetical English or Chinese translations.
- **No English word or engineering abbreviation appears in article bodies.** Substitute:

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
  areas) for the owner's own Telegram or phone consultation. `check_content.py` warns on
  Celsius and kVA specs in article bodies.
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

- Booking lead time, site-wide: **`២ ទៅ ៤ សប្តាហ៍`**, always closing with an invitation to
  contact and confirm the date. Do not reintroduce a busy-season caveat.
- Simmer times and course positions vary by ingredient size and family custom. Say so;
  do not invent a fixed number.
- Dish names must match `src/data/homeData.ts` exactly. Lotus-leaf rice is
  **`បាយខ្ចប់ស្លឹកឈូក`** — `ខ្ចប់` means "to wrap" and is the root of `កញ្ចប់`; `ខ្ទប់` is
  not the word and was live on the homepage.
- **[REGRESSION] A translation model is not a source for a Khmer dish name.** Google
  Translate and Gemini both render `ត្រីតុកកែ` as marble goby, and their agreement was
  taken as confirmation; two pulse seeds were deleted on that basis and had to be
  restored. The two are not independent — overlapping training corpora make one shared
  error read as two. Google **Images** settled it in a single search: every result is
  grouper, which is what the owner says it is and what the menu sells.
  `ត្រីដំរី` ("elephant fish") is the marble goby, and appears nowhere here. §0's rule
  covers facts as well as code: verify with a different *kind* of mechanism, not with a
  second text model. For a dish name that means image search, or the owner.

## 13. Khmer text integrity

**[REGRESSION]** Thai, Chinese, Japanese and Devanagari characters shipped inside Khmer
words — `หัวใจ`, `วัฒนธรรม`, `環境的控制與使用醬料調配提升風味`, a Devanagari `।` standing in
for `។`, and `ควរ` for `គួរ` inside an H3. Hanuman cannot render any of them, so they
reach Khmer readers as tofu boxes. `ដើមីបី` (for `ដើម្បី`) appeared 16 times, including in
a meta description that renders in the Google result.

- Khmer copy contains Khmer, Latin and Khmer numerals only.
- `devops/check_content.py` fails the build on any Thai / Devanagari / CJK / Kana
  codepoint in an article, and `make_fb_posts.py` applies the same check to Facebook posts.
- Anything that generates Khmer text rejects output containing foreign script; it never
  strips the characters. Removing a Chinese word from the middle of a sentence leaves broken
  Khmer grammar.
- Watch for doubled words (`លោកលោកអ្នក` shipped five times, once in an H2).

## 14. Frontmatter & schema

- `src/content.config.ts` is the source of truth. Zod **strips unknown keys**, so a key
  that is not declared there cannot be read through the collection API — but it can
  still be read off the raw entry.
  - `slug` and `target_keyword` are inert: nothing reads them. `schemaType` is declared but
    `blog/[slug].astro` hardcodes `"@type": "Article"`. Do not add more inert fields.
  - **[REGRESSION] Before deleting a field on this file's authority, search the code for its
    readers.** While this rule said `target_keyword` "is read by nothing",
    `pulse/[id].astro` was using it to choose which articles each pulse page linked to. It
    became inert again when that page was removed (§15) and stays as the record of which term
    each article was written for.
- **[REGRESSION] `date:` is required.** When it was missing, `blog/[slug].astro` fell back
  to `new Date()`, so every deploy re-stamped 14 evergreen articles as published today —
  a textbook date-manipulation signal. The fallback now omits `datePublished` entirely;
  keep it that way.
- **[REGRESSION] `seoTitle` ≤ 60 units, `description` ≤ 155 units — measured in rendered
  width, never in `len()`.** `check_content.py` enforces both (`title-too-long`,
  `description-too-long`). `blog/[slug].astro` passes `seoTitle || title` and the layout
  appends no brand suffix, so the budget is the full 60.
  **Do not "simplify" this to a character count.** Measured 2026-08-16: a Khmer base
  consonant is 1.6–2.0× a Latin character, but 22 of the 128 Khmer codepoints have *zero*
  advance width and a subscript after COENG costs 0.113 instead of 1.6–2.0. The errors
  nearly cancel — mean ratio 1.03 — so `len()` looks right while being ±11% wrong per
  article. It would have missed 4 of the 6 real violations found that day. The per-codepoint
  table in `check_content.py` came from a browser (`devops/build_width_table.cjs`) and
  reproduces it within 2.6%.
- **[REGRESSION] Truncate Khmer on cluster boundaries, never on a codepoint index.**
  `Layout.astro` used `slice(0, 152)` for the meta description; 9.1% of cut points split a
  base consonant from its COENG and shipped a dotted circle to the Google snippet — the
  same defect `check_khmer_clusters` fails the build for in source. Use `truncateKhmer`.
- **[REGRESSION] No opener may be shared by more than 2 articles.** Eleven of fifteen
  descriptions once opened `ស្វែងយល់ពី` (articles 01–11) and four seoTitles opened
  `របៀបជ្រើសរើស`. Each article reads fine alone — the failure is only visible on a search
  results page. `check_content.py` caps the first 10 codepoints of `seoTitle`,
  `description` and the first prose paragraph at 2 articles (`repeated-opener`).
  Headings are exempt on purpose: this section *requires* the FAQ and conclusion headings
  in every article.
  **When fixing a batch, choose the opening per article, not per batch.** Sunder fixed this
  exact defect with a batched rewrite and produced nine new templates of five articles each.
- **The 60/155 budget applies to page templates too, not just articles.**
  `check_content.py` reads article frontmatter and, in `src/pages/**/*.astro`, a
  `const title` or `const description` holding a plain string. A title computed at render
  time is skipped, which is how `- CKM Premium Catering` stayed live on the blog listing
  pages. Verify budgets against rendered `dist/` HTML, not frontmatter.
  - **[REGRESSION] Do not append a brand suffix to a generated title.** `" - CKM"` cost 7.4
    units and pushed six pulse entries past the budget by itself; Google cut the headline,
    not the suffix. Removed 2026-08-16.
  - **[REGRESSION] `truncateKhmer` in Layout.astro is a cluster-safety net, NOT the budget.**
    It counts codepoints, and a 153-codepoint Khmer summary measures 172 units — sixteen
    pages passed the net and still shipped truncated by Google. Enforce length at source,
    in units. Never cite "the 155-char slice" as the budget.
  - `make_fb_posts.py` **imports** `display_width` and the text checks from
    `check_content.py` — one measured table, two consumers. Do not copy the table.
- **`revision:` is optional, hand-set, and drives `dateModified`.** Set it only when an
  article's substance changes, to the date that actually happened. **Never stamp it on
  deploy** — that is the same date-manipulation signal the `date:` fallback caused above.
  Changing a title or a description is metadata, not substance; it does not earn a revision.
- `authoritySignals` render as trust badges directly under the hero — the first thing a
  mobile reader sees. Make them carry a checkable fact and vary them per article; identical
  boilerplate across 15 posts trains readers to ignore the badge. Shipped placeholders to
  avoid: `សេវាកម្មប្រកបដោយវិជ្ជាជីវៈ`, `បច្ចេកទេសចម្អិនកម្រិតខ្ពស់`.

### Article structure

Merged here from the retired `ckm_blog_writer` skill, which duplicated most of this file.
Every item below came out of an audit of the 15 live articles.

- **Length**: at least 1,200 Khmer characters.
- **Quick answer**: directly under the intro, a `## ចម្លើយរហ័ស` heading with a 40–80
  character answer to the reader's actual question. This is what AI summaries lift.
- **One H1 per article.** Everything else is `##` / `###`. Keep heading line-height loose —
  Khmer diacritics (`ើ ឹ ី`) collide with the line above when it is tight.
- **At least one comparison table** (budget split, package contrast, table-count estimate)
  and one practical checklist.
- **[REGRESSION] Section order is body → `## សំណួរដែលសួរញឹកញាប់` → `## សេចក្តីសន្និដ្ឋាន`.**
  The conclusion sits closest to the CTA; it belongs where the reader is ready to act, not
  before an administrative note. This rule previously named articles 02, 03, 04, 10, 11
  and 12. **Measured 2026-08-15, thirteen of fifteen were non-conforming** — 02–08 and
  10–12 and 14–15 had the conclusion first, and 13 had no conclusion at all. Only 01 and
  09 were correct. All fixed; `devops/fix_section_order.py --check` re-verifies in a
  second and refuses to write unless the file's content is a permutation of itself, so it
  can only ever move blocks, never alter Khmer.
  *A rule that names specific files goes stale silently. Prefer a checker.*
- **[REGRESSION] At least 3 in-context links to other `/blog/` articles per post.**
  Articles 13, 14 and 15 shipped with **zero** internal links — no site authority reaches
  them and no reader continues from them. Anchor text describes the destination, never
  "click here"; the URL **must** end in a slash or §3's redirect penalty applies.
  Enforced by `check_content.py` (`too-few-internal-links`, and `link-missing-slash`), so
  article 16 cannot ship the same way.
- **Internal links are declared, not pattern-matched.** `src/data/internalLinks.json` names
  the article, an EXACT anchor string that already exists in that article's prose, and the
  destination; `devops/apply_internal_links.py` wraps it. It is idempotent and refuses any
  anchor that is not unique or that sits in a heading, a table row or an existing link.
  **Do not port a keyword-regex injector.** Sunder's `apply_internal_links.cjs` corrupted
  130 places across 53 files by replacing `（TCO）` with a space-prefixed `[TCO](…)`, and
  Khmer makes that
  approach strictly worse: Khmer has no spaces between words, so there is no `\b` to
  anchor a pattern to and no way to tell a word from the middle of a longer one. Exact
  strings sidestep the whole problem.
- **[REGRESSION] No English word appears in article prose, including parenthetical
  glosses.** §10 says this, and it had drifted anyway: `(Premium)`, `(Food Tasting)`,
  `(Borey)` ×2 and a bare `Vs` and `VIP` were live, each sitting beside the Khmer that
  already said it. A gloss in brackets is still an English word.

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
| `GEMINI_API_KEY` | **nothing** since 2026-12-23. Its readers, the pulse generator and the `gemini` job of `verify_credentials.yml`, were removed (§15) | **Delete.** On 2026-11-14 the owner reported deleting the key itself. `gh secret list` still showed a repository secret of that name on 2026-12-23, last updated 2026-08-14 |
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
discrete events — how many people tapped the Telegram or phone CTA — and the current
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
  owner reaffirmed the content freeze on 2026-11-14. Measured that day over 2026-08-15 →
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

`src/pages/index.astro` line ~78. Rewritten 2026-08-14 from measured data — do not
"optimise" it back:

- **Keyword first, brand last.** The title used to open with `ចេង គួងម៉េង (CKM)`, spending
  the most valuable characters in the SERP on a name nobody searches. Ordering is now
  `សេវាកម្មម្ហូបការ ភ្នំពេញ | ៦០ ឆ្នាំ | ចេង គួងម៉េង (CKM)`
  **[REGRESSION] This line recorded a title that was not live and could not be.**
  It read `… | មុខម្ហូបការមង្គលការ | …`, which measures **66.4 units against a
  60-unit budget**; the middle segment was added in `134e4cb` and removed again in
  `c7207f2` while this rule kept describing it. Anyone restoring the documented
  title would have shipped one Google truncates. Measured and corrected 2026-08-23,
  when `៦០ ឆ្នាំ` replaced it at 52.7 units. §0 calls this the confidently wrong
  rule; it cost a real mistake in the session that found it. so that truncation
  eats the brand, not the term.
- **`ចុងភៅ` was removed from the title on purpose.** See the cluster note above.
- **[REGRESSION] Keep any `description` at or under 155 characters.** `Layout.astro`
  slices at 152 and appends `...`. The homepage description was 195 characters and shipped
  to the SERP cut mid-word (`…កូនជ្រូកខ្វៃ ស៊ុ...`) on the highest-impression page on the
  site. All 15 blog descriptions are currently under the limit — verified, keep it that way.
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
- **Telegram.** The site's CTAs already point there; nothing circulates on it.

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
  and shared navigation update. The no-push rule resumes after those releases.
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
