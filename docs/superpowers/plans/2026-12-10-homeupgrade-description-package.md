# Home Upgrade Description Package Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the Home Upgrade site in line with the client's description package: rename the brand to "Genix Home Upgrade", say "San Diego and Chula Vista" instead of "California", fix the hero and Process copy, and publish a new `/about` page on `homeupgrades.thegenixgroup.com`.

**Architecture:** The rename is a mechanical text change, guarded by a unit test. The service area moves into the site registry (`SiteConfig.area`), and the footer, contact card and structured data read it there, so the copy no longer depends on a CMS value. The About page follows the hub About pattern: prototype first (`design/homeupgrades-about.html`), CSS ported with `npm run port:css`, text in code (`pages-home/homeupgrades/About.tsx`), screenshot parity.

**Tech Stack:** Next.js 16 (App Router, `proxy.ts` host routing), Payload 3, React 19, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-homeupgrades-description-package-design.md` (binding; approved by the owner 2026-12-10).

## Global Constraints

- All app code lives in `web/`; run every command from `web/`. Prototypes are in the repo-root `design/`. This is NOT the Next.js in your training data: read `web/node_modules/next/dist/docs/` before using route or metadata APIs. `proxy.ts` rewrites every path to `/<site>/…` (`homeupgrades.localhost:3000/about` → `/homeupgrades/about`).
- **Brand:** "Genix Home Upgrade" / "Home Upgrade" in every human-readable string, comment, prototype and test. **Never rename identifiers or URLs:** site key `homeupgrades`, subdomain, `HUP` prefix, file/folder names, CSS classes, component names (`HomeUpgradesHome`, `HuQuoteForm`), `genix-home-upgrades-logo.svg`. Lower-case "home upgrades" as a plain noun (the hub's "freight, home upgrades and multimedia") stays plural.
- **Service area:** "San Diego and Chula Vista" in sentences, "San Diego & Chula Vista" in titles, eyebrows and short labels. No "California" and no lone "Chula Vista" in Home Upgrade copy. Logistics and the hub keep their own wording (they are San Diego / USA; Logistics' "across California" courier line stays).
- **Service order is fixed:** accent walls, custom TV units, outdoor builds, handyman services.
- **No new claims.** In particular, never "licensed", "insured", years in business, prices, response-time promises beyond what the site already says. The About narrative is the client's text verbatim (singular brand).
- Long-form copy (the About page) ends with **"Contact us to plan your upgrade."** Tagline stays exactly "From Blueprint to Beautiful."
- No motion on the About page: no `MotionRoot`, no `data-reveal`/`data-split`. No new dependencies, no blur/glass, no decorative pills.
- Generated CSS only via `npm run port:css`; never hand-edit `*.generated.css`. If `git status` shows a generated file modified but `git diff -w --ignore-space-at-eol --stat -- <file>` is empty (CRLF noise), restore it with `git checkout -- <file>`.
- Screenshot parity (2% limit in `tests/e2e/parity.e2e.spec.ts`) stays; fix real differences in the prototype or app, never loosen it. Every copy change is made in the prototype **and** the app in the same task.
- Playwright always `--reporter=line`, never concurrently with Vitest; never `npm run build` while the dev server runs; never kill node processes. Node can't resolve `*.localhost`: test those hosts through Playwright `page` (or `curl -H 'Host: homeupgrades.localhost:3000' http://127.0.0.1:3000/…`).
- The owner edits `design/` in their editor: before touching a `design/` file run `git status --short ../design/`; if it has uncommitted changes you didn't make, STOP and report NEEDS_CONTEXT. Never revert, stash or checkout files you didn't change. Never commit `web/.env`.
- Commit messages end with the attribution trailer the session gives you.

### Rulings (plan vs spec)

