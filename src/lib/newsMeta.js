// News posts: texts, links, videos and the data search engines read about an article.
import { newsPosts } from "../data/news.js";
import { localizePath } from "./locale.js";

export const SITE_URL = "https://www.dvision.com.ua";
export const SITE_NAME = "D·Vision SDR";
export const DEFAULT_IMAGE = "/og-image-v3.png";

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

export function postJsonLd(post, language) {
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
    inLanguage: language,
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    image: [absoluteUrl(post.image || DEFAULT_IMAGE)],
    mainEntityOfPage: absoluteUrl(localizePath(newsPostPath(post.id), language)),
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

export function postBreadcrumbs(post, language, newsTitle) {
  const url = (path) => absoluteUrl(localizePath(path, language));
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: url("/") },
      { "@type": "ListItem", position: 2, name: newsTitle, item: url("/news") },
      { "@type": "ListItem", position: 3, name: post.title, item: url(newsPostPath(post.id)) },
    ],
  };
}
