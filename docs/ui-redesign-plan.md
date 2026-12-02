# UI Redesign Plan

## Audit findings

### Nav / layout (`src/components/layout/sideDrawer.tsx`, `footer/footer.tsx`)
- MUI (`@mui/material`, `@mui/icons-material`, `@emotion/*`) used only in sideDrawer + one `Box` in footer → whole dep removable.
- `CssBaseline` injects global resets that fight `styles/globals.scss`.
- No active-route highlight in sidebar; footer has one (inline hardcoded orange).
- Nav links unprefixed (`/works`) → every click hits proxy redirect to `/{lng}/works` (extra round trip).
- Language switcher commented out → no way to switch EN/ES in UI.
- Breakpoint mismatch: sidebar uses MUI `md` (900px), footer offset uses `sm` (600px) → footer misaligned 600–900px.
- `<ListItemButton>` nested in `<Link>` → button-in-anchor, weak focus styles; `aria-label="mailbox folders"` leftover from MUI demo.
- Categories flat list w/ same Explore icon for all; no grouping under "Works".

### Single artwork gallery (`works/single-artwork-page/artwork.tsx`)
- Each image = separate route; swipe calls `router.push` → full RSC navigation per image.
- Swipe fires on first `touchmove`, no distance threshold → accidental navigations, vertical-ish scrolls misfire.
- Prev/next arrows hidden <600px; mobile relies on "swipe" text nobody reads.
- No thumbnails, no dots → no affordance there are more images.
- No zoom/enlarge; `viewport.maximumScale: 1` (`app/[lng]/layout.tsx`) even blocks pinch-zoom (a11y violation).
- No keyboard nav (←/→), no focus states; `<span role="button">` inside `<Link>`.
- "Image X out of Y" hardcoded English.
- Page computes plaiceholder for *all* images already → data for thumbnails exists for free.