1. **Service area lives in the registry, not the CMS.** The spec puts the two City places in `SiteConfig` for structured data and leaves the visible label to the CMS `areaServed` field. The plan adds one `SiteConfig.area = { label, places }` that wins over the CMS for the footer, the contact card and JSON-LD. Reason: the label and the places can't drift apart, and production needs no `areaServed` edit in the admin. Logistics and the hub have no `area` and keep using the CMS value.
2. **Rename first (Task 1).** Every later task writes the singular name, so tests and prototypes are renamed once, not twice.
3. **CMS content still needs two owner edits** on production after deploy: Admin → Sites → homeupgrades → `heroSubheading` and `seoDescription` (values in Task 3). `seed.ts` only creates missing records. Local dev: make the same two edits in your local admin (`http://localhost:3000/admin`) before running e2e, or the hero assertions fail.
4. The home `<title>` keeps the full service list ("…Handyman in San Diego & Chula Vista", ~98 characters). The spec leaves shortening to the client; do not shorten it.

## Review Focus

1. **The rename touches no identifier or URL.** `git diff` must show no change to a `homeupgrades` key, subdomain, import path, file name or class name (Task 1).
2. **No "California" in Home Upgrade copy, and no "Home Upgrades" anywhere in `web/src` or `design/`.** Both enforced by unit guards (Tasks 1, 3).
3. **The registry area wins over a stale CMS value**, for the footer, the contact card and JSON-LD; Logistics is unchanged (Task 2 unit).
4. **`/about` renders on homeupgrades only**; logistics and multimedia stay 404; only the hub and homeupgrades sitemaps list it (Task 5).
5. **320 px phone:** no sideways scroll on `/about`; the new nav item doesn't break the header or the mobile menu (Tasks 5–6).

---

## File Structure

| File | Responsibility |
|---|---|
| `web/src/sites/config.ts` | Name/shortName (T1); `area` type + HU value (T2); `seoTitle`, `summary` (T3); `pages` + nav (T5–6) |
| `web/src/sites/area.ts` (new) | `areaLabel(site, data)`: registry label, else CMS name, else null |
| `web/src/sites/seo.ts` | JSON-LD `areaServed` from the registry places when set |
| `web/src/components/site/division/ContactCard.tsx`, `DivisionFooter.tsx` | Use `areaLabel`; footer "About" link (T6) |
| `web/src/pages-home/homeupgrades/sections/{Hero,Promises,Quote,Process}.tsx` | Copy (T3) |
| `web/src/sites/services.ts`, `web/src/app/(sites)/[site]/contact/page.tsx`, `web/src/seed/seed.ts` | Copy (T3) |
| `design/homeupgrades-about.html` (new), `design/shared/homeupgrades-home.css` | About prototype + `.about-*` rules (T4) |
| `web/src/pages-home/homeupgrades/About.tsx` (new) | `HomeUpgradesAbout({ data })` |
| `web/src/app/(sites)/[site]/about/page.tsx` | Route: hub and homeupgrades render, others 404 |
| tests: `tests/unit/brand-name.test.ts` (new), `tests/unit/area.test.ts` (new), `tests/unit/hu-copy.test.ts` (new), `tests/unit/hu-about.test.ts` (new), plus existing specs listed per task | |

---

### Task 1: Rename "Home Upgrades" → "Home Upgrade" (visible name only)

**Files:** every file listed by the grep in Step 2 (about 62 files in `web/src`, `web/tests`, `design/` incl. `design/tests/*.py`, plus `README.md`, `web/README.md`). Create `web/tests/unit/brand-name.test.ts`.

- [ ] **Step 1: Write the guard (failing).** `tests/unit/brand-name.test.ts`: walk `src/` and `../design/` (skip `node_modules`, `assets`, binary files; include `.ts .tsx .css .html .js .py .md`) and expect no match of `/Home Upgrades/` (capital H, capital U, with a space). Also assert `SITES.homeupgrades.name === 'Genix Home Upgrade'` and `SITES.homeupgrades.shortName === 'Home Upgrade'`. Run `npx vitest run tests/unit/brand-name.test.ts` → FAIL listing files.

- [ ] **Step 2: Check `design/` is clean**, then replace. `git status --short ../design/` must be empty. Then:

