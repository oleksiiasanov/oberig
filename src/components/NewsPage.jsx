import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pin } from "lucide-react";
import { FinalCTA } from "./FinalCTA.jsx";
import { LANGUAGES } from "../data/content.js";
import { SITE_NAME, absoluteUrl, applyHeadMeta, getSortedPosts, newsPostPath } from "../lib/newsMeta.js";

// How many update posts the vertical roadmap shows per page.
const POSTS_PER_PAGE = 10;

export function formatDate(date, language) {
  const locale = (LANGUAGES[language] || LANGUAGES.en).locale;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${date}T00:00:00`),
  );
}

export function PostMeta({ post, language }) {
  return (
    <div className="news-meta">
      <time dateTime={post.date}>{formatDate(post.date, language)}</time>
    </div>
  );
}

// A real <a href> so search engines can follow it; clicks stay inside the SPA.
export function PostLink({ post, className, onNavigate, children }) {
  const href = newsPostPath(post.id);
  return (
    <a
      className={className}
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        onNavigate(href);
      }}
    >
      {children}
    </a>
  );
}

function PinnedCard({ post, news, language, onNavigate, index }) {
  return (
    <motion.article
      className="news-pinned-card"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 + index * 0.08, type: "spring", stiffness: 90, damping: 18 }}
    >
      <PostLink post={post} className="news-card-button" onNavigate={onNavigate}>
        {post.image ? (
          <span className="news-pinned-media">
            <img src={post.image} alt="" loading="lazy" />
          </span>
        ) : null}
        <span className="news-pinned-body">
          <span className="news-pinned-row">
            <Pin className="news-pin" aria-label={news.pinnedLabel} role="img" />
            <PostMeta post={post} language={language} />
          </span>
          <h2>{post.title}</h2>
          <p>{post.summary}</p>
          <span className="news-read-more">
            {news.readMore}
            <ArrowRight aria-hidden="true" />
          </span>
        </span>
      </PostLink>
    </motion.article>
  );
}

function RoadmapItem({ post, news, language, onNavigate }) {
  return (
    <li className="news-roadmap-item">
      <time className="news-roadmap-date" dateTime={post.date} aria-hidden="true">
        {formatDate(post.date, language)}
      </time>
      <span className="news-roadmap-dot" aria-hidden="true" />
      <PostLink post={post} className="news-roadmap-card" onNavigate={onNavigate}>
        <PostMeta post={post} language={language} />
        <h3>{post.title}</h3>
        <p>{post.summary}</p>
        <span className="news-read-more">
          {news.readMore}
          <ArrowRight aria-hidden="true" />
        </span>
      </PostLink>
    </li>
  );
}

function Pagination({ page, pageCount, news, onChange }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav className="news-pagination" aria-label={news.paginationLabel}>
      <button
        type="button"
        className="news-page-step"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label={news.previousPage}
      >
        <ArrowLeft aria-hidden="true" />
      </button>
      {pages.map((number) => (
        <button
          type="button"
          className={`news-page-number ${number === page ? "is-active" : ""}`}
          aria-current={number === page ? "page" : undefined}
          aria-label={`${news.pageLabel} ${number}`}
          onClick={() => onChange(number)}
          key={number}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        className="news-page-step"
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        aria-label={news.nextPage}
      >
        <ArrowRight aria-hidden="true" />
      </button>
    </nav>
  );
}

export function NewsPage({ content, language, onNavigate }) {
  const { news } = content;
  const [page, setPage] = useState(1);
  const roadmapRef = useRef(null);

  const posts = useMemo(() => getSortedPosts(language), [language]);
  const pinned = posts.filter((post) => post.pinned).slice(0, 2);
  // While every post is already shown as a pinned card, the timeline would only repeat them.
  const showRoadmap = posts.length > pinned.length;
  const pageCount = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pagePosts = posts.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE);
  const changePage = (next) => {
    setPage(Math.min(Math.max(next, 1), pageCount));
    roadmapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(
    () =>
      applyHeadMeta({
        title: `${news.title} | ${SITE_NAME}`,
        description: news.metaDescription,
        url: absoluteUrl("/news"),
      }),
    [news.title, news.metaDescription],
  );

  return (
    <main className="service-page news-page">
      <section className="section service-hero">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, type: "spring", stiffness: 90, damping: 18 }}>
          <h1>{news.title}</h1>
        </motion.div>
      </section>

      {posts.length === 0 ? (
        <section className="section">
          <p>{news.emptyText}</p>
        </section>
      ) : null}

      {pinned.length ? (
        <section className={`section news-pinned ${pinned.length === 1 ? "is-single" : ""}`} aria-label={news.pinnedLabel}>
          {pinned.map((post, index) => (
            <PinnedCard post={post} news={news} language={language} onNavigate={onNavigate} index={index} key={post.id} />
          ))}
        </section>
      ) : null}

      {showRoadmap ? (
        <section className="section news-roadmap" aria-labelledby="news-roadmap-title" ref={roadmapRef}>
          <div className="news-roadmap-head">
            <h2 id="news-roadmap-title">{news.roadmapTitle}</h2>
          </div>
          <ol className="news-roadmap-track">
            {pagePosts.map((post) => (
              <RoadmapItem post={post} news={news} language={language} onNavigate={onNavigate} key={post.id} />
            ))}
          </ol>
          <Pagination page={currentPage} pageCount={pageCount} news={news} onChange={changePage} />
        </section>
      ) : null}

      <FinalCTA content={content} />
    </main>
  );
}
