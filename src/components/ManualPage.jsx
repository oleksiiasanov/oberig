import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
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
import manualData from "../data/manual.generated.json";
import { useLocalize } from "../lib/language.js";
import { localizePath, splitAddress } from "../lib/locale.js";
import { containsBlock, DICTIONARIES, findManualSection, HEADING_IDS, manualSections, sectionHref, stripNumber } from "../lib/manualSections.js";
import { richTextKey, translateRichText } from "../lib/manualText.js";
import { PageIntro } from "./info/PageIntro.jsx";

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
        <h4 id={HEADING_IDS.get(block.id) || block.id}>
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
    case "video":
      return (
        <figure className="manual-video">
          <video
            src={block.src}
            poster={block.poster}
            style={block.width && block.height ? { "--video-ratio": block.width / block.height } : undefined}
            aria-label={plainText(block.caption) || undefined}
            controls
            playsInline
            preload={block.poster ? "none" : "metadata"}
          />
          {block.caption?.length ? (
            <figcaption>
              <RichText value={block.caption} />
            </figcaption>
          ) : null}
        </figure>
      );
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

// Only for sections taller than the screen, and only once the visitor has scrolled down.
// Images load late, so the text's height is watched.
function BackToTop({ contentRef }) {
  const [isLong, setIsLong] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const content = contentRef.current;
    const measure = () => setIsLong(content.offsetHeight > window.innerHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [contentRef]);

  if (!isLong) return null;

  return (
    <button
      type="button"
      className={`manual-back-to-top${isScrolled ? " is-visible" : ""}`}
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}

// Reads the current URL: { index, targetId } where targetId is the element to scroll to, if any.
// Old links (/manual#<notion-id>) are rewritten to the readable form.
function readLocation(address) {
  const { pathname, hash: rawHash } = typeof window === "undefined" ? { pathname: address, hash: "" } : window.location;
  const { language, path } = splitAddress(decodeURIComponent(pathname));
  const hash = decodeURIComponent(rawHash.slice(1));

  if (path.startsWith("/manual/")) {
    const index = manualSections.indexOf(findManualSection(path));
    // Unknown or renamed section: show the overview at /manual.
    if (index < 0 && typeof window !== "undefined") window.history.replaceState({}, "", localizePath("/manual", language));
    return { index, targetId: index >= 0 && hash ? hash : "" };
  }

  if (hash) {
    const index = manualSections.findIndex((section) => containsBlock(section, hash));
    if (index >= 0) {
      const section = manualSections[index];
      const subheading = section.subheadings.find((block) => block.id === hash);
      const target = section.blocks.find((block) => block.id === hash);
      const href = localizePath(sectionHref(section, subheading), language);
      window.history.replaceState({}, "", target && !subheading ? `${href}#${hash}` : href);
      return { index, targetId: subheading ? subheading.slug : target ? hash : "" };
    }
  }

  return { index: -1, targetId: "" };
}

// Follows an in-manual link without reloading the page; modified clicks (new tab etc.) behave normally.
function useManualLink() {
  return (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const href = event.currentTarget.getAttribute("href");
    if (href !== window.location.pathname + window.location.hash) window.history.pushState({}, "", href);
    // The manual and the app (title, description) both follow the address.
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
}

const SIDEBAR_GAP = 24;

// The open sub-topic, or the open section when no sub-topic is chosen.
function currentLink(sidebar) {
  return sidebar.querySelector(".is-current") || sidebar.querySelector(".is-active > a");
}

function isLinkVisible(sidebar) {
  const list = sidebar.getBoundingClientRect();
  const link = currentLink(sidebar).getBoundingClientRect();
  return link.top >= list.top && link.bottom <= list.bottom;
}

// Scrolls only the contents list, never the page. One neighbour stays in view on either side.
function revealCurrentLink(sidebar) {
  const list = sidebar.getBoundingClientRect();
  const link = currentLink(sidebar).getBoundingClientRect();
  const room = link.height + 8;
  if (link.top - room < list.top) sidebar.scrollTop += link.top - room - list.top;
  else if (link.bottom + room > list.bottom) sidebar.scrollTop += link.bottom + room - list.bottom;
}

// The list ends at the bottom of the screen, also while the page title still pushes it down.
function fitSidebar(sidebar) {
  const top = Math.max(sidebar.getBoundingClientRect().top, parseFloat(getComputedStyle(sidebar).top) || 0);
  sidebar.style.setProperty("--contents-height", `${Math.max(window.innerHeight - top - SIDEBAR_GAP, 240)}px`);
}

function ManualSidebar({ label, activeIndex, activeId }) {
  const sidebarRef = useRef(null);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    const onMove = () => {
      const wasVisible = isLinkVisible(sidebar);
      fitSidebar(sidebar);
      if (wasVisible && !isLinkVisible(sidebar)) revealCurrentLink(sidebar);
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, []);

  useEffect(() => {
    fitSidebar(sidebarRef.current);
    revealCurrentLink(sidebarRef.current);
  }, [activeIndex, activeId]);

  const plainText = usePlainText();
  const [open, setOpen] = useState(false);
  const follow = useManualLink();
  const localize = useLocalize();
  const onLinkClick = (event) => {
    setOpen(false);
    follow(event);
  };

  return (
    <nav ref={sidebarRef} className={`manual-sidebar${open ? " is-open" : ""}`} aria-label={label}>
      <button type="button" className="manual-sidebar-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>{label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <div className="manual-sidebar-body">
        <span className="manual-sidebar-label">{label}</span>
        <ol>
          {manualSections.map((section, index) => {
            const title = plainText(section.heading.richText);
            const isActive = index === activeIndex;
            const { subheadings } = section;

            return (
              <li key={section.id} className={isActive ? "is-active" : undefined}>
                <a href={localize(sectionHref(section))} onClick={onLinkClick} aria-current={isActive ? "page" : undefined}>
                  {/* The arrow marks sections that have sub-topics; the rest keep its space so titles line up. */}
                  {subheadings.length ? <ChevronRight aria-hidden="true" /> : <span className="manual-sidebar-spacer" aria-hidden="true" />}
                  <span>{stripNumber(title)}</span>
                </a>
                {/* Only the open section shows its sub-topics; the rest stay collapsed. */}
                {isActive && subheadings.length ? (
                  <ol>
                    {subheadings.map((block) => (
                      <li key={block.id}>
                        <a href={localize(sectionHref(section, block))} onClick={onLinkClick} className={block.slug === activeId ? "is-current" : undefined}>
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
  const follow = useManualLink();
  const localize = useLocalize();

  return (
    <a className="manual-card" href={localize(sectionHref(section))} onClick={follow} aria-label={`${title} — ${labels.openSection}`}>
      <span className="info-card-icon">
        <Icon aria-hidden="true" />
      </span>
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
function CopyLinkButton({ section, labels }) {
  const [copied, setCopied] = useState(false);
  const localize = useLocalize();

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
        const url = `${window.location.origin}${localize(sectionHref(section))}`;
        if (await copyText(url)) setCopied(true);
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
    </button>
  );
}

function SectionPager({ index, labels }) {
  const plainText = usePlainText();
  const previous = manualSections[index - 1];
  const next = manualSections[index + 1];
  const follow = useManualLink();
  const localize = useLocalize();

  return (
    <nav className="manual-pager" aria-label={labels.contentsLabel}>
      {previous ? (
        <a href={localize(sectionHref(previous))} onClick={follow}>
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
        <a href={localize(sectionHref(next))} onClick={follow} className="is-next">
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

export function ManualPage({ content, language, address, onNavigate }) {
  const manual = content.manual;
  const dictionary = DICTIONARIES[language] || null;
  const hasBlocks = manualSections.length > 0;
  const [location, setLocation] = useState(() => readLocation(address));
  const { index: activeIndex, targetId } = location;
  const activeSection = manualSections[activeIndex];
  const layoutRef = useRef(null);
  const articleRef = useRef(null);
  const update = () => setLocation(readLocation());

  useEffect(() => {
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, []);

  // Opening a section starts at the top of the manual; a link to a sub-heading jumps to it.
  // A layout effect, so the page is in place before the contents list measures itself.
  useLayoutEffect(() => {
    const target = targetId && document.getElementById(targetId);
    if (activeSection && target) {
      target.scrollIntoView({ behavior: "instant", block: "start" });
      return;
    }
    const top = layoutRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) window.scrollTo({ top: window.scrollY + top - 96, behavior: "instant" });
  }, [location, activeSection, targetId]);

  const sectionTitle = activeSection
    ? stripNumber(richTextKey(translateRichText(activeSection.heading.richText, dictionary)))
    : "";
  const lastWordStart = sectionTitle.lastIndexOf(" ") + 1;

  return (
    <main className="shop info-page manual-page" ref={layoutRef}>
      <DictionaryContext.Provider value={dictionary}>
          {activeSection ? (
            <PageIntro
              content={content}
              parents={[["/manual", manual.navLabel]]}
              current={sectionTitle}
              title={
                <>
                  {sectionTitle.slice(0, lastWordStart)}
                  <span className="manual-title-end">
                    {sectionTitle.slice(lastWordStart)}
                    <CopyLinkButton section={activeSection} labels={manual} key={activeSection.id} />
                  </span>
                </>
              }
              onNavigate={onNavigate}
            />
          ) : (
            <PageIntro
              content={content}
              current={manual.navLabel}
              title={(manual.title || manualData.title).replace(/\s*\n\s*/g, " ")}
              onNavigate={onNavigate}
            />
          )}

          {!hasBlocks ? (
            <aside className="info-card">
              <span className="info-card-icon">
                <BookOpen aria-hidden="true" />
              </span>
              <h2 className="info-card-title">{manual.emptyTitle}</h2>
              <p>{manual.emptyText}</p>
            </aside>
          ) : activeSection ? (
            <div className="manual-hub">
              <ManualSidebar label={manual.contentsLabel} activeIndex={activeIndex} activeId={targetId} />
              <div className="manual-main" key={activeSection.id}>
                <article className="manual-reader" ref={articleRef}>
                  <ManualBlocks blocks={activeSection.blocks} />
                  <SectionPager index={activeIndex} labels={manual} />
                </article>
                <BackToTop contentRef={articleRef} />
              </div>
            </div>
          ) : (
            <div className="manual-cards">
              {manualSections.map((section) => (
                <SectionCard key={section.id} section={section} labels={manual} />
              ))}
            </div>
          )}
      </DictionaryContext.Provider>
    </main>
  );
}
