# Design: Figma design system → site tokens

Source: Figma file `TkLqF2uzzXFDuJ38z6uNBz` ("Miltech research"), section "Design system" (`447:5948`).

## Context
- Stack stays the same: React 19, Vite, plain CSS with custom properties. No Tailwind (the Figma MCP's Tailwind output is translated into this CSS).
- `src/styles.css` has 30 `:root` tokens, but about 48 hex and 116 `rgb(a)` values outside `:root`, 25 distinct font sizes, and nine different `min-width` breakpoints (520–1040px).
- The Figma variables have light and dark values. The connector returned light values as fallbacks inside component code and some dark values from `get_variable_defs`. Every pair still needs confirming against the Figma variable modes (see Open questions).

## Decisions

### 1. Token naming
CSS token names follow the Figma variable path, so a Figma name can be searched in the code:
`Green/text/primary` → `--text-primary`, `Spacing/S` → `--space-s`, `Corner radius/M` → `--radius-m`.
Old names (`--bg`, `--text`, `--muted`, `--accent`, `--surface`, `--line` …) stay as aliases while pages migrate, then are removed.

### 2. Colour mapping

| Figma variable | CSS token | Light | Dark (to confirm) | Replaces |
|---|---|---|---|---|
| Green/background/page | `--bg-page` | `#fcfdf9` | — | `--bg` `#07101a` |
| Green/text/primary | `--text-primary` | `#172211` | — | `--text` |
| Green/text/secondary | `--text-secondary` | `#4c5944` | — | `--muted`, `--dim` |
| Green/border/subtle | `--border-subtle` | `#cdd6c4` | — | `--line` |
| Green/accent/primary | `--accent` | `#acd464` | `#acd464` | `--accent` `#9cc25e` |
| Green/accent/text | `--accent-text` | `#5e7f2e` | `#cce68b` | `--accent-soft`, `--accent-muted` |
| Green/text/on-accent | `--text-on-accent` | `#182010` | — | — |
| Green/surface/tag | `--surface-tag` | `#eff1ec` | — | `--surface-soft` |
| Green/surface/badge | `--surface-badge` | `#11160a` | — | — |
| Green/text/on-badge | `--text-on-badge` | `#ffffff` | — | — |
| Green/surface/product | `--surface-product` | `#e8efdb` | `#222b1d` | — |
| Green/surface/card | `--surface-card` | — | `#222b1d` | `--surface` |
| Green/surface/subtle | `--surface-subtle` | — | `#2c3823` | `--surface-strong` |
| Green/surface/section | `--surface-section` | — | `#182015` | `--bg-deep` |
| Green/surface/banner | `--surface-banner` | `#acd464` | — | — |
| Green/text/on-banner | `--text-on-banner` | `#182010` | — | — |
| Green/controls/surface-active | `--control-active` | `#e4e4e4` | — | — |
| Green/controls/surface-inactive | `--control-inactive` | `#f0f0f0` | — | — |
| Green/artwork/glow | `--glow` | `#acd464` | — | — |
| UI/Shadow/Default | `--shadow` | `0 4px 10px rgba(0,0,0,.1)` | — | `--shadow` |

The neon `--brand-neon` (`#a2fb0a`) is removed; the logo comes from the Figma home page design.

### 3. Spacing, radius, layout
- Spacing: `--space-3xs: 8px`, `--space-2xs: 12px`, `--space-xs: 16px`, `--space-s: 24px`, `--space-m: 32px`.
- Padding: `--pad-card: 24px`, `--pad-full: 40px`.
- Radius: `--radius-m: 20px` (FAQ, panels), `--radius-pill: 999px` (tags), and a two-corner card shape `--radius-card: 16px` applied top-left and bottom-right only (product card, badge). Buttons have **square corners**.
- Breakpoints are reduced to three: `600px`, `1024px`, `1440px` (the Figma desktop frame). Content max width is confirmed against the page frames.

### 4. Typography
- Montserrat from `public/fonts/` (woff2, `latin` + `cyrillic` subsets, weights 400/500/700/800), `font-display: swap`, preloading the 400 and 700 weights. Self-hosting avoids a third-party request and keeps the CSP simple.
- Type scale tokens (desktop; mobile sizes use `clamp()` and are confirmed with the mobile frames):

| Token | Size / line height | Weight | Case / tracking | Figma |
|---|---|---|---|---|
| `--type-h1` | 60 / 60 | 700 | — | H1 |
| `--type-h2` | 36 / 1.2 | 800 | uppercase | H2 |
| `--type-h3` | 28 / 32 | 700 / 800 | uppercase on cards | H1 sub, Product card title |
| `--type-h4` | 20 / 1.2 | 800 | — | FAQ title |
| `--type-body` | 16 / 1.3, −0.48px | 400 | — | FAQ body |
| `--type-tag` | 14 / normal | 500 | — | Tag |
| `--type-button` | 16 / normal, 1.12px | 700 | uppercase | Button |
| `--type-badge` | 14 / normal, 0.98px | 700 | uppercase | Badge |

### 5. Theme switch
- `data-theme="dark|light"` on `<html>`. **Dark is the default** for every first visit, whatever the system preference; light is the secondary option. The choice persists in `localStorage` like the language choice, and is applied before first paint by a small inline script in `index.html`, so the page does not flash.
- `color-scheme` follows the active theme.
- This is not the removed bronze theme: both themes use the same green system.

### 6. Rollout order
1. Tokens, fonts and theme plumbing, with old names aliased. The site looks different but works the same.
2. Shared components (Button, Tag, Badge, headings, Header, Footer, FAQ card, inputs).
3. Pages, in the order the owner sends them, each checked in the browser at 375 / 768 / 1440 against the Figma frame in both themes.
4. Remove the aliases and leftover hard-coded values; tighten `check-content.mjs`.

## Risks
- The whole redesign lives on the long-lived branch `feat/figma-redesign` and is not published until the owner decides the full site is ready. `main` keeps receiving production fixes, so the branch is regularly updated from `main` to avoid a painful merge at the end.
- Missing images: the current site images are used where new ones are not ready, and each placeholder is listed in tasks so none is forgotten.
- Contrast: `#acd464` on `#fcfdf9` is too low for text. Accent text uses `--accent-text` (`#5e7f2e`) and the accent is used for fills only. Each pair is checked for WCAG AA.
- Product renders were made for a dark background. Images may need light-background versions; the Figma product card uses `DetectorOberig_v2_SoftLight`.

## Open questions
1. Confirm the dark-mode value of every `Green/*` variable (only some are known); the dark set is now the primary one.
2. Page frame links: sent one by one by the owner, starting with the home page.
