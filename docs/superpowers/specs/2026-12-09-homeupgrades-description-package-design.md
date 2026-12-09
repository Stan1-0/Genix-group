# Home Upgrade description package — design

**Date:** 2026-12-09 · **Status:** draft from brainstorming (rename added), awaiting owner review
**Source:** client document "Genix Home Upgrade — Multi-Platform Business Description Package" (About narrative, GBP summary, social bios, elevator pitch, consistency rules).
**Builds on:** `2026-10-06-hub-about-page-design.md` (code-held About text, prototype first), `2026-10-11-homeupgrades-service-detail-pages-design.md`, `2026-10-12-division-services-pages-design.md`.

## Understanding

The client supplied one approved description package for Genix Home Upgrade and wants the website brought in line with it. Most of the package is for other platforms (Google Business Profile, Instagram/TikTok/Facebook/X, spoken pitch); the parts that belong on the site are the **About narrative**, the **written elevator pitch**, the **tagline**, and the **consistency rules**. The current site breaks three of those rules: it says "California" (or "Chula Vista" alone) instead of "San Diego and Chula Vista"; the hero lists services out of the fixed order; and it never uses the closing CTA "Contact us to plan your upgrade."

## Decisions (owner, 2026-12-09)

- **About:** a new `/about` page on the Home Upgrade site (today it is a 404 there), linked from the nav and footer.
- **Service area:** "San Diego and Chula Vista" **everywhere**: visible copy, `<title>`s, meta descriptions and structured data. No "California" and no lone "Chula Vista" left in Home Upgrades copy.
- **"Licensed and insured": not used.** Do not add it anywhere.
- **Scope: targeted.** About page, hero lead, summary/meta copy, location wording, and the Process "build" step. The voice of the other home sections (Approach, Services intro, Quote) is left alone.
- Out of the website: GBP summary, social bios and the spoken pitch. They are handed back to the client as is.

## Consistency rules adopted (from the package)

1. Service order is fixed: **accent walls, custom TV units, outdoor builds, handyman services**. The site's service list, footer and cards already follow it; the hero lead is the exception and is fixed.
2. Name both markets together: **San Diego and Chula Vista**. In tight spots (eyebrows, titles) "San Diego & Chula Vista".
3. Say "residential and commercial" once in long-form copy.
4. Long-form copy closes with **"Contact us to plan your upgrade."**
5. Tagline exactly: **From Blueprint to Beautiful.** (already `SITES.homeupgrades.tagline`; no change).
6. Brand name: **"Genix Home Upgrade"** (owner, 2026-12-09), matching the logo artwork. This overrides the package, which used "Upgrades"; the package's copy is adapted to the singular wherever it is used. See §4.

## 1. New page: Home Upgrades `/about`

Route `web/src/app/(sites)/[site]/about/page.tsx` today renders the hub and 404s every other site. It gains a `homeupgrades` branch rendering a new `HomeUpgradesAbout` (`web/src/pages-home/homeupgrades/About.tsx`). Logistics and Multimedia stay 404. Text lives in code, like the hub About page. No motion.

Content, top to bottom:

1. **Header:** `.label` "About", `<h1>` "From blueprint to <span class=gold>beautiful.</span>"
2. **Narrative:** the client's 150-word About text, verbatim, split into paragraphs so the first stays under 60 words on mobile (package §5):
   - P1: "Genix Home Upgrade is a San Diego home improvement company serving homeowners, landlords, and business owners in Chula Vista and across the county."
   - P2: "We design and build accent walls in stone, marble, and slatted wood; custom TV units with hidden wiring and integrated lighting; outdoor structures that extend your living space; and the handyman work that keeps a property running."
   - P3: "Every project begins with a site visit and a clear plan, so you know the scope, cost, and timeline upfront. We protect floors and furniture, keep the jobsite clean, and treat your home or storefront with the care we would want in our own. We work in occupied homes and open storefronts, so scheduling and cleanup matter as much as the finish."
   - P4: "Whether you need one statement wall or a long punch list handled, we show up, communicate clearly, and finish what we start."
3. **What we do** (`<h2>`): the four services in the fixed order, each linking to its existing service page (`/services/accent-walls` covers accent walls *and* TV units, as the footer does today; `/services/outdoor`; `/services/handyman`).
4. **Where we work** (`<h2>`): "San Diego and Chula Vista · Residential and commercial", the site phone/email from `SiteData`, and "Part of The Genix Group" linking to the hub.
5. **Close:** "Contact us to plan your upgrade." as a button to `/contact`.

Metadata: `pageMetadata('homeupgrades', '/about', { title: 'About', description: 'Genix Home Upgrade designs and builds accent walls, custom TV units, outdoor structures and handyman repairs for homes and businesses in San Diego and Chula Vista.' })`. Add `/about` to `SITES.homeupgrades.pages` (sitemap).

Links: `SITES.homeupgrades.nav` gains "About" → `/about` (before "Contact"); `DivisionFooter` Home Upgrades "Company" column gains "About" first.

Prototype first, as for the hub About page: `design/homeupgrades-about.html` using the existing Home Upgrades stylesheet, new scoped `.about-*` rules, port with `npm run port:css` (never hand-edit generated CSS), screenshot parity desktop + phone.

## 2. Edits to existing copy