```bash
grep -rlZ "Home Upgrades" src tests ../design ../README.md README.md --include=*.ts --include=*.tsx --include=*.css --include=*.html --include=*.js --include=*.py --include=*.md | xargs -0 sed -i 's/Home Upgrades/Home Upgrade/g'
```

  The pattern has a space, so `HomeUpgradesHome`, `homeupgrades`, `genix-home-upgrades-logo.svg` and `hu-*` are untouched by construction. Do **not** edit `docs/` (historic specs/plans) or `src/migrations/` (if a migration JSON matches, leave it: it is a schema snapshot) or `src/payload-types.ts` (generated).

- [ ] **Step 3: Fix grammar the replacement broke.** Read the diff for each sentence where the brand was the subject of a plural verb or a possessive (e.g. "Home Upgrades' …"). Run `git diff -U0 | grep "^+" | grep -n "Home Upgrade"` and read every line.

- [ ] **Step 4: Regenerate CSS.** `npm run port:css` (the shared CSS comments changed). Only the comment lines in `*.generated.css` may differ: `git diff --stat -- src/pages-home` shows the three generated files with small counts.

- [ ] **Step 5: Verify identifiers are untouched.** `git diff | grep -E "^[-+].*(homeupgrades|HomeUpgrades|home-upgrades)" | grep -v "Home Upgrade"` → no output other than lines whose only change is the brand text. `npx tsc --noEmit` → 0.

- [ ] **Step 6: Tests.** `npm run test:unit` → all pass (brand guard now green; `hub-about`, `seo`, `llms`, `services`, `service-detail`, `contact-card`, `sites` tests were renamed by Step 2). Start the dev server, then `npx playwright test tests/e2e/hub-home.e2e.spec.ts tests/e2e/chrome.e2e.spec.ts tests/e2e/about.e2e.spec.ts tests/e2e/contact.e2e.spec.ts tests/e2e/parity.e2e.spec.ts --reporter=line` → pass. Run the prototype tests the repo uses for `design/tests/` (`python design/tests/test_reel.py` etc., see `design/tests/harness.py`) if a prototype server is available; else note it in the report.

- [ ] **Step 7: Commit** — `feat(homeupgrades): rename the brand to Genix Home Upgrade`.

---

### Task 2: Service area in the registry

**Files:** Modify `web/src/sites/config.ts`, `web/src/sites/seo.ts`, `web/src/components/site/division/ContactCard.tsx`, `web/src/components/site/division/DivisionFooter.tsx`. Create `web/src/sites/area.ts`, `web/tests/unit/area.test.ts`. Update `web/tests/unit/contact-card.test.ts`, `web/tests/unit/seo.test.ts`.

**Interfaces:**

```ts
// config.ts
export type Place = { type: 'City' | 'State' | 'Country' | 'AdministrativeArea'; name: string }
// SiteConfig gains:
/** Where this site works, held in code. When set it wins over the CMS areaServed (label in copy, places in JSON-LD). */
area?: { label: string; places: readonly Place[] }
// SITES.homeupgrades:
area: { label: 'San Diego and Chula Vista', places: [{ type: 'City', name: 'San Diego' }, { type: 'City', name: 'Chula Vista' }] },

// area.ts
export function areaLabel(site: SiteKey, data: SiteData): string | null {
  return SITES[site].area?.label ?? data.areaServed?.name ?? null
}
```

- [ ] **Step 1: Tests first.** `tests/unit/area.test.ts`: `areaLabel('homeupgrades', toSiteData('homeupgrades', { areaServed: 'California' }))` → `'San Diego and Chula Vista'`; `areaLabel('logistics', toSiteData('logistics', { areaServed: 'United States' }))` → `'United States'`; logistics with no CMS value → `null`. `seo.test.ts`: homeupgrades JSON-LD `areaServed` equals `[{ '@type': 'City', name: 'San Diego' }, { '@type': 'City', name: 'Chula Vista' }]` even when the CMS says California; logistics JSON-LD unchanged (existing test). `contact-card.test.ts`: the HU case expects `'Serving San Diego and Chula Vista'`, also with `{ areaServed: 'California' }`. Run → FAIL.

