## 1. Addresses
- [x] 1.1 `/en` root for every page; links, language switch and back button keep the language
- [x] 1.2 Remove country and browser language detection

## 2. Search
- [x] 2.1 Title, description, canonical and `hreflang` for every page in both languages (`src/data/seo.js`, `src/lib/pageMeta.js`)
- [x] 2.2 Ready-made HTML for every page at build time, `404.html` for unknown addresses
- [x] 2.3 Generated sitemap with both languages; Vercel rewrites for all pages

## 3. FAQ
- [x] 3.1 All answers open on the home and product pages

## 4. Checks
- [x] 4.1 `tests/pages.test.mjs`, `npm run check`, browser check of both languages on desktop and phone
- [ ] 4.2 After release: check redirects and pages on the live domain, submit the sitemap in Google Search Console (owner)