| Where | Now | Becomes |
|---|---|---|
| Hero lead (`Hero.tsx` `LEAD` fallback + CMS `heroSubheading`) | "Handyman services, TV wall mounting, and thoughtful home improvements in Chula Vista." | "Accent walls, custom TV units, outdoor builds and handyman services for homes and businesses in San Diego and Chula Vista." |
| Hero body (`Hero.tsx`, repeats the lead today) | "Handyman services, TV wall mounting, and thoughtful home and business improvements in Chula Vista." | "We plan, protect your space, and finish on schedule." (from the GBP summary) |
| `SITES.homeupgrades.seoTitle` | "…& Handyman in California" | "…& Handyman in San Diego & Chula Vista" |
| `SITES.homeupgrades.summary` (structured data, llms.txt, hub) | "Accent walls, TV units, outdoor builds and handyman jobs for homes and commercial buildings…" | "Custom accent walls, built-in TV units, outdoor builds and handyman services for residential and commercial properties in San Diego and Chula Vista, with a site visit, a written scope and a protected, clean jobsite." (written elevator pitch, condensed) |
| CMS `seoDescription` (home meta) | "…accent walls, TV units and outdoor projects, and handles handyman jobs…" | "Accent walls, custom TV units, outdoor builds and handyman services for homes and businesses in San Diego and Chula Vista. From Blueprint to Beautiful." |
| Promise strip (`Promises.tsx`) | "Serving California" | "Serving San Diego & Chula Vista" |
| Quote note (`Quote.tsx`) | "Serving California." | "Serving San Diego and Chula Vista." |
| Process step "The build" (`Process.tsx`) | "The Genix crew does the work and keeps you updated as it goes." | "The Genix crew does the work, protects your floors and furniture, keeps the jobsite clean and keeps you updated as it goes." |
| Service `seoTitle`s, eyebrows, "Where do you work?" FAQs, meta descriptions, services index title (`services.ts`) | "…in California", "For your home · California" | "…in San Diego & Chula Vista", "For your home · San Diego & Chula Vista"; FAQ answer "We serve homes and businesses in San Diego and Chula Vista." |
| Contact page description (`contact/page.tsx`) | "…handyman work in California." | "…handyman work in San Diego and Chula Vista." |
| `ContactCard` fallback for Home Upgrades | "Serving California" | "Serving San Diego and Chula Vista" |

`services.ts` header comment says to add nothing the sites don't already say; the client package is now the source for these lines, so the comment is updated to cite it.

## 3. Structured data and CMS

- **areaServed:** Home Upgrades JSON-LD emits two places, `[{ '@type': 'City', name: 'San Diego' }, { '@type': 'City', name: 'Chula Vista' }]`, held in the site registry (`SiteConfig.areaServedPlaces`, optional, Home Upgrades only), taking precedence over the single CMS `areaServed` value. Logistics is unchanged.
- **CMS values (production):** `heroSubheading`, `seoDescription` and `areaServed` for Home Upgrades live in Payload, and `seed.ts` only creates missing records. So: update `seed.ts` for new environments **and** change the three fields in the admin on production (owner step, listed in the PR). No migration: these are content values, not schema.
- `SITE_DATA_SHAPE` is not bumped (the `SiteData` shape is unchanged).

## 4. Brand rename: "Genix Home Upgrades" → "Genix Home Upgrade"

The visible name changes everywhere it is shown: `SITES.homeupgrades.name` ("Genix Home Upgrade") and `shortName` ("Home Upgrade"), page `<title>`s (via `pageMetadata`), structured data `name`, `llms.txt`, header/footer labels, image alt text and captions ("… · Genix Home Upgrade"), the hub's Businesses, About and footer mentions, enquiry emails and form copy, the privacy page, the Payload admin labels, and the `design/` prototypes (so parity stays green). Today that is about 170 occurrences in 62 files, tests included.

Everything in this spec is written with the singular from here on: e.g. the About P1 reads "Genix Home Upgrade is a San Diego home improvement company …".

**Not renamed** (identifiers and URLs, invisible to visitors or costly to move): the site key `homeupgrades`, the subdomain `homeupgrades.thegenixgroup.com`, the `HUP` enquiry prefix, file and folder names (`pages-home/homeupgrades/`, `genix-home-upgrades-logo.svg`), CSS class names and component names (`HomeUpgradesHome`). Changing the subdomain would need DNS, Vercel domains, redirects and search re-indexing, and is a separate decision.

Lower-case "home upgrades" used as a plain noun (e.g. the hub's "freight, home upgrades and multimedia") describes the kind of work, not the brand, and stays plural.

A unit guard fails if "Genix Home Upgrades" or a capitalised "Home Upgrades" label reappears in `web/src`.

## Testing

- **E2E:** `about.e2e.spec.ts` now expects `/about` on homeupgrades to render (h1, the three `<h2>`s, four service links, "Contact us to plan your upgrade." → `/contact`, one `<main>`, exact title and canonical, no sideways scroll at 320 px); logistics and multimedia still 404; the homeupgrades sitemap lists `/about`. Add homeupgrades `/about` to the axe/console checks in `quality.e2e` and to `links.e2e`.
- **Updated expectations:** `homeupgrades-home.e2e` (title, promise strip), `services.e2e` and `service-detail.e2e` (titles), `contact-card.test.ts`, `service-detail.test.ts` (`/San Diego/`).
- **New guard (unit):** no Home Upgrades copy in `services.ts`/`config.ts` contains "California"; HU `knowsAbout`/offers/footer services keep the fixed order.
- **Parity:** new About prototype; home page parity updated for the copy changes.

## Out of scope

Renaming the subdomain, site key or file names; Google Business Profile, social bios and the spoken pitch (handed to the client); "Licensed and insured"; phone number or booking link in copy (the site already pulls the phone from the CMS); a full voice rewrite of Approach/Services/Quote; Logistics and Multimedia About pages; the logo spelling.

## Open items for the client

- The client's GBP summary, social bios and pitch say "Upgrades": tell the client to switch them to "Upgrade" too, so every platform matches.
- Home `<title>` grows to ~98 characters; Google shows about 60. Acceptable, or shorten to "Accent Walls, TV Units & Outdoor Builds in San Diego & Chula Vista"?