- [ ] **Step 2: Implement.** Add the type and HU value to `config.ts`, create `area.ts`. In `seo.ts` `siteJsonLd` (division branch) replace the `areaServed` spread with: `cfg.area` → `areaServed: cfg.area.places.map((p) => ({ '@type': p.type, name: p.name }))`, else the existing CMS line. `ContactCard`: HU `area: (d) => \`Serving ${areaLabel('homeupgrades', d) ?? 'San Diego and Chula Vista'}\`` (logistics line unchanged). `DivisionFooter` line ~97: `Serving {areaLabel(site, data) ?? <span className="ph">[service area]</span>}`.

- [ ] **Step 3: Verify.** `npm run test:unit` → pass; `npx tsc --noEmit` → 0. With the dev server: `npx playwright test tests/e2e/seo.e2e.spec.ts tests/e2e/contact.e2e.spec.ts tests/e2e/chrome.e2e.spec.ts --reporter=line` → pass. Check the HU footer prototype text (`design/homeupgrades-*.html` footer "Serving …" line) reads "Serving San Diego and Chula Vista" in every HU prototype; edit them if not, so footer parity holds.

- [ ] **Step 4: Commit** — `feat(homeupgrades): serve San Diego and Chula Vista from the site registry`.

---

### Task 3: Copy edits (prototype + app)

**Files:** App: `web/src/pages-home/homeupgrades/sections/{Hero,Promises,Quote,Process}.tsx`, `web/src/sites/config.ts` (`seoTitle`, `summary`), `web/src/sites/services.ts`, `web/src/app/(sites)/[site]/contact/page.tsx`, `web/src/seed/seed.ts`. Prototypes: `design/homeupgrades-home.html`, `design/homeupgrades-services.html`, `design/homeupgrades-service.html`, `design/homeupgrades-contact.html` (and `homeupgrades-work.html` if it repeats any line). Tests: create `web/tests/unit/hu-copy.test.ts`; update `tests/e2e/homeupgrades-home.e2e.spec.ts`, `tests/e2e/services.e2e.spec.ts`, `tests/e2e/service-detail.e2e.spec.ts`, `tests/unit/service-detail.test.ts`.

Exact strings (from the spec table):

| Where | New text |
|---|---|
| `Hero.tsx` `LEAD` + seed `heroSubheading` + prototype hero lead | Accent walls, custom TV units, outdoor builds and handyman services for homes and businesses in San Diego and Chula Vista. |
| `Hero.tsx` `.body` + prototype | We plan, protect your space, and finish on schedule. |
| `SITES.homeupgrades.seoTitle` (+ prototype `<title>`) | Accent Walls, TV Units, Outdoor Builds & Handyman in San Diego & Chula Vista |
| `SITES.homeupgrades.summary` | Custom accent walls, built-in TV units, outdoor builds and handyman services for residential and commercial properties in San Diego and Chula Vista, with a site visit, a written scope and a protected, clean jobsite. |
| seed `seoDescription` (+ prototype meta description) | Accent walls, custom TV units, outdoor builds and handyman services for homes and businesses in San Diego and Chula Vista. From Blueprint to Beautiful. |
| `Promises.tsx` 4th line | Serving San Diego & Chula Vista |
| `Quote.tsx` note | Serving San Diego and Chula Vista. |
| `Process.tsx` "The build" | The Genix crew does the work, protects your floors and furniture, keeps the jobsite clean and keeps you updated as it goes. |
| `services.ts` HU `seoTitle`s | Accent Walls & Custom TV Units in San Diego & Chula Vista · Decks, Patios & Pergolas in San Diego & Chula Vista · Handyman & TV Wall Mounting in San Diego & Chula Vista · Reception Accent Walls for Businesses in San Diego & Chula Vista; services index (`~line 176`): Accent Walls, TV Units, Outdoor Builds & Handyman Services in San Diego & Chula Vista |
| `services.ts` HU eyebrows | For your home · San Diego & Chula Vista / For your business · San Diego & Chula Vista |
| `services.ts` "Where do you work?" answers | We serve homes and businesses in San Diego and Chula Vista. (reception: "businesses and homes") |
| `services.ts` HU `description`s | replace "in California" / "a California yard" with "in San Diego and Chula Vista" / "a San Diego or Chula Vista yard" |
| `contact/page.tsx` HU description | …handyman work in San Diego and Chula Vista. Send a few photos and we'll arrange a visit. |

