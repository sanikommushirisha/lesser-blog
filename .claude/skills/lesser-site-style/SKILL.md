---
name: lesser-site-style
description: The Lesser Tax marketing site and blog design system, as rebuilt from the Figma "Lesser Tax Website" file (DES-13). Use it FIRST, before writing any UI, whenever you build, restyle or review a component, section, page, navbar, footer, card, button, hero, FAQ, pricing block or landing page in the lesser-portfolio/lesser-blog repo (lesser.tax pages, /offers/*, /business/*, /nris, /blog). Covers colours, fonts, the home-ui primitives to import, layout and spacing, card and section patterns, motion, and a review checklist. Not for the client portal (app.lesser.tax); that has its own lesser-style skill in the lesser repo.
---

# Lesser site style (Figma redesign, DES-13)

The marketing site was rebuilt from the Figma file **"Lesser Tax Website"** between 5 and 9 Dec 2026. New components must look like they came from that file, so they match the home page, not the older pages.

The look is **clean, white and teal**: white page sections, one deep teal, a mint accent word in headlines, big rounded cards with soft shadows, and a bold display face for titles. It is not the old cream/pill look.

## Reference pages (read these before inventing a pattern)

| Page | Why it is a reference |
| --- | --- |
| `/` (`client/src/pages/landing.tsx` and `client/src/components/home/*`) | Every section type: hero, tabs, comparison, pricing, steps, security, reviews, FAQ, CTA. Figma desktop frame `247:497595`, phone frame `375:99984`. |
| `/business/partnerships` (`pages/partnerships.tsx`) | Newest page on the shared tokens. Figma frame `136:124320`. |
| `/business/realestate` (`pages/re-pricing.tsx`), `/business` (`pages/business.tsx`) | Hero with background art, deadline panel, Lesser vs CPA, official sources. |
| `/offers/nextdoor` and the other five `/offers/*` (`components/offers/offer-page.tsx`) | One layout, per-page content and banner photo. Add a new offer through `OfferContent`, not a new layout. |
| `/nris` (`pages/nris.tsx`) | Restyled with the same tokens. |
| `/blog` (`blog/src/*`) | Same navbar, footer and font, in a separate Tailwind v4 app. |

Do not copy the older pages (`/tools/*`, `/newsletters/*`, `/webinars*`, `/marketplace`). They were not part of DES-13.

When a Figma link or node id is given, load the `figma:figma-design-to-code` skill and read the frame with `get_design_context` first. The Figma values win over this file.

## Rule 1: import the primitives, do not retype them

`client/src/components/home/home-ui.tsx` is the source of truth. Import from it:

| Need | Import |
| --- | --- |
| Page side padding (120px at 1920, 20px on phones) | `GUTTER` |
| Content column (max 1680px) | `COLUMN` |
| Hero title (100px, phone 60px) | `H1` |
| Section title (80px, phone 48px) | `H2` |
| Card or step title (48px, phone 32px) | `H3_48` |
| Plan or feature title (32px) | `H3_32` |
| Big number in a card or tile (48px) | `AMOUNT_48` |
| Plan price (60px) | `PRICE_60` |
| Any other display-face text | `DISPLAY` |
| Body copy (16px phone, 18px/36px desktop, medium weight) | `BODY` |
| Centered or left section heading plus intro | `SectionIntro` |
| Primary button (teal pill, 52px, arrow) | `TalkToExpertButton` (`light` on dark teal, `label` to change text) |
| Image folder, sign-up URL | `IMG` (`/images/home-v2`), `SIGNUP_URL` |

If a pattern appears on two pages, add it to `home-ui.tsx` or `components/home/` and import it. Do not paste a second copy. `partnerships.tsx` and `offer-page.tsx` each keep local `CARD`, `BODY` and `SECTION_PAD` constants; if you add a third page, move them into `home-ui.tsx` first.

## Colours

The new pages use plain hex values from Figma. Use only these:

| Role | Value |
| --- | --- |
| Page and section background | `bg-white` (sections are white, not cream) |
| Main text and titles | `#1d2826` (some sections use `black`) |
| Brand teal: buttons, featured cards, icon badges | `#07695c`, hover `#055247` |
| Accent word in a headline, small highlights | `#28a291` |
| Dark green panel (CTA card) | `#1a342f` |
| Dark charcoal (traditional card, offer hero base) | `#25312f` |
| Mint panel behind product screenshots | `#dfffed` (with the `step-pattern.webp` tile) |
| Light tints | `#ecfffc`, `#fafafa`, `#f6f6f6` |
| Muted grey text and number badges | `#778491`, `#6b7280` |
| Card and divider border | `#eee` |
| Bad/negative (e.g. "REACTIVE") | `#ff3838` |
| Success (status only) | `#059669` |
| Highlight sparkle in art | `#ffd979` |

Rules:
- One teal. Do not add a third green. `#07695c` for solid fills, `#28a291` only as a text accent.
- White text on teal or dark green. Teal text only on white.
- The older tokens in `tailwind.config.ts` and `index.css` (`#034f46` brand green, `--background` cream, `lesser.*`, shadcn `primary`) still serve the older pages and shared widgets. Do not use them in a new Figma-style section; they will look off next to the new teal.
- Do not use gradients as decoration, purple/blue accents, or pure black shadows.

## Type

- **Display face: Parafina Trial Bold S** (`font-display`, loaded from `/fonts/parafina-trial-bold-s.woff2`). All titles, prices and big amounts. Always weight bold, `tracking-normal`. Use the `H1`/`H2`/`H3_*` constants: below 1024px they blend between the phone (440px) and desktop (1920px) Figma values with `clamp()`; from 1024px up they follow the Figma pixel (see "Laptop scaling" below).
- **Everything else: Plus Jakarta Sans** (`font-sans`).
- The display font has no `$`, `%` or straight apostrophe. They fall back to Plus Jakarta Sans automatically through `--font-display`. Do not "fix" this.
- `font-serif` is **not** a serif here; it is a bold sans. Use `.font-eb-garamond` only if a design asks for a real serif.
- Buttons and small labels: 14px, `font-extrabold`, line height 24px.
- Highlight one phrase in a title with `<span className="text-[#28a291]">`. One highlight per title.
- Titles that wrap get `[text-wrap:balance]` (`SectionIntro` already does this).

## Layout and spacing

- Every section: `<section className={`bg-white py-[60px] ${GUTTER}`}>` containing `<div className={`${COLUMN} flex flex-col gap-[60px]`}>`.
- Larger top or bottom padding uses `clamp(60px,6.25vw,120px)`.
- Section intro first, then content, with a 60px gap between them.
- Sizes are the Figma pixel values at 1920px. Write them with the Figma pixel unit (next section), not as fixed `px`. `lg:` (1024px) is the desktop switch and the phone menu is used below it.
- Two-column rows: `lg:flex-row`, gap `clamp(48px,6.25vw,120px)`, text column about 32% to 46%, image `flex-1`. Alternate the order with `lg:flex-row-reverse`.
- Mobile order: image first (`order-first lg:order-none`) when the image is the point of the row.

## Laptop scaling: the Figma pixel (`--fx`)

The pages are drawn at 1920px wide. A fixed `px` value looks about 30% too big on a 1366px laptop, so desktop sizes use one unit, `--fx` (defined in `client/src/index.css` and in `blog/src/index.css`):

- Below 1024px `--fx` is `1px`, so phones and tablets are exactly as designed.
- From 1024px up it is `100vw / 1920` (never above `1px`, never below `0.5px`). At 1920 it is `1px`, so the Figma match is unchanged; at 1366 everything is about 71% of the Figma size.

Rules for new or edited components:

- Write every Figma size as `calc(N*var(--fx))`: `w-[calc(400*var(--fx))]`, `p-[calc(32*var(--fx))]`, `gap-[calc(60*var(--fx))]`, `rounded-[calc(20*var(--fx))]`. This includes Tailwind's rem steps (`p-8`, `gap-12`) when they are 20px or more; leave borders and anything under about 6px as plain `px`.
- Text gets a floor so it stays readable: `text-[length:max(16px,calc(18*var(--fx)))]` (body), `text-[length:max(29px,calc(48*var(--fx)))]` (floor is about 0.6 of the Figma size, never below 16px for body). Line heights: `leading-[max(23px,calc(36*var(--fx)))]`. Text at 16px or less stays fixed.
- Import `H1`, `H2`, `H3_48`, `H3_32`, `AMOUNT_48`, `PRICE_60`, `BODY`, `GUTTER`, `COLUMN` from `home-ui.tsx`; they already do this. Do not add a `2xl:` step to a gutter or padding (it leaves 1024 to 1535px wrong); use one `lg:` value.
- Anything tied to the navbar height (top padding under it, a sticky `top`, `scroll-mt`) uses the navbar's own value: `max(64px,calc(100*var(--fx)))`.
- Existing `clamp(min, N vw, max)` values where `N vw` is the Figma size divided by 19.2 are already proportional; leave them.
- Check a new page at 1280, 1366, 1440, 1536 and 1920 (and 1024, 768, 390): no horizontal scroll, the same composition at every desktop width, and 1920 and phone unchanged. Hero A and hero B on the home page are different layouts: test `/?hero=b` too (headless Chrome is always sent hero A).

## Components and patterns

**Cards.** Radius 20px on the home page, 24px to 32px on `/business/*` and `/offers/*`. White fill, `border border-[#eee]`, shadow `shadow-[4px_4px_30px_rgba(0,0,0,0.05)]` (the cards use `0.045` to `0.05`). Padding 32px. A featured card is solid `#07695c`, white text, shadow `4px 4px 30px rgba(0,0,0,0.2)`, and sits higher than the others (the plan cards push the others down with `lg:mt-[60px]`).

**Icon badge.** Round or 20px-radius square, solid `#07695c`, white icon, 80px at desktop. On security cards it overlaps the top edge (`absolute left-1/2 -top-[27px] -translate-x-1/2`).

**Number badge.** 60px circle, `bg-[#f6f6f6]`, `text-[#778491]`, 16px extrabold.

**Pill tabs.** Wrapper `lg:rounded-[99px] lg:bg-[#fafafa] lg:p-3`; tabs are pills; the active tab is teal. On phones the tab row scrolls sideways with the scrollbar hidden.

**Comparison cards.** Teal card for "The lesser way", `#25312f` for the traditional side, white pill label at the top, dashed 3px white divider above the footer line.

**Dark CTA card.** `rounded-[32px] bg-[#1a342f]`, title and button left, photo right, topographic SVG behind.

**FAQ.** Title left, questions right, `border-b border-[#eee] py-5`. Answers stay in the HTML when closed (collapse by height) so crawlers read them. Use `FaqSection` with an `items` prop; pair it with `FaqJsonLd`.

**Steps.** Numbered text beside a mint card (`bg-[#dfffed]` with the `step-pattern.webp` tile) holding a product screenshot.

**Hero.** White background with `HeroBackground`, h1 with one `#28a291` phrase, 18px body, one `TalkToExpertButton`, photo right with `rounded-[20px]`. Hero on dark pages: dark base `#25312f` with a darkened, slightly blurred full-width photo (offer pages).

**Buttons.** Primary is the teal pill (`TalkToExpertButton`): `h-[52px] rounded-[99px] px-10`, hover `#055247`. On teal or dark backgrounds use `light` (white pill, teal text). Do not create square, outlined or small-radius variants without a Figma frame for them.

**Navbar and footer.** Never hand-write them.
- Site: `<SharedNavbar variant="individual" | "business" sourcePage="/path" cta={...} />` (the Figma bar is the default; `transparentTop` when a hero art shows behind it) and `<HomeFooter stackOnMobile />` or `<SiteFooter />`.
- Blog: `blog/src/components/Nav.tsx` and `Footer.tsx`, which use the shared `shared/marketing-footer.tsx`.

**Images.** Put new art in `client/public/images/<page>/` as `.webp` (SVG for icons). Always give `width` and `height`, a real `alt` (or `alt=""` with `aria-hidden` for decoration), `loading="lazy"` below the fold, and `fetchpriority="high"` on the hero image only.

**Motion.** Keep it small: `hero-fade-up` for the hero text, `transition-colors` on buttons. Anything that animates must stop under `prefers-reduced-motion` (see `index.css`).

## Accessibility and SEO inside components

- One `h1` per page, then `h2`, `h3` in order. Pick the size with the constants, never by choosing the tag.
- `<section aria-labelledby="...">` with the heading's `id`.
- Add `data-testid` to sections, cards and CTAs (`section-pricing`, `card-plan-99`, `button-cta-final`).
- Link text says where it goes. Buttons that sign people up use `SIGNUP_URL`.
- Page copy, meta tags, schema and internal links follow the `lesser-seo` skill. Load it too when you add a page.

## How to build a new component

1. Find the closest section in the reference table above and read it.
2. If a Figma frame exists, read it with `get_design_context` and take its sizes, not guesses.
3. Compose from the `home-ui` constants and the patterns above. Add a new constant to `home-ui.tsx` only if two places need it.
4. Put a reusable section in `client/src/components/home/` (or `components/offers/` for the offer layout); keep a page-only piece in the page file.
5. Check it on a 1920px desktop, a 1024px laptop and a 440px phone. Run `npm run check` (types) and open `npm run dev` (port 5000) for the site or `cd blog && npm run dev` (port 5173) for the blog.
6. Go through the checklist.

## Review checklist

- [ ] Section is `bg-white`, uses `GUTTER` and `COLUMN`, 60px rhythm.
- [ ] Titles use `H1`/`H2`/`H3_*`/`SectionIntro` (display face), body uses `BODY`.
- [ ] Only the colours in the table; one teal; accent word is `#28a291`.
- [ ] Buttons are `TalkToExpertButton`; navbar and footer are the shared ones.
- [ ] Cards: white, `#eee` border, soft offset shadow, 20px to 32px radius.
- [ ] No cream background, no `#034f46`, no shadcn `primary` in new sections.
- [ ] Phone layout checked at 440px; no horizontal scroll; image order sensible.
- [ ] Desktop sizes use `calc(N*var(--fx))` with text floors; checked at 1280, 1366, 1440, 1536 and 1920.
- [ ] Images have width, height, alt; below-the-fold images are lazy.
- [ ] Heading order, `aria-labelledby`, `data-testid` present.
- [ ] Motion respects reduced-motion.
- [ ] If it is a new page: route in `client/src/routes.tsx`, meta in `shared/page-meta.ts`, and the `lesser-seo` checklist done.
