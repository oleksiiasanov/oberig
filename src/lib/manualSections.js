// The user manual split into sections, each with its own readable address: /manual/<section>#<sub-topic>.
// Used by the manual page and by the page list for search engines (src/lib/pageMeta.js).
import manualData from "../data/manual.generated.json";
import manualEn from "../data/manual.en.json";
import { richTextKey, translateRichText } from "./manualText.js";

// The Notion source is Ukrainian; other languages read their translations from a dictionary.
export const DICTIONARIES = { en: manualEn };

// Splits the Notion page at its top-level headings: each heading_2 starts a section that runs until
// the next one. Blocks before the first heading (the Notion intro) are not shown.
function splitSections(blocks = []) {
  const sections = [];

  for (const block of blocks) {
    if (block.type === "heading_2") sections.push({ id: block.id, heading: block, blocks: [] });
    else if (block.type !== "child_page" && sections.length) sections.at(-1).blocks.push(block);
  }

  return sections;
}

export const manualSections = splitSections(manualData.blocks);

export function stripNumber(title) {
  return title.replace(/^\d+(\.\d+)*\.?\s+/, "");
}

// Readable URLs: /manual/<section>#<sub-topic>, built from the English heading (the same in every
// language), or from a Latin transliteration of the Ukrainian heading when it has no translation yet.
const UKRAINIAN_LATIN = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y", і: "i", ї: "i",
  й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh",
  ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "iu", я: "ia", ы: "y", э: "e", ё: "io", ъ: "",
};

function slugify(text) {
  return [...text.toLowerCase()]
    .map((char) => UKRAINIAN_LATIN[char] ?? char)
    .join("")
    .replace(/['’ʼ`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

function headingSlug(block, used) {
  const ukrainian = richTextKey(block.richText);
  const english = richTextKey(translateRichText(block.richText, manualEn));
  const base = slugify(stripNumber(english)) || slugify(stripNumber(ukrainian)) || "section";
  let slug = base;
  for (let n = 2; used.has(slug); n += 1) slug = `${base}-${n}`;
  used.add(slug);
  return slug;
}

const usedSlugs = new Set();
for (const section of manualSections) {
  section.slug = headingSlug(section.heading, usedSlugs);
  section.subheadings = section.blocks.filter((block) => block.type === "heading_3");
  const usedSubSlugs = new Set();
  for (const block of section.subheadings) block.slug = headingSlug(block, usedSubSlugs);
}

// Sub-topic headings use their readable slug as the element id, so #<slug> links land on them.
export const HEADING_IDS = new Map(manualSections.flatMap((section) => section.subheadings.map((block) => [block.id, block.slug])));

export function sectionHref(section, subheading) {
  return `/manual/${section.slug}${subheading ? `#${subheading.slug}` : ""}`;
}

export function containsBlock(section, id) {
  return section.id === id || section.blocks.some((block) => block.id === id || block.rows?.some((row) => row.id === id));
}

export function findManualSection(path) {
  return manualSections.find((section) => sectionHref(section) === path);
}

const plainText = (runs, language) => richTextKey(translateRichText(runs, DICTIONARIES[language]));

export const sectionTitle = (section, language) => stripNumber(plainText(section.heading.richText, language));

/** The first paragraph, cut at a word: the search description of a section that has no text of its own yet. */
export function sectionSummary(section, language) {
  const paragraph = section.blocks.find((block) => block.type === "paragraph" && richTextKey(block.richText));
  const text = paragraph ? plainText(paragraph.richText, language).replace(/\s+/g, " ") : "";
  return text.length > 160 ? `${text.slice(0, 159).replace(/\s+\S*$/, "")}…` : text;
}