- [ ] **Step 1: Guard first.** `tests/unit/hu-copy.test.ts`: `JSON.stringify(SERVICES.homeupgrades)`, `JSON.stringify(SITES.homeupgrades)`, and the static markup of `Hero`, `Promises`, `Quote`, `Process` (render with `toSiteData('homeupgrades', null)`) contain no `California`, and contain no `Chula Vista` that isn't preceded by `San Diego and ` / `San Diego & `; `knowsAbout`, `offers` and the footer services keep the fixed order (index of accent < TV < outdoor < handyman). Run → FAIL.

- [ ] **Step 2: Edit the prototypes** (check `git status --short ../design/` first), then the app, string for string. Update the `services.ts` header comment: the HU copy also comes from the client's description package (spec 2026-12-09).

- [ ] **Step 3: Local CMS.** In the local admin set homeupgrades `heroSubheading` and `seoDescription` to the new values (Ruling 3).

- [ ] **Step 4: Update test expectations** in the files listed above (titles, promise strip, `service-detail.test.ts` regex → `/San Diego/`).

- [ ] **Step 5: Verify.** `npm run test:unit` → pass; `npx tsc --noEmit` → 0; dev server: `npx playwright test tests/e2e/homeupgrades-home.e2e.spec.ts tests/e2e/services.e2e.spec.ts tests/e2e/service-detail.e2e.spec.ts tests/e2e/contact.e2e.spec.ts tests/e2e/parity.e2e.spec.ts -g homeupgrades --reporter=line` → pass. `curl -s -H 'Host: homeupgrades.localhost:3000' http://127.0.0.1:3000/llms.txt | head` shows the new summary.

- [ ] **Step 6: Commit** — `feat(homeupgrades): client copy: service order, San Diego and Chula Vista, clean-jobsite promise`.

---

### Task 4: About prototype

**Files:** Create `design/homeupgrades-about.html`. Modify `design/shared/homeupgrades-home.css` (append `.about-*` rules).

- [ ] **Step 1:** `git status --short ../design/` clean. Copy `design/homeupgrades-contact.html` to `homeupgrades-about.html`: keep `<head>` (title "About | Genix Home Upgrade", canonical `https://homeupgrades.thegenixgroup.com/about`, description from Task 5), header, footer and the `genix.js` menu script; drop `hu-quote-form.js` and the GSAP/Lenis/SplitText scripts (no motion). `<main id="top">` (no `data-no-quote-bar`: the quote bar may show).

- [ ] **Step 2: Body** — three `<section>`s inside `<main>`:
  1. `section.about-hero`: `.wrap` > `p.label` "About", `h1.h-display` `From blueprint to <span class="gold">beautiful.</span>`, then the four narrative paragraphs (spec §1, singular brand) as `p.body`, the first with class `lead`.
  2. `section.about-services`: `h2.h-section` "What we do", `ul.about-svc` with four `li > a`: "Accent walls" → `homeupgrades-service.html` (app: `/services/accent-walls`), "Custom TV units" → same, "Outdoor builds" → `/services/outdoor`, "Handyman services" → `/services/handyman`.
  3. `section.about-where`: `h2.h-section` "Where we work", `ul.facts` with `<li><span>Area</span><span>San Diego and Chula Vista</span></li>`, `<li><span>For</span><span>Residential and commercial</span></li>`, Phone (`.ph` placeholder "(000) 000-0000"), Email (`hello@thegenixgroup.com` link), `<li><span>Part of</span><a href="hub-home.html">The Genix Group</a></li>`; then `p.about-close` "Contact us to plan your upgrade." as `a.btn.btn-dark.about-cta` → `homeupgrades-contact.html`.

