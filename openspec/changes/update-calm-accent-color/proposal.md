# Change: Calm green accent across the site

## Why
The neon green accent (`#a2fb0a`) is too bright for text, icons and buttons. A calmer green reads better and keeps the brand feel; the neon stays as the logo color.

## What Changes
- Site accent (`--accent`) becomes `rgb(156, 194, 94)` / `#9cc25e`, with `#b4d585` (soft) and `#6f8f3e` (muted) shades.
- The neon `rgb(162, 251, 10)` / `#a2fb0a` moves to `--brand-neon` and is used only for the logo (including the text fallback logo).
- `scripts/check-content.mjs` and `AGENTS.md` guard the new colors.

## Impact
- Affected specs: `fpv-detector-landing` (Visual System And Responsiveness)
- Affected code: `src/styles.css`, `scripts/check-content.mjs`, `AGENTS.md`
