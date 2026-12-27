import { useMemo } from "react";
import { PageIntro } from "./info/PageIntro.jsx";
import { InternalLink } from "./InternalLink.jsx";
import { useLocalize } from "../lib/language.js";
import { PostLink, PostMeta } from "./NewsPage.jsx";
import { getSortedPosts, hasInlineVideo, isExternalHref, parseInline } from "../lib/newsMeta.js";

const MORE_NEWS_COUNT = 3;

function InlineText({ text }) {
  const localize = useLocalize();
  return parseInline(text).map((part, index) =>
    part.href ? (
      <a
        href={localize(part.href)}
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

  const parents = [["/news", news.navLabel]];

  if (!post) {
    return (
      <main className="shop info-page news-post-page">
        <PageIntro
          content={content}
          parents={parents}
          current={news.notFoundTitle}
          title={news.notFoundTitle}
          lead={news.notFoundText}
          onNavigate={onNavigate}
        >
          <InternalLink className="ds-button" href="/news" onNavigate={onNavigate}>
            {news.backToNews}
          </InternalLink>
        </PageIntro>
      </main>
    );
  }

  return (
    <main className="shop info-page news-post-page">
      <article className="news-post">
        <PageIntro
          content={content}
          parents={parents}
          current={post.title}
          title={post.title}
          lead={post.summary}
          meta={<PostMeta post={post} language={language} />}
          onNavigate={onNavigate}
        />
        {post.image ? <img className="news-post-image" src={post.image} alt={post.title} /> : null}
        <PostBody post={post} />
        {post.video && !hasInlineVideo(post.body) ? <PostVideo video={post.video} title={post.title} /> : null}
        <InternalLink className="ds-button" href="/news" onNavigate={onNavigate}>
          {news.backToNews}
        </InternalLink>
      </article>

      {others.length ? (
        <section className="news-more" aria-labelledby="news-more-title">
          <h2 className="ds-h2 ds-h2-left" id="news-more-title">
            {news.moreNews}
          </h2>
          <ul className="news-more-list">
            {others.map((item) => (
              <li key={item.id}>
                <PostLink post={item} className="news-roadmap-card" onNavigate={onNavigate}>
                  <PostMeta post={item} language={language} />
                  <h3 className="info-card-title">{item.title}</h3>
                  <p>{item.summary}</p>
                </PostLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