- [ ] **Step 3: CSS.** Append to `design/shared/homeupgrades-home.css` a commented `/* About page */` block: `.about-hero`, `.about-services`, `.about-where` section padding matching `.quote`; narrative `max-width: 62ch`; `.about-svc` a 2×2 grid on desktop, one column under 720px, items as bordered rows with the existing border token; `.facts` as label/value rows (reuse the hub About `.facts` look but with HU tokens only); long email `overflow-wrap: anywhere`. Existing tokens only, no new colours, no shadows beyond the existing card shadow.

- [ ] **Step 4: Check** the prototype at 1280 and 320 px (Playwright screenshot from the prototype server, deviceScaleFactor 1): no sideways scroll at 320, services stack. `npm run port:css` and confirm only the new rules are added to `homeupgrades.generated.css` (`git diff --stat`).

- [ ] **Step 5: Commit** — `design(homeupgrades): About page prototype`.

---

### Task 5: About page in the app

**Files:** Create `web/src/pages-home/homeupgrades/About.tsx`, `web/tests/unit/hu-about.test.ts`. Modify `web/src/app/(sites)/[site]/about/page.tsx`, `web/src/sites/config.ts` (`pages`), `web/tests/e2e/about.e2e.spec.ts`, `web/tests/e2e/parity.e2e.spec.ts`, `web/tests/e2e/quality.e2e.spec.ts`, `web/tests/e2e/links.e2e.spec.ts`, `web/tests/unit/seo.test.ts`, `web/README.md`.

**Interfaces:**

```ts
// pages-home/homeupgrades/About.tsx
export const HU_ABOUT_HEADINGS = ['What we do', 'Where we work'] as const
export const HU_ABOUT_NARRATIVE: readonly string[] // the four paragraphs, verbatim
export const HU_ABOUT_DESCRIPTION = 'Genix Home Upgrade designs and builds accent walls, custom TV units, outdoor structures and handyman repairs for homes and businesses in San Diego and Chula Vista.'
export function HomeUpgradesAbout({ data }: { data: SiteData }): JSX.Element
```

- [ ] **Step 1: Unit test first** (`hu-about.test.ts`, render with `renderToStaticMarkup` like `hub-about.test.ts`): one `<main id="main">`, one `<h1>`, `<h2>`s equal `HU_ABOUT_HEADINGS`; the four paragraphs appear in order; the first is under 60 words; service links in order `/services/accent-walls`, `/services/accent-walls`, `/services/outdoor`, `/services/handyman`; the CTA text is exactly "Contact us to plan your upgrade." with `href="/contact"`; "Residential and commercial" appears once; no `/licensed|insured|years|since \d{4}|California/i`; the area row uses `areaLabel` (shows "San Diego and Chula Vista" even with CMS `areaServed: 'California'`); phone shows the `.ph` placeholder when null and a `tel:` link when set; email falls back to the group address. `seo.test.ts`: homeupgrades sitemap lists `/about`; logistics doesn't. Run → FAIL.

- [ ] **Step 2: Component.** Port the prototype markup to `About.tsx` (no `data-reveal`, no `MotionRoot`). Phone uses `telHref` from `./sections/phone`. Hub link: `siteOrigin('hub')`.

- [ ] **Step 3: Route.** In `about/page.tsx`: `generateMetadata` returns `pageMetadata('homeupgrades', '/about', { title: 'About', description: HU_ABOUT_DESCRIPTION })` for homeupgrades (hub branch unchanged); the page renders `HomeUpgradesAbout` with `getSiteData('homeupgrades')`; every other site still `notFound()`. Update the route comment. Add `'/about'` to `SITES.homeupgrades.pages`.

