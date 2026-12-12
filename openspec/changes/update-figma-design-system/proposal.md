# Change: Rebuild the site's look on the Figma design system

## Why
The site has a new design in Figma ("Miltech research" file, page "website design", section "Design system", node `447:5948`). Today's site is a dark-only theme with system fonts and about 160 hard-coded colours and 25 ad-hoc font sizes in `src/styles.css`, so a restyle cannot be done by changing a few values. We first move the site onto the Figma tokens, then rebuild components and pages against the Figma frames. Checkout, cart, orders, CRM and content logic stay as they are.

## What Changes
- **Design tokens:** `src/styles.css` `:root` is rebuilt from the Figma variables (`Green/*` colours, `Spacing/*`, `Padding/*`, `Corner radius/*`, `UI/Shadow/Default`). Hard-coded colours, font sizes and radii are replaced with tokens.
- **Dark theme stays the default**, rebuilt on the Figma dark values. A **light theme** (page `#fcfdf9`, text `#172211`) is added as the secondary option, with a **dark/light switch** in the header, as in the Figma `theme mode` component.
- **Typography:** Montserrat, self-hosted (Latin + Cyrillic, weights 400/500/700/800). Scale from Figma: H1 60/60 Bold, H2 36/1.2 ExtraBold uppercase, card title 28 ExtraBold uppercase, FAQ title 20/1.2 ExtraBold, body 16/1.3, tag 14 Medium, button and badge Bold uppercase with tracking.
- **Accent:** the interface accent changes from `#9cc25e` to the Figma `Green/accent/primary` `#acd464`.
- **BREAKING (brand):** the logo is replaced by the new logo from the Figma home page design. The neon `#a2fb0a` and its `--brand-neon` tokens are removed.
- **Images:** where new images are not ready, the current site images are used until replacements arrive.
- **Components** restyled or added to match the Figma library: Header, Menu, Language, Shopping bag (empty / active / full), Footer, Dropdown menu, Button (main / secondary / icon / text + icon / outline variants), Arrows and Carousel, Checkbox, Text input, H1/H2, Tag and Tags cloud, Badge, FAQ card (open / closed), YouTube video, Divider, Product card, Specification row, Floating kit bar, Cart item, Suggested accessory, Thanks pop-up, Icons (including drone-type icons).
- **Pages** are rebuilt one by one against the Figma page frames: home, catalog and product, cart and checkout, service request, manual, news, payment and delivery.
- `scripts/check-content.mjs` and `AGENTS.md` guards are updated to the new tokens.
- Copy is **not** taken from Figma placeholder text. Public copy stays in `src/data/content.js` and its claim rules (for example, the Figma sample FAQ text contains the banned "сліпих зон" wording).

## Impact
- Affected specs: `fpv-detector-landing` (Visual System And Responsiveness, Motion And Accessibility; new Theme Switch requirement)
- Affected code: `src/styles.css`, `src/components/*`, `src/App.jsx` (theme state), `src/components/Brand.jsx` and logo assets in `public/` (new logo), `index.html` (font preload, `color-scheme`), `public/fonts/`, `scripts/check-content.mjs`, `AGENTS.md`
- Not affected: `src/lib/*` checkout, order, CRM and catalog logic, `crm/`, Apps Script
- Release: built page by page on the long-lived branch `feat/figma-redesign`. Nothing is published to production until the owner decides the whole site is ready.
- Overlap: `update-calm-accent-color` modifies the same requirement and should be archived before this change is applied.
