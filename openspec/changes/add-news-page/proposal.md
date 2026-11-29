# Change: Add /news product-updates page

## Why
Customers have no single place to see what changed in D·Vision SDR (firmware, software, accessories, manual). A "News" page listing our product releases and updates gives them that, without running a blog.

## What Changes
- New `/news` page: UA «Новини», EN "News" (matches the short nav labels "Catalog", "Manual").
- Layout modelled on monday.com "What's new": page title, two pinned articles, then a vertical roadmap (timeline) of the latest update posts, 10 per page with pagination. No filter sidebar.
- Update posts live in a data file (`src/data/news.js`) with UA and EN text per entry, so new posts are added without touching markup. Ships with the first real post, "Стрімінг відео з детектора D·Vision SDR у систему VEZHA" (pinned, with video). Test posts can be marked `sample: true` (hidden from search engines). Cards show only the date, title and summary, with no tag chips; pinned cards carry a pin icon.
- Each post has its own page at `/news/<id>` with a hero image, its full text, an optional video (YouTube link or video file) and links to other posts. No call-to-action button.
- SEO: the build prerenders static HTML for `/news` and every `/news/<id>` (title, description, canonical, Open Graph/Twitter tags, `NewsArticle` JSON-LD, article text in the HTML) and adds post URLs to the sitemap. Sample posts are `noindex` and left out of the sitemap.
- "Новини / News" added to the header nav; Vercel rewrite and sitemap entry for `/news`.

## Impact
- Affected specs: `news-page` (new)
- Affected code: `src/App.jsx`, `src/components/NewsPage.jsx` (new), `src/components/NewsPostPage.jsx` (new), `src/lib/newsMeta.js` (new), `scripts/prerender-news.mjs` (new), `vite.config.js`, `src/data/news.js` (new), `tests/news.test.mjs` (new), `src/data/content.js`, `src/styles.css`, `vercel.json`, `public/sitemap.xml`