- [ ] **Step 4: E2E.** `about.e2e.spec.ts`: remove homeupgrades from the 404 loop; add a test for `http://homeupgrades.localhost:3000/about`: h1 text "From blueprint to beautiful.", `main h2` = headings, 4 service links, `.about-cta` → `/contact` with the exact text, one `main#main`, title `About | Genix Home Upgrade`, canonical `http://homeupgrades.localhost:3000/about`, no noindex; 320 px no sideways scroll; homeupgrades sitemap contains `/about`. Add `{ site: 'homeupgrades-about', proto: '/homeupgrades-about.html', app: 'http://homeupgrades.localhost:3000/about', chrome: true, sections: true }` to `PARITY`; add the URL to `HOMES` in `quality.e2e.spec.ts` and to the start URLs in `links.e2e.spec.ts`.

- [ ] **Step 5: Verify.** `npm run test:unit` → pass; `npx tsc --noEmit` → 0; `npm run lint` → 0; dev server: `npx playwright test tests/e2e/about.e2e.spec.ts tests/e2e/quality.e2e.spec.ts tests/e2e/links.e2e.spec.ts tests/e2e/parity.e2e.spec.ts -g "about|homeupgrades" --reporter=line` → pass.

- [ ] **Step 6: README.** In `web/README.md`'s About paragraph: Home Upgrade has its own About page at `web/src/pages-home/homeupgrades/About.tsx` (client's text, verbatim; change it there); Logistics and Multimedia still 404.

- [ ] **Step 7: Commit** — `feat(homeupgrades): About page`.

---

### Task 6: Nav and footer links

**Files:** `web/src/sites/config.ts` (nav), `web/src/components/site/division/DivisionFooter.tsx` (Company column), every `design/homeupgrades-*.html` (header nav + footer), `web/tests/e2e/chrome.e2e.spec.ts`; create `web/tests/e2e/hu-about-links.e2e.spec.ts`.

- [ ] **Step 1:** `SITES.homeupgrades.nav` → `Services`, `Our work`, `How we work`, `About` (`/about`), `Contact`. Footer Company column → `About` (`/about`) first, then the existing four. Same in each HU prototype (`homeupgrades-about.html` for `/about`).

- [ ] **Step 2: E2E.** `hu-about-links.e2e.spec.ts`: from the HU home, the header nav "About" and the footer "About" both have `href="/about"` and clicking the nav link lands on `/about` with the h1 visible; on a 390 px phone, the menu button opens the nav and "About" is visible and works. Update any `chrome.e2e` nav/footer lists for homeupgrades.

- [ ] **Step 3: Verify.** dev server: `npx playwright test tests/e2e/hu-about-links.e2e.spec.ts tests/e2e/chrome.e2e.spec.ts tests/e2e/mobile-layout.e2e.spec.ts tests/e2e/parity.e2e.spec.ts -g homeupgrades --reporter=line` → pass (header parity on every HU page with the new nav item; at 1280 px the nav must fit on one line, check the desktop header screenshot).

- [ ] **Step 4: Commit** — `feat(homeupgrades): link About from the nav and footer`.

---

### Task 7: Full check and hand-over

- [ ] **Step 1:** Stop the dev server only if you started it. `npm run test:unit`, `npx tsc --noEmit`, `npm run lint` → all 0. Dev server: `npx playwright test --reporter=line` (whole suite) → pass. Paste the summary lines.
- [ ] **Step 2:** `grep -rn "California" src/pages-home/homeupgrades src/sites/services.ts | grep -v generated` → nothing in HU copy; `grep -rn "Home Upgrades" src ../design` → nothing.
- [ ] **Step 3:** Report, for the PR description, the owner's production steps: (a) Admin → Sites → homeupgrades: set `heroSubheading` and `seoDescription` to the Task 3 values; (b) nothing else in the CMS (the service area now comes from code); (c) tell the client to update their GBP, social bios and pitch to "Genix Home Upgrade"; (d) the home `<title>` is ~98 characters, which the client may want to shorten.