### Other
- Two identical `globals.css` (`app/globals.css`, `app/[lng]/globals.css`) + `styles/globals.scss`; the css one flips body to black on `prefers-color-scheme: dark` while components hardcode light greys → broken dark-mode look.
- No design tokens: ~15 ad-hoc greys (`rgb(226,225,225)`, `#e9ecef`, `rgb(110,110,110)`…), dated `text-shadow` on body text.
- Home video: no `playsInline` (iOS won't autoplay), empty `poster`, ignores `prefers-reduced-motion`.
- Resume in `hero.tsx` hardcoded English, ~150 lines JSX; better as data (md/json per lng).
- `artworks-grid.module.scss` / `categories-grid.module.scss` and the two card scss files near-duplicates.
- `position: fixed` parallax backgrounds (category hero, grid bg) janky on iOS.
- `animate.css` imported for a single fadeInUp.
- Contact form: no `required`, tiny low-contrast grey inputs, `height: 90vh` container; `react-toastify` adds CSS + dep.
- Press page: plain unstyled list, typos ("Septenber"), headings English-only.
- Footer: `©2021` hardcoded; social icons from `react-icons` (heavy) with brand colors clashing w/ black footer.
- Hover `scale(0.97)` on cards (shrinks on hover — reads as pressed).

## Plan

### Phase 0 — Foundation
1. Add Tailwind v4 + `shadcn` init (coexists w/ SCSS modules; migrate per component).
2. Define tokens in CSS vars: neutral palette, accent (`#f79523` sinfronteras orange), radii, type scale; serif headings (Cormorant/Playfair/Fraunces) + sans body.
3. Add `lucide-react`; `cn` util.
4. Remove duplicate `globals.css` files; decide light-only vs real dark theme.
5. Drop `maximumScale: 1` from viewport.

### Phase 1 — Nav shell (removes MUI)
1. New `components/layout/site-header.tsx` + `mobile-menu.tsx`; remove sidebar offset from layout + footer (fixes breakpoint bug).
2. Desktop: sticky top bar — logo, Works dropdown (category thumbs), Press, Contact, lang toggle; hide-on-scroll; transparent over home video.
3. Mobile: slim sticky top bar (logo + menu) + shadcn `Sheet` (Radix: focus trap, Esc, overlay, scroll lock); auto-close on navigate.
4. Lng-prefixed hrefs via helper (`localeHref(lng, path)`).
5. Restore language switcher (EN/ES toggle preserving path).
6. Footer: plain markup, lucide/simple-icons monochrome, dynamic year.
7. Uninstall `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`; verify bundle drop.

### Phase 2 — Artwork gallery
1. Server page passes *all* image props (already computed) to client.
2. Main viewer = Embla carousel (shadcn `Carousel`): native-feel swipe w/ threshold, momentum, no route nav per slide.
3. Overlay prev/next buttons on image at all sizes (larger tap targets on mobile), counter pill "3 / 7" (i18n).
4. Thumbnail strip below (Embla synced), active thumb highlighted, scroll-snaps, click to jump; desktop variant can be vertical.
5. URL sync: on slide change `history.replaceState` → `/works/{cat}/{art}/{img}` stays shareable/SEO; initial slide from route param. Keep `generateStaticParams`.
6. Keyboard ←/→, focus-visible rings, `aria-roledescription="carousel"`, live region for slide label.
7. Lightbox: click/tap image or expand icon → fullscreen overlay w/ pinch/wheel/double-tap zoom + pan, swipe between images, Esc close. Options: `yet-another-react-lightbox` + Zoom plugin (recommended) or custom on shadcn `Dialog`.
8. Remove "swipe" hint text + `sr_preload` hack (Embla preloads neighbors).
9. Layout refresh: image area dominant, metadata (title/materials/size/year) as clean side panel desktop / below on mobile; description at readable measure (~70ch).

### Phase 3 — General polish
1. Shared `ArtGrid` + `Card` component replacing 2× grid + 2× card scss; hover = subtle lift/zoom of image, caption overlay.
2. Category hero: replace `position:fixed` parallax w/ `next/image` hero + gradient; CSS fade-in (drop `animate.css`).
3. Home: video `playsInline`, real poster frame, reduced-motion fallback; About/CV moved to `data/{lng}/about.md`, CV as timeline w/ year column.
4. Contact: shadcn `Input`/`Textarea`/`Label`/`Button`, `required` + inline errors, `sonner` replacing `react-toastify`.
5. Press: grouped cards per exhibition, external-link icons, fix typos, i18n headings.
6. 404 / offline / error pages restyled w/ shared tokens.
7. Remove `react-icons` once replaced.

### Phase 4 — Verify
1. Browser pane: mobile (375) / tablet (768) / desktop for every page; both langs.
2. Keyboard-only + screen-reader pass on nav + gallery.
3. `pnpm lint`, `pnpm build`, Lighthouse (a11y, CLS, LCP) before/after.

Suggested PRs: Phase 0+1 → PR1, Phase 2 → PR2, Phase 3 split per page.

## Decisions (2026-12-02)
- Stack: Tailwind v4 + shadcn, SCSS modules migrated incrementally.
- Theme: light only; remove prefers-color-scheme dark rule.
- Zoom: yet-another-react-lightbox (+ Zoom, Thumbnails plugins).
- Desktop nav: **top bar** (replaces sidebar) — sticky slim header, logo left; Works dropdown w/ category thumbnails, Press, Contact, lang toggle right; hide on scroll down / show on scroll up; transparent over home video, solid after scroll. Mobile: top bar + fullscreen Sheet menu. Footer no longer needs sidebar offset.
- Fonts: serif headings (Cormorant/Playfair/Fraunces — pick in Phase 0) + sans body.
- About/CV: `data/{lng}/about.md`, ES translation drafted for review, timeline layout.
- Press: translate UI labels only; article titles stay original. Group articles by language (German / English / Spanish), then by exhibition. No German site locale.
