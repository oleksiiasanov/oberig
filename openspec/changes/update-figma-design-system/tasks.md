## 0. Before starting
- [ ] 0.1 Archive `update-calm-accent-color` (already live) so this change modifies the current requirement
- [x] 0.2 Decide theme default (dark), logo (new Figma logo, neon removed), release (long-lived branch, no production until owner says)
- [ ] 0.3 Confirm the dark-mode value of every `Green/*` variable

## 1. Foundation
- [ ] 1.1 Add Montserrat woff2 files (latin + cyrillic; 400/500/700/800) to `public/fonts/` with `@font-face` and preloads
- [ ] 1.2 Rebuild `:root` from the Figma variables (colour, spacing, padding, radius, shadow, type scale) with light and dark sets; alias the old token names
- [ ] 1.3 Add theme state: `data-theme` on `<html>`, a pre-paint script in `index.html`, persistence in `localStorage`, and `color-scheme`
- [ ] 1.4 Replace hard-coded colours, font sizes and radii in `src/styles.css` with tokens
- [ ] 1.5 Consolidate breakpoints to 600 / 1024 / 1440
- [ ] 1.6 Replace the logo with the new Figma logo (header, footer, favicon check) and remove the neon tokens
- [ ] 1.7 Update `scripts/check-content.mjs` and `AGENTS.md` guards (accent `#acd464`, no neon, no `#000000`, no bronze theme)

## 2. Shared components
- [ ] 2.1 Button variants (main, secondary, icon, outline icon, text + icon, outline text + icon) in `CTAButtons`
- [ ] 2.2 Headings (`SectionHeader`), Tag, Tags cloud, Badge
- [ ] 2.3 Header: menu, language, theme switch, shopping bag (empty / active / full), dropdown and mobile menu
- [ ] 2.4 Footer with social icons
- [ ] 2.5 FAQ card (open / closed), YouTube video, divider
- [ ] 2.6 Form controls: text input, checkbox, arrows, carousel
- [ ] 2.7 Product card, specification row, floating kit bar
- [ ] 2.8 Cart item, suggested accessory, thanks pop-up
- [ ] 2.9 Icons from the Figma library (shield, clock, distance, check, plus, cross, trash, drone types)

## 3. Pages (in the order the owner sends the Figma links; checked at 375 / 768 / 1440 in both themes against the Figma frame)
- [ ] 3.1 Home (Hero, ProductOverview, Tools, SocialReels, FAQ, FinalCTA)
- [x] 3.2a Catalog page `/shop` from the Figma catalog frames, linked from the header
- [x] 3.2b Live CRM catalog, variant content, VAT prices and stock. Publish the reviewed CRM catalog before deploying the site.
- [x] 3.2c Product pages `/shop/<id>` with the order bar; point the home and catalog cards (`productHref` in `src/data/shop.js`) to them
- [x] 3.3 Checkout `/cart` with the "order sent" pop-up (texts in `src/data/checkout.js`)
- [x] 3.4a Service page `/service` (no Figma frame: built from the design system)
- [x] 3.4b Repair request form `/service-request` (checkout form controls)
- [x] 3.5 Manual overview and all sections (no Figma frame: built from the design system)
- [x] 3.6 News list and post
- [x] 3.7a English texts for the redesigned pages (`src/data/en/`; `tests/translations.test.mjs` fails when one is missing)
- [x] 3.7 Payment and delivery

## 4. Cleanup and release
- [ ] 4.1 Remove old token aliases and leftover hard-coded values
- [ ] 4.2 Check WCAG AA contrast for text/background pairs in both themes
- [ ] 4.3 `npm run check` passes; `openspec validate update-figma-design-system --strict --no-interactive` passes
- [ ] 4.4 Swap every placeholder (old) image for the new image once it is ready
- [ ] 4.5 Keep `feat/figma-redesign` updated from `main` while the redesign is in progress
- [ ] 4.6 Publish only when the owner decides the whole site is ready

## Orders spreadsheet compatibility
- [x] Read Ukrainian CRM variant labels in the standalone Orders script for new rows and notifications. Preserve stored order identity, historical rows and prices.
- [ ] Prime labels and update the existing Apps Script deployment at release.
