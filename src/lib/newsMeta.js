// Shared by the app (NewsPage, NewsPostPage) and the build-time prerender (scripts/prerender-news.mjs),
// so the page a visitor sees and the HTML a search engine reads come from the same data.
import { newsPosts } from "../data/news.js";

export const SITE_URL = "https://www.dvision.com.ua";
export const SITE_NAME = "D·Vision SDR";
export const DEFAULT_IMAGE = "/og-image-v2.png";

export function newsPostPath(id) {
  return `/news/${id}`;
}

export function getPostIdFromPath(pathname) {
  const match = pathname.replace(/\/$/, "").match(/^\/news\/([a-z0-9-]+)$/);
  return match ? match[1] : null;
}

export function localizePost(post, language) {
  const text = post[language] || post.uk || post.en;
  return {
    ...post,
    ...text,
    body: text.body || [],
    video: parseVideo(post.video),
  };
}

// Inline links in post text: "[label](url)". Returns [{ text }, { text, href }, ...].
export function parseInline(text) {
  const parts = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ text: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

// A body entry { video: true } places the post's video at that point; without one it goes after the text.
export const hasInlineVideo = (body) => body.some((block) => block?.video === true);

export const isExternalHref = (href) => /^https?:\/\//.test(href);

// "video" in news.js: a YouTube link (watch, youtu.be, shorts, embed) or a file path in public/.
export function parseVideo(value) {
  if (!value) return null;
  const youtube = value.match(
    /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/,
  );
  if (youtube) {
    const id = youtube[1];
    return {
      type: "youtube",
      id,
      vertical: value.includes("/shorts/"),
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
  if (value.startsWith("/")) return { type: "file", src: value, vertical: false };
  return null;
}

export function getSortedPosts(language) {
  return newsPosts.map((post) => localizePost(post, language)).sort((a, b) => b.date.localeCompare(a.date));
}

export function absoluteUrl(path) {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

export function postMeta(post) {
  return {
    title: `${post.title} | ${SITE_NAME}`,
    description: post.summary,
    url: absoluteUrl(newsPostPath(post.id)),
    image: absoluteUrl(post.image || DEFAULT_IMAGE),
    noindex: Boolean(post.sample),
  };
}

export function postJsonLd(post) {
  const video = post.video
    ? {
        "@type": "VideoObject",
        name: post.title,
        description: post.summary,
        uploadDate: post.date,
        thumbnailUrl: post.video.thumbnail || absoluteUrl(post.image || DEFAULT_IMAGE),
        ...(post.video.type === "youtube"
          ? { embedUrl: post.video.embedUrl, url: post.video.watchUrl }
          : { contentUrl: absoluteUrl(post.video.src) }),
      }
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    image: [absoluteUrl(post.image || DEFAULT_IMAGE)],
    mainEntityOfPage: absoluteUrl(newsPostPath(post.id)),
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: absoluteUrl("/logo-default.png") },
    },
    ...(video ? { video } : {}),
  };
}

// Client-side head updates for SPA navigation. Returns a function that restores the previous values.
export function applyHeadMeta({ title, description, url, image, type = "website", noindex = false }) {
  if (typeof document === "undefined") return () => {};
  const head = document.head;
  const restore = [];

  const setAttr = (selector, create, attr, value) => {
    let element = head.querySelector(selector);
    if (!element) {
      element = create();
      head.appendChild(element);
      restore.push(() => element.remove());
    } else {
      const previous = element.getAttribute(attr);
      restore.push(() => (previous === null ? element.removeAttribute(attr) : element.setAttribute(attr, previous)));
    }
    element.setAttribute(attr, value);
  };
  const meta = (key, name, value) => setAttr(`meta[${key}="${name}"]`, () => createMeta(key, name), "content", value);

  if (description) {
    meta("name", "description", description);
    meta("property", "og:description", description);
    meta("name", "twitter:description", description);
  }
  if (title) {
    meta("property", "og:title", title);
    meta("name", "twitter:title", title);
  }
  if (url) {
    meta("property", "og:url", url);
    setAttr('link[rel="canonical"]', () => createLink("canonical"), "href", url);
  }
  if (image) {
    meta("property", "og:image", image);
    meta("name", "twitter:image", image);
  }
  meta("property", "og:type", type);
  meta("name", "robots", noindex ? "noindex, follow" : "index, follow");

  return () => restore.reverse().forEach((undo) => undo());
}

function createMeta(key, name) {
  const element = document.createElement("meta");
  element.setAttribute(key, name);
  return element;
}

function createLink(rel) {
  const element = document.createElement("link");
  element.setAttribute("rel", rel);
  return element;
}
