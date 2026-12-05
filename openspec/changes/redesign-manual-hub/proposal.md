# Change: Manual redesigned as a section hub

## Why
The manual was one long page with a table of contents on top. It was hard to scan and to share a single section. A hub of section cards, with a sticky table of contents inside each section, makes the manual easier to browse on desktop and on phones.

## What Changes
- `/manual` opens an overview: the "Посібник користувача" title on one line and one card per manual section (icon and title, centered). Cards sit 3 per row on desktop and 2 per row on tablets and phones.
- Each section opens on its own readable URL (`/manual/<section-name>`, with `#<sub-topic-name>` for sub-topics; old `/manual#<notion-id>` links redirect) with:
  - a breadcrumb back to all sections;
  - a link icon next to the title that copies the section URL;
  - a sticky table of contents on the left (a "Зміст" dropdown on phones) that expands only the active section's sub-topics;
  - previous and next section links at the bottom.
- Notion H4 headings render as headings, and manual images have no frame.
- Manual tables fit the screen width on phones without sideways scrolling.
- Home page: the detection range line now says "up to 5 km" instead of "up to 10 km".

## Impact
- Affected specs: `fpv-detector-landing` (user manual)
- Affected code: `src/App.jsx`, `vercel.json`, `src/data/news.js`, `src/components/ManualPage.jsx`, `src/styles.css`, `src/data/content.js`, `scripts/sync-notion-manual.mjs`, `src/data/manual.generated.json`, `src/data/manual.en.json`
