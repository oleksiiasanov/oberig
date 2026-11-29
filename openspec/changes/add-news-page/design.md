## Context
The site is a client-rendered Vite + React SPA: every route serves the same `index.html` with home-page meta tags and an empty `#root`. Google can render JavaScript, but slowly and not always; other crawlers and link previews read only the raw HTML.

## Decisions
- Decision: a small Vite build plugin (`scripts/prerender-news.mjs`, run in `closeBundle`) writes `dist/news/index.html` and `dist/news/<id>/index.html` from the built `index.html`, replacing the head meta and putting the post's static HTML inside `#root`. React's `createRoot` replaces that markup when the app starts, so visitors get the normal SPA.
- Decision: prerendered HTML is Ukrainian (the site's default language and `<html lang="uk">`). The English text is shown by the app after language switch on the same URL.
- Decision: Vercel rewrites `/news` and `/news/:slug` to the generated `index.html` files; an unknown slug is a real 404.
- Decision: the plugin appends post URLs to `dist/sitemap.xml`; `public/sitemap.xml` stays the hand-edited source for other pages.
- Alternatives considered: full SSR or a prerender framework (too heavy for one page type); client-only meta tags (not reliable for non-Google crawlers).

## Risks / Trade-offs
- English posts are not separately indexable (no `/en/...` URLs on this site) → acceptable for now; would need site-wide language URLs.
