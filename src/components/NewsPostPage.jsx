import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { FinalCTA } from "./FinalCTA.jsx";
import { PostLink, PostMeta } from "./NewsPage.jsx";
import { applyHeadMeta, getSortedPosts, hasInlineVideo, isExternalHref, parseInline, postMeta } from "../lib/newsMeta.js";

const MORE_NEWS_COUNT = 3;

function BackLink({ news, onNavigate }) {
  return (
    <a
      className="news-back"
      href="/news"
      onClick={(event) => {
        event.preventDefault();
        onNavigate("/news");
      }}
    >
      <ArrowLeft aria-hidden="true" />
      {news.backToNews}
    </a>
  );
}

function InlineText({ text }) {
  return parseInline(text).map((part, index) =>
    part.href ? (
      <a
        href={part.href}
        target={isExternalHref(part.href) ? "_blank" : undefined}
        rel={isExternalHref(part.href) ? "noreferrer" : undefined}
        key={index}
      >
        {part.text}
      </a>
    ) : (
      part.text
    ),
  );
}

function BodyList({ items }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>
          <InlineText text={typeof item === "string" ? item : item.text} />
          {item.list ? <BodyList items={item.list} /> : null}
        </li>
      ))}
    </ul>
  );
}

// Body entries: a string is a paragraph; { list: [...] } is a bullet list (items may nest: { text, list });
// { video: true } places the post's video there.
function PostBody({ post }) {
  return (
    <div className="news-post-body">
      {post.body.map((block, index) =>
        typeof block === "string" ? (
          <p key={index}>
            <InlineText text={block} />
          </p>
        ) : block.video ? (
          post.video ? <PostVideo video={post.video} title={post.title} key={index} /> : null
        ) : (
          <BodyList items={block.list} key={index} />
        ),
      )}
    </div>
  );
}

// No poster: the browser would size the player from the poster, not the video (vertical videos would jump).
// "#t=0.1" makes browsers (iOS Safari included) show the first frame instead of a black box.
export function PostVideo({ video, title }) {
  const shape = video.type === "file" ? "is-file" : video.vertical ? "is-vertical" : "";
  return (
    <div className={`news-post-video ${shape}`}>
      {video.type === "youtube" ? (
        <iframe
          src={`${video.embedUrl}?rel=0&modestbranding=1&playsinline=1`}
          title={title}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <video src={`${video.src}#t=0.1`} controls playsInline preload="metadata" />
      )}
    </div>
  );
}

export function NewsPostPage({ content, language, postId, onNavigate }) {
  const { news } = content;
  const posts = useMemo(() => getSortedPosts(language), [language]);
  const post = posts.find((item) => item.id === postId);
  const others = posts.filter((item) => item.id !== postId).slice(0, MORE_NEWS_COUNT);

  useEffect(() => {
    if (!post) return applyHeadMeta({ title: news.notFoundTitle, noindex: true });
    return applyHeadMeta({ ...postMeta(post), type: "article" });
  }, [post, news.notFoundTitle]);

  if (!post) {
    return (
      <main className="service-page news-page">
        <section className="section service-hero news-post">
          <BackLink news={news} onNavigate={onNavigate} />
          <h1>{news.notFoundTitle}</h1>
          <p>{news.notFoundText}</p>
        </section>
        <FinalCTA content={content} />
      </main>
    );
  }

  return (
    <main className="service-page news-page">
      <motion.article
        className="section news-post"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, type: "spring", stiffness: 90, damping: 18 }}
      >
        <BackLink news={news} onNavigate={onNavigate} />
        <PostMeta post={post} language={language} />
        <h1>{post.title}</h1>
        <p className="news-post-lead">{post.summary}</p>
        {post.image ? <img className="news-post-image" src={post.image} alt={post.title} /> : null}
        <PostBody post={post} />
        {post.video && !hasInlineVideo(post.body) ? <PostVideo video={post.video} title={post.title} /> : null}
      </motion.article>

      {others.length ? (
        <section className="section news-more" aria-labelledby="news-more-title">
          <h2 id="news-more-title">{news.moreNews}</h2>
          <ul className="news-more-list">
            {others.map((item) => (
              <li key={item.id}>
                <PostLink post={item} className="news-roadmap-card" onNavigate={onNavigate}>
                  <PostMeta post={item} language={language} />
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </PostLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <FinalCTA content={content} />
    </main>
  );
}
