// Keeps the page's <head> in step while the visitor moves between pages without a reload.
// The ready-made HTML of each page already has the same values (scripts/prerender.mjs).
function setAttribute(tag, key, name, attribute, value) {
  let element = document.head.querySelector(`${tag}[${key}="${name}"]`);
  if (!element) {
    element = document.createElement(tag);
    element.setAttribute(key, name);
    document.head.append(element);
  }
  element.setAttribute(attribute, value);
}

export function applyHead(meta) {
  document.title = meta.title;
  setAttribute("link", "rel", "canonical", "href", meta.url);
  const values = {
    name: { description: meta.description, robots: meta.noindex ? "noindex, follow" : "index, follow", "twitter:title": meta.title, "twitter:description": meta.description, "twitter:image": meta.image, "twitter:image:alt": meta.imageAlt },
    property: { "og:title": meta.title, "og:description": meta.description, "og:type": meta.type, "og:url": meta.url, "og:locale": meta.language === "uk" ? "uk_UA" : "en_US", "og:image": meta.image, "og:image:secure_url": meta.image, "og:image:alt": meta.imageAlt },
  };
  for (const [key, group] of Object.entries(values)) {
    for (const [name, value] of Object.entries(group)) setAttribute("meta", key, name, "content", value);
  }
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((element) => element.remove());
  for (const [language, href] of meta.alternates) {
    const link = Object.assign(document.createElement("link"), { rel: "alternate", hreflang: language, href });
    document.head.append(link);
  }
}
