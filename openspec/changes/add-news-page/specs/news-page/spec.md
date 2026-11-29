## ADDED Requirements

### Requirement: News page
The site SHALL provide a `/news` page that lists D·Vision SDR product releases and updates, titled «Новини» in Ukrainian and "News" in English, and linked from the header navigation.

#### Scenario: Opening the page
- **WHEN** a visitor opens `/news` or taps «Новини» / "News" in the header
- **THEN** the page shows H1 «Новини» (UA) or "News" (EN) and the document title includes the page name

#### Scenario: Language switch
- **WHEN** the visitor switches language on `/news`
- **THEN** the page title, pinned articles and roadmap entries are shown in the selected language

### Requirement: Pinned articles
The news page SHALL show up to two pinned articles directly under the title, chosen by the `pinned` flag in the news data file.

#### Scenario: Two pinned posts
- **WHEN** the data file has entries marked `pinned: true`
- **THEN** the two most recent of them are shown as large cards under the title, each marked with a pin icon and no "pinned" text label

#### Scenario: One pinned post
- **WHEN** only one post is pinned
- **THEN** it is shown as a single full-width card, with the image beside the text on wide screens

### Requirement: Vertical roadmap
The news page SHALL show the latest update posts below the pinned articles as a vertical timeline ordered newest first, at most 10 posts per page, without any filter controls.

#### Scenario: Roadmap rendering
- **WHEN** the page renders
- **THEN** each post appears as a dated point on a vertical line with its title and summary, and no filter sidebar or filter controls are present

#### Scenario: Pagination
- **WHEN** there are more than 10 posts
- **THEN** the roadmap shows the 10 newest and page controls (previous, page numbers, next) let the visitor open older pages

#### Scenario: Only pinned posts
- **WHEN** every post is already shown as a pinned card
- **THEN** the roadmap is hidden until there are more posts

#### Scenario: Single page
- **WHEN** there are 10 posts or fewer
- **THEN** no page controls are shown

### Requirement: Post pages
Each news post SHALL have its own page at `/news/<id>` showing its date, title, hero image, full text, an optional video after the text, a link back to all news and links to other posts. Post pages SHALL NOT show a call-to-action button. Post cards on `/news` SHALL be real links to these pages.

#### Scenario: Opening a post
- **WHEN** the visitor taps a pinned article or roadmap post
- **THEN** the browser navigates to `/news/<id>` and shows that post as a page, and Back returns to `/news`

#### Scenario: Post with a video
- **WHEN** a post's `video` is a YouTube link (watch, youtu.be or Shorts) or a file path in `public/`
- **THEN** the video is shown after the text, embedded from `youtube-nocookie.com` (Shorts in a vertical frame) or as a native video player, and the post's JSON-LD includes a `VideoObject`

#### Scenario: Unknown post
- **WHEN** a visitor opens `/news/<id>` for an id that does not exist
- **THEN** a "not found" message with a link to all news is shown

### Requirement: News SEO
The production build SHALL write static HTML for `/news` and every `/news/<id>` so search engines can index them without running JavaScript.

#### Scenario: Post HTML
- **WHEN** a crawler requests `/news/<id>`
- **THEN** the HTML contains the post's title, meta description, canonical URL, Open Graph and Twitter tags, `NewsArticle` JSON-LD, and the post's heading and text

#### Scenario: Sitemap
- **WHEN** the site is built
- **THEN** the sitemap lists `/news` and every non-sample post URL with its date

#### Scenario: Sample posts are not indexed
- **WHEN** a post has `sample: true`
- **THEN** its page has `robots` `noindex` and it is not in the sitemap

### Requirement: Data-driven posts
News posts SHALL come from `src/data/news.js`, each with an id, date, optional pinned flag and UA/EN text, so the user can add posts without editing markup. Sample entries SHALL be marked `sample: true` in the data file. Cards SHALL show the date, title and summary without tag or sample badges.

#### Scenario: Formatted post text
- **WHEN** a post body contains `[label](url)` links or `{ list: [...] }` entries (optionally nested)
- **THEN** the post page and its prerendered HTML show them as links and bullet lists, with external links opening in a new tab

#### Scenario: Adding a post
- **WHEN** the user adds an entry to `src/data/news.js`
- **THEN** it appears in the roadmap (and among pinned articles if pinned) after rebuild, with no component changes

#### Scenario: Card content
- **WHEN** a post card renders
- **THEN** it shows the date, title, summary and "read more", with no tag or sample badges
