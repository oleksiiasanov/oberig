/**
 * Puts translated texts over the Ukrainian copy, so ids, images, prices and links are written only once.
 * A list whose entries have an `id` or `youtubeId` can be translated by that key: { [id]: texts }.
 */
export function mergeCopy(base, text) {
  if (text === undefined) return base;
  if (Array.isArray(base)) {
    if (Array.isArray(text)) return text.map((entry, index) => mergeCopy(base[index], entry));
    return base.map((entry) => mergeCopy(entry, text[entry.id || entry.youtubeId]));
  }
  if (base && typeof base === "object") {
    return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, mergeCopy(value, text[key])]));
  }
  return text;
}
