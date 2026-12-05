import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  Joystick,
  LayoutGrid,
  Link2,
  MonitorSmartphone,
  PackageOpen,
  Power,
  RefreshCw,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import { motion } from "framer-motion";
import manualData from "../data/manual.generated.json";
import manualEn from "../data/manual.en.json";
import { richTextKey, translateRichText } from "../lib/manualText.js";
import { FinalCTA } from "./FinalCTA.jsx";

// The Notion source is Ukrainian; other languages read their translations from a dictionary.
const DICTIONARIES = { en: manualEn };
const DictionaryContext = createContext(null);

function runKey(run, index) {
  return `${run.text}-${run.href || ""}-${index}`;
}

function usePlainText() {
  const dictionary = useContext(DictionaryContext);
  return (value) => richTextKey(translateRichText(value, dictionary));
}

function RichText({ value = [] }) {
  const runs = translateRichText(value, useContext(DictionaryContext));
  if (!runs.length) return null;

  return runs.map((run, index) => {
    let node = run.text;

    if (run.code) node = <code>{node}</code>;
    if (run.bold) node = <strong>{node}</strong>;
    if (run.italic) node = <em>{node}</em>;
    if (run.strike) node = <s>{node}</s>;
    if (run.href) {
      node = (
        <a href={run.href} target="_blank" rel="noreferrer">
          {node}
        </a>
      );
    }

    return <span key={runKey(run, index)}>{node}</span>;
  });
}

function renderList(blocks, ordered) {
  const ListTag = ordered ? "ol" : "ul";

  return (
    <ListTag className="manual-list">
      {blocks.map((block) => (
        <li key={block.id}>
          <RichText value={block.richText} />
          {block.children?.length ? <ManualBlocks blocks={block.children} /> : null}
        </li>
      ))}
    </ListTag>
  );
}

