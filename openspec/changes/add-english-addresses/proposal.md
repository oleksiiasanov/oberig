# Change: Give English its own addresses and make every page readable for search engines

## Why
Both languages share one address, almost every page names the home page as its main version, and the page text appears only after the site's code runs. Search engines can therefore keep one language at most and may leave out the catalog, products, manual and service pages.

## What Changes
- Ukrainian stays at the current addresses; English lives under `/en` (`/en/shop/detector`). The address alone decides the language. **BREAKING**: the language is no longer guessed from the visitor's country (`ipapi.co`) or browser, and is no longer stored.
- Every page has its own title and description in both languages, its own canonical address and `hreflang` links to the other language.
- The build writes ready-made HTML for every page in both languages from the real React pages, replacing the news-only script, and generates `sitemap.xml`.
- FAQ answers on the home and product pages are always open.
- `/cart` and `/questionnaire` stay out of search. The old `/order` page names `/shop` as its main version.

## Impact
- Affected specs: `fpv-detector-landing`
- Affected code: `src/App.jsx`, `src/entry-server.jsx`, `src/lib/{locale,language,pageMeta,head,manualSections,newsMeta}.js`, `src/data/seo.js`, `scripts/prerender.mjs`, `vite.config.js`, `vercel.json`, components with internal links
- Part of the redesign: released together with `update-figma-design-system`
