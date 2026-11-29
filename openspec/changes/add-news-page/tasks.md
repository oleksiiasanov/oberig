## 1. Implementation
- [x] 1.1 Add `src/data/news.js` with entry format notes and sample entries (UA + EN)
- [x] 1.2 Add UA/EN page copy and nav item in `src/data/content.js`
- [x] 1.3 Build `NewsPage` (title, two pinned articles, vertical roadmap with pagination (10 posts per page))
- [x] 1.4 Add `/news` routing in `App.jsx`, Vercel rewrite and sitemap entry
- [x] 1.5 Styles in `src/styles.css` (mobile-first, reduced motion)
- [x] 1.6 Replace the post dialog with `/news/<id>` post pages (`NewsPostPage`), cards as links
- [x] 1.7 Prerender `/news` and post HTML with SEO tags and JSON-LD at build; add posts to the sitemap
- [x] 1.8 Add `tests/news.test.mjs` for the news data (unique kebab-case ids, dates, UA/EN text)
- [x] 1.9 Run `npm run check` and check the pages in both languages in the browser