function ManualBlock({ block }) {
  const plainText = usePlainText();

  switch (block.type) {
    case "heading_1":
      return (
        <h2 id={block.id}>
          <RichText value={block.richText} />
        </h2>
      );
    case "heading_2":
      return (
        <h3 id={block.id}>
          <RichText value={block.richText} />
        </h3>
      );
    case "heading_3":
      return (
        <h4 id={block.id}>
          <RichText value={block.richText} />
        </h4>
      );
    case "heading_4":
      return (
        <h5 id={block.id}>
          <RichText value={block.richText} />
        </h5>
      );
    case "quote":
      return (
        <blockquote>
          <RichText value={block.richText} />
        </blockquote>
      );
    case "callout":
      return (
        <aside className="manual-callout">
          <span aria-hidden="true">{block.icon || "i"}</span>
          <div>
            <RichText value={block.richText} />
            {block.children?.length ? <ManualBlocks blocks={block.children} /> : null}
          </div>
        </aside>
      );
    case "code":
      return (
        <pre>
          <code>
            {block.richText?.map((run) => run.text).join("")}
          </code>
        </pre>
      );
    case "divider":
      return <hr />;
    case "image":
      return block.src ? (
        <figure>
          <img src={block.src} alt={plainText(block.caption) || plainText([{ text: manualData.title }])} loading="lazy" />
          {block.caption?.length ? (
            <figcaption>
              <RichText value={block.caption} />
            </figcaption>
          ) : null}
        </figure>
      ) : null;
    case "table":
      return block.rows?.length ? (
        <div className="manual-table-wrap">
          <table className="manual-table">
            {block.hasColumnHeader ? (
              <thead>
                <tr>
                  {block.rows[0].cells.map((cell, index) => (
                    <th key={`${block.rows[0].id}-${index}`}>
                      <RichText value={cell} />
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {(block.hasColumnHeader ? block.rows.slice(1) : block.rows).map((row) => (
                <tr key={row.id}>
                  {row.cells.map((cell, index) => (
                    <td key={`${row.id}-${index}`}>
                      <RichText value={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null;
    case "toggle":
      return (
        <details className="manual-toggle">
          <summary>
            <RichText value={block.richText} />
          </summary>
          {block.children?.length ? <ManualBlocks blocks={block.children} /> : null}
        </details>
      );
    case "child_page":
      return null;
    default:
      return (
        <p>
          <RichText value={block.richText} />
        </p>
      );
  }
}

function ManualBlocks({ blocks = [] }) {
  const rendered = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];

    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const ordered = block.type === "numbered_list_item";
      const group = [];

      while (blocks[index]?.type === block.type) {
        group.push(blocks[index]);
        index += 1;
      }

      index -= 1;
      rendered.push(<div key={`${block.id}-group`}>{renderList(group, ordered)}</div>);
      continue;
    }

    rendered.push(<ManualBlock block={block} key={block.id} />);
  }

  return rendered;
}

function BackToTop() {
  return (
    <button
      type="button"
      className="manual-back-to-top"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}

// Splits the Notion page at its top-level headings: each heading_2 starts a section that runs until
// the next one. Blocks before the first heading (the Notion intro) are not shown.
function splitSections(blocks = []) {
  const sections = [];

  for (const block of blocks) {
    if (block.type === "heading_2") sections.push({ id: block.id, heading: block, blocks: [] });
    else if (block.type !== "child_page" && sections.length) sections.at(-1).blocks.push(block);
  }

  return { sections };
}

const SECTIONS = splitSections(manualData.blocks);

function stripNumber(title) {
  return title.replace(/^\d+(\.\d+)*\.?\s+/, "");
}

function findSection(id) {
  if (!id) return -1;
  return SECTIONS.sections.findIndex(
    (section) => section.id === id || section.blocks.some((block) => block.id === id || block.rows?.some((row) => row.id === id)),
  );
}

function currentHash() {
  return typeof window === "undefined" ? "" : decodeURIComponent(window.location.hash.slice(1));
}

function ManualSidebar({ label, activeIndex, activeId }) {
  const plainText = usePlainText();
  const [open, setOpen] = useState(false);

  return (
    <nav className={`manual-sidebar${open ? " is-open" : ""}`} aria-label={label}>
      <button type="button" className="manual-sidebar-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>{label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <div className="manual-sidebar-body">
        <span className="manual-sidebar-label">{label}</span>
        <ol>
          {SECTIONS.sections.map((section, index) => {
            const title = plainText(section.heading.richText);
            const isActive = index === activeIndex;
            const subheadings = section.blocks.filter((block) => block.type === "heading_3");

            return (
              <li key={section.id} className={isActive ? "is-active" : undefined}>
                <a href={`#${section.id}`} onClick={() => setOpen(false)} aria-current={isActive ? "page" : undefined}>
                  {/* The arrow marks sections that have sub-topics; the rest keep its space so titles line up. */}
                  {subheadings.length ? <ChevronRight aria-hidden="true" /> : <span className="manual-sidebar-spacer" aria-hidden="true" />}
                  <span>{stripNumber(title)}</span>
                </a>
                {/* Only the open section shows its sub-topics; the rest stay collapsed. */}
                {isActive && subheadings.length ? (
                  <ol>
                    {subheadings.map((block) => (
                      <li key={block.id}>
                        <a href={`#${block.id}`} onClick={() => setOpen(false)} className={block.id === activeId ? "is-current" : undefined}>
                          {stripNumber(plainText(block.richText))}
                        </a>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

// Card icons, matched on the Ukrainian (Notion) section title so they survive renames and reordering
// in Notion as long as the key word stays. Order matters: the first match wins.
// External antenna: a downward triangle on a mast with a short base, drawn in the lucide style.
function ExternalAntennaIcon({ strokeWidth = 2, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 4h16l-8 11z" />
      <path d="M12 4v16" />
      <path d="M8.5 20h7" />
    </svg>
  );
}

const SECTION_ICONS = [
  [/характеристик/i, Cpu],
  [/комплект/i, PackageOpen],
  [/підготовк/i, Power],
  [/керування пристро/i, Joystick],
  [/віддален/i, MonitorSmartphone],
  [/інструмент/i, Wrench],
  [/налаштуван/i, SlidersHorizontal],
  [/оновлен|прошивк|програмн/i, RefreshCw],
  [/антен/i, ExternalAntennaIcon],
  [/меню/i, LayoutGrid],
];

function sectionIcon(section) {
  const title = richTextKey(section.heading.richText);
  return SECTION_ICONS.find(([pattern]) => pattern.test(title))?.[1] || BookOpen;
}

function SectionCard({ section, labels }) {
  const plainText = usePlainText();
  const title = stripNumber(plainText(section.heading.richText));
  const Icon = sectionIcon(section);

  return (
    <a className="manual-card" href={`#${section.id}`} aria-label={`${title} — ${labels.openSection}`}>
      <Icon className="manual-card-icon" aria-hidden="true" strokeWidth={1.5} />
      <h2>{title}</h2>
    </a>
  );
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and non-secure pages: fall back to a temporary text field.
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  }
}

// Copies a link that opens the manual straight on this section.
function CopyLinkButton({ sectionId, labels }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      className={`manual-copy-link${copied ? " is-copied" : ""}`}
      aria-label={copied ? labels.linkCopied : labels.copyLink}
      title={copied ? labels.linkCopied : labels.copyLink}
      onClick={async () => {
        const url = `${window.location.origin}/manual#${sectionId}`;
        if (await copyText(url)) setCopied(true);
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
    </button>
  );
}

function SectionPager({ index, labels }) {
  const plainText = usePlainText();
  const previous = SECTIONS.sections[index - 1];
  const next = SECTIONS.sections[index + 1];

  return (
    <nav className="manual-pager" aria-label={labels.contentsLabel}>
      {previous ? (
        <a href={`#${previous.id}`}>
          <small>{labels.previousSection}</small>
          <span>
            <ArrowLeft aria-hidden="true" />
            {stripNumber(plainText(previous.heading.richText))}
          </span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a href={`#${next.id}`} className="is-next">
          <small>{labels.nextSection}</small>
          <span>
            {stripNumber(plainText(next.heading.richText))}
            <ArrowRight aria-hidden="true" />
          </span>
        </a>
      ) : null}
    </nav>
  );
}

export function ManualPage({ content, language }) {
  const manual = content.manual;
  const dictionary = DICTIONARIES[language] || null;
  const hasBlocks = SECTIONS.sections.length > 0;
  const [hash, setHash] = useState(currentHash);
  const activeIndex = findSection(hash);
  const activeSection = SECTIONS.sections[activeIndex];
  const layoutRef = useRef(null);

  useEffect(() => {
    const update = () => setHash(currentHash());
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, []);

  // Opening a section starts at the top of the manual; a link to a sub-heading jumps to it.
  useEffect(() => {
    const target = hash && document.getElementById(hash);
    if (activeSection && target && hash !== activeSection.id) {
      target.scrollIntoView({ behavior: "instant", block: "start" });
      return;
    }
    const top = layoutRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) window.scrollTo({ top: window.scrollY + top - 96, behavior: "instant" });
  }, [hash, activeSection]);

  const showOverview = () => {
    window.history.pushState({}, "", "/manual");
    setHash("");
  };

  return (
    <main className="manual-page">
      <DictionaryContext.Provider value={dictionary}>
        <section className={`section manual-hub${activeSection ? "" : " is-overview"}`} ref={layoutRef}>
          {activeSection ? (
            <ManualSidebar label={manual.contentsLabel} activeIndex={activeIndex} activeId={hash} />
          ) : null}

          <div className="manual-hub-main">
            {!hasBlocks ? (
              <aside className="manual-empty">
                <BookOpen aria-hidden="true" />
                <h2>{manual.emptyTitle}</h2>
                <p>{manual.emptyText}</p>
              </aside>
            ) : activeSection ? (
              <motion.article
                key={activeSection.id}
                className="manual-reader manual-section"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <a
                  href="/manual"
                  className="manual-breadcrumb"
                  onClick={(event) => {
                    event.preventDefault();
                    showOverview();
                  }}
                >
                  <ArrowLeft aria-hidden="true" />
                  {manual.overviewLabel}
                </a>
                <header className="manual-section-head">
                  <h1>
                    {stripNumber(richTextKey(translateRichText(activeSection.heading.richText, dictionary)))}
                    <CopyLinkButton sectionId={activeSection.id} labels={manual} />
                  </h1>
                </header>
                <ManualBlocks blocks={activeSection.blocks} />
                <SectionPager index={activeIndex} labels={manual} />
              </motion.article>
            ) : (
              <>
                <motion.h1
                  className="manual-hub-title"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, type: "spring", stiffness: 90, damping: 18 }}
                >
                  {(manual.title || manualData.title).replace(/\s*\n\s*/g, " ")}
                </motion.h1>
                <div className="manual-cards">
                  {SECTIONS.sections.map((section) => (
                    <SectionCard key={section.id} section={section} labels={manual} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </DictionaryContext.Provider>

      <BackToTop />

      <FinalCTA content={content} />
    </main>
  );
}
