import { InternalLink } from "../InternalLink.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { DesignSvg } from "../design/DesignSvg.jsx";
import { SocialLinks } from "../design/SocialLinks.jsx";
import { SdrDiagram } from "./SdrDiagram.jsx";
import { useLocalize } from "../../lib/language.js";
import { homeContent } from "../../data/home.js";
import { productHref } from "../../data/shop.js";
import { Price } from "../shop/Price.jsx";
import { SOCIAL_LINKS } from "../../data/content.js";

const SOCIAL_URL = Object.fromEntries(SOCIAL_LINKS.map(([name, , href]) => [name, href]));
// Artwork from the Figma banner, in the same order as the footer icons.
const BANNER_SOCIALS = [["Instagram", 1], ["TikTok", 2], ["Facebook", 4], ["YouTube", 3]];

function OrderButton({ label, onNavigate, href }) {
  const localize = useLocalize();
  return (
    <a
      className="ds-button"
      href={localize(href)}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(href);
      }}
    >
      {label}
    </a>
  );
}

function Tags({ items }) {
  return (
    <ul className="ds-tags">
      {items.map((item) => (
        <li className="ds-tag" key={item}>
          {item}
        </li>
      ))}
    </ul>
  );
}

function H2({ children, className = "" }) {
  return <h2 className={`ds-h2 ${className}`}>{children}</h2>;
}

function Lines({ lines }) {
  return lines.map((line, index) => (
    <span key={line}>
      {index ? <br /> : null}
      {line}
    </span>
  ));
}

/** Horizontal scroller with the Figma carousel arrows. */
export function useCarousel() {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setEdges({ start: track.scrollLeft <= 2, end: track.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scroll = (direction) => {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
  };

  return { trackRef, edges, scroll };
}

export function CarouselArrows({ edges, scroll, ui }) {
  return (
    <div className="ds-carousel-arrows">
      <button type="button" className="ds-arrow" aria-label={ui.prev} disabled={edges.start} onClick={() => scroll(-1)}>
        <DesignSvg name="icons/arrow-left" />
      </button>
      <button type="button" className="ds-arrow ds-arrow-next" aria-label={ui.next} disabled={edges.end} onClick={() => scroll(1)}>
        <DesignSvg name="icons/arrow-left" />
      </button>
    </div>
  );
}

/** Dropdown menu from the design system. Closed texts stay on the page, hidden, so search engines can read them. */
function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="ds-accordion ds-accordion-steps">
      {items.map((item, index) => {
        const isOpen = open === index;
        const id = `steps-${index}`;
        return (
          <div className={`ds-accordion-item ${isOpen ? "is-open" : ""}`} key={item.title}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? -1 : index)}>
                <span>{item.title}</span>
                <DesignSvg name={isOpen ? "icons/dropdown-up" : "icons/dropdown-down-16"} className="ds-accordion-icon" />
              </button>
            </h3>
            <div className="ds-accordion-body" id={id} hidden={!isOpen}>
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The text over a photo of the detector; the photo is the background of the section (home.css). */
function Hero({ detector, copy, onNavigate }) {
  return (
    <section className="home-section home-hero" id="top">
      <div className="home-split home-split-text-first">
        <div className="home-hero-text">
          <div className="home-hero-heading">
            <p className="ds-chip">
              {copy.tag[0]}
              <span>{copy.tag[1]}</span>
            </p>
            <h1 className="ds-h1">
              {copy.title}
              <span className="ds-h1-sub">{copy.subtitle}</span>
            </h1>
          </div>
          <Tags items={copy.tags} />
          <OrderButton label={copy.cta} href={detector ? productHref(detector.id) : "/shop"} onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  );
}

function Advantages({ copy }) {
  return (
    <section className="home-section home-advantages">
      <div className="home-panel">
        <img className="home-panel-pattern" src="/design/home/advantages-pattern.svg" alt="" aria-hidden="true" />
        <H2>{copy.title}</H2>
        <div className="adv-grid">
          {/* Each card follows its own Figma frame: grouping, gaps and padding differ per card. */}
          <article className="adv-card adv-card-range">
            <img className="adv-range-device" src="/design/home/advantage-detector.webp" alt="" />
            <img className="adv-range-screen" src="/design/home/advantage-screen.webp" alt="" />
            <div className="adv-group adv-gap-8">
              <p className="adv-label">{copy.range.label}</p>
              <p className="adv-value adv-value-tight ds-gradient-text">
                {copy.range.value.split(" ").map((part, index) => (
                  <span key={part}>
                    {index ? <span className="adv-narrow-space"> </span> : null}
                    {part}
                  </span>
                ))}
              </p>
            </div>
          </article>
          <article className="adv-card adv-card-coverage">
            <DesignSvg name="icons/shield" className="adv-icon" />
            <div className="adv-group adv-gap-8">
              <p className="adv-title">{copy.coverage.title}</p>
              <p className="adv-text">
                <Lines lines={copy.coverage.text} />
              </p>
            </div>
          </article>
          <article className="adv-card adv-card-digital">
            <p className="adv-title">
              <Lines lines={copy.digital.title} />
            </p>
            <div className="adv-drones">
              <DesignSvg name="icons/drone-shahed" className="adv-icon" />
              <DesignSvg name="icons/drone-mavic" className="adv-icon" />
              <DesignSvg name="icons/drone-fpv" className="adv-icon" />
            </div>
          </article>
          <article className="adv-card adv-card-autonomy">
            <div className="adv-group adv-gap-16">
              <DesignSvg name="icons/clock" className="adv-icon" />
              <p className="adv-label">{copy.autonomy.label}</p>
            </div>
            <p className="adv-value">{copy.autonomy.value}</p>
            <p className="adv-text">{copy.autonomy.text}</p>
          </article>
          <article className="adv-card adv-card-distance">
            <div className="adv-group adv-gap-10">
              <div className="adv-group adv-gap-16">
                <DesignSvg name="icons/distance" className="adv-icon" />
                <p className="adv-label">
                  <Lines lines={copy.distance.label} />
                </p>
              </div>
              <p className="adv-value adv-value-tight ds-gradient-text">{copy.distance.value}</p>
            </div>
          </article>
          <article className="adv-card adv-card-station">
            <div className="adv-group adv-gap-8">
              <p className="adv-title adv-title-tight">{copy.station.title}</p>
              <p className="adv-text">{copy.station.text}</p>
            </div>
            <img className="adv-laptop" src="/design/home/advantage-laptop-monitoring.webp" alt="" />
          </article>
        </div>
      </div>
    </section>
  );
}

function About({ copy }) {
  return (
    <section className="home-section home-about">
      <div className="home-split home-split-media-first">
        <div className="home-about-media">
          <img src="/design/home/about-monitor.webp" alt="" />
        </div>
        <div className="home-about-text">
          <h2 className="home-about-title">
            <Lines lines={copy.title} />
          </h2>
          <p className="home-about-lead">{copy.text}</p>
          <Tags items={copy.tags} />
        </div>
      </div>
    </section>
  );
}

function Products({ copy, ui, onNavigate }) {
  const { trackRef, edges, scroll } = useCarousel();
  return (
    <section className="home-section home-products">
      <div className="home-inner">
        <H2>{copy.title}</H2>
        <ul className="ds-carousel product-track" ref={trackRef}>
          {copy.items.map((item) => (
            <li className="product-card" key={item.name}>
              <span className={`ds-badge ${item.preorder ? "is-muted" : ""}`}>{item.badge}</span>
              {/* Same address as the title link, so keyboards and screen readers skip it. */}
              <InternalLink
                className="product-card-media"
                href={productHref(item.id)}
                onNavigate={onNavigate}
                tabIndex={-1}
                aria-hidden="true"
              >
                <img src={item.image} alt="" loading="lazy" />
              </InternalLink>
              <div className="product-card-body">
                <h3 className="product-card-title">
                  <InternalLink href={productHref(item.id)} onNavigate={onNavigate}>
                    {item.name}
                  </InternalLink>
                </h3>
                <OrderButton label={copy.cta} href={productHref(item.id)} onNavigate={onNavigate} />
              </div>
            </li>
          ))}
        </ul>
        <CarouselArrows edges={edges} scroll={scroll} ui={ui} />
      </div>
    </section>
  );
}

function HowItWorks({ copy }) {
  return (
    <section className="home-section home-how">
      <div className="home-split home-split-text-first home-how-split">
        <div className="home-how-text">
          <div className="home-how-heading">
            <h2 className="ds-h2 ds-h2-left">
              <Lines lines={copy.title} />
            </h2>
            <p className="home-how-lead">{copy.text}</p>
          </div>
          <Accordion items={copy.steps} />
          <p className="home-note">{copy.note}</p>
        </div>
        <div className="home-how-diagram">
          <SdrDiagram copy={copy.diagram} />
        </div>
      </div>
    </section>
  );
}

function Tools({ detector, copy, onNavigate }) {
  return (
    <section className="home-tools">
      {copy.items.map((tool, index) => (
        <div className={`home-section home-tool ${index === 0 ? "is-first" : ""}`} key={tool.title}>
          {index === 0 ? <H2>{copy.title}</H2> : null}
          <div className={`home-split ${index % 2 ? "home-split-text-first" : "home-split-media-first"} home-tool-split`}>
            <div className={`home-tool-media ${tool.cutout ? "is-cutout" : ""}`}>
              <img src={tool.image} alt="" loading="lazy" />
            </div>
            <div className="home-tool-text">
              <div className="home-tool-copy">
                <div className="home-tool-heading">
                  <h3 className="home-tool-title">{tool.title}</h3>
                  <p className="home-tool-lead">{tool.text}</p>
                </div>
                <div className="home-tool-points">
                  <p className="home-tool-points-title">{copy.characteristics}</p>
                  <ul>
                    {tool.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
                {tool.note ? <p className="home-note">{tool.note}</p> : null}
              </div>
              <OrderButton label={copy.cta} href={detector ? productHref(detector.id) : "/shop"} onNavigate={onNavigate} />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

function SocialBanner({ copy }) {
  return (
    <section className="home-banner-wrap">
      <div className="home-banner">
        <img className="home-banner-pattern" src="/design/home/banner-pattern.svg" alt="" aria-hidden="true" />
        <H2 className="home-banner-title">
          <Lines lines={copy.title} />
        </H2>
        <div className="home-banner-socials">
          {BANNER_SOCIALS.map(([name, art]) => (
            <a href={SOCIAL_URL[name]} target="_blank" rel="noreferrer" aria-label={name} key={name}>
              <DesignSvg name={`icons/social-banner-${art}`} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Player over the page, full screen on phones. It has its own history entry, so the phone's "back" closes it. */
function VideoDialog({ video, closeLabel, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    if (!window.history.state?.video) window.history.pushState({ ...window.history.state, video: true }, "");
    const handleBack = () => dialog.close();
    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, []);
  const close = () => dialogRef.current.close();
  const handleClose = () => {
    if (window.history.state?.video) window.history.back();
    onClose();
  };
  return (
    <dialog
      className="video-dialog"
      aria-label={video.title}
      ref={dialogRef}
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <button type="button" className="video-dialog-close" aria-label={closeLabel} onClick={close} autoFocus>
        <DesignSvg name="icons/close" overrides={{ "#4C5944": "currentColor" }} />
      </button>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&playsinline=1`}
        title={video.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </dialog>
  );
}

function Videos({ copy, ui }) {
  const { trackRef, edges, scroll } = useCarousel();
  const [playing, setPlaying] = useState(null);
  return (
    <section className="home-section home-videos">
      <div className="home-inner">
        <H2>{copy.title}</H2>
        <ul className="ds-carousel video-track" ref={trackRef}>
          {copy.items.map((video) => (
            <li className="video-card" key={video.youtubeId}>
              <button type="button" aria-label={`${copy.play}: ${video.title}`} onClick={() => setPlaying(video)}>
                <img src={video.image} alt="" loading="lazy" />
                <span className="video-card-fade" />
                <span className="video-card-play">
                  <DesignSvg name="icons/play-button" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <CarouselArrows edges={edges} scroll={scroll} ui={ui} />
      </div>
      {playing ? <VideoDialog video={playing} closeLabel={copy.close} onClose={() => setPlaying(null)} /> : null}
    </section>
  );
}

function Compare({ copy, detector }) {
  if(!detector)return null;
  return (
    <section className="home-section home-compare">
      <H2>{copy.title}</H2>
      {/* The roles keep it a table for screen readers: phones lay it out as blocks. */}
      <table className="compare-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <td />
            <th scope="col" role="columnheader" className="is-ours">
              <DesignSvg name="compare/dvision" className="compare-device compare-device-ours" />
              <span className="compare-name">{detector.shortName}</span>
              <span className="compare-basis">{copy.ours.basis}</span>
            </th>
            <th scope="col" role="columnheader">
              <DesignSvg name="compare/analog" className="compare-device compare-device-theirs" />
              <span className="compare-name">{copy.theirs.name}</span>
              <span className="compare-basis">{copy.theirs.basis}</span>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {copy.rows.map(([label, ours, theirs]) => (
            <tr role="row" key={label}>
              <th scope="row" role="rowheader">{label}</th>
              <td role="cell" className="is-ours">{ours === true ? <Price gross={detector.price} net={detector.netPrice} /> : ours}</td>
              <td role="cell">{Array.isArray(theirs) ? <Lines lines={theirs} /> : theirs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** All answers are open, at the owner's request (Figma shows a dropdown): readers and search engines see everything. */
export function Faq({ copy }) {
  return (
    <section className="home-section home-faq" id="faq">
      <div className="home-inner">
        <H2>{copy.title}</H2>
        <div className="qa-list">
          {copy.items.map(({ question, answer }) => (
            <div className="qa-item" key={question}>
              <h3>{question}</h3>
              <div className="qa-answer">
                <p>{answer.intro}</p>
                {answer.list ? (
                  <ul>
                    {answer.list.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ language }) {
  const copy = (homeContent[language] || homeContent.uk).footer;
  return (
    <footer className="site-footer-ds">
      <div className="site-footer-ds-text">
        <p className="site-footer-ds-copy">{copy.copyright}</p>
        <p className="site-footer-ds-legal">{copy.legal}</p>
      </div>
      <SocialLinks />
    </footer>
  );
}

export function HomePage({ language, items, onNavigate }) {
  const detector=items.find(x=>x.category==="detector"&&!x.soldOut);
  const products=items.filter(x=>!x.soldOut).map(x=>({...x,name:x.shortName}));
  const copy = homeContent[language] || homeContent.uk;
  return (
    <main className="home">
      <Hero detector={detector} copy={copy.hero} onNavigate={onNavigate} />
      <Advantages copy={copy.advantages} />
      <About copy={copy.about} />
      {products.length>0 && <Products copy={{...copy.products,items:products}} ui={copy.ui} onNavigate={onNavigate} />}
      <HowItWorks copy={copy.howItWorks} />
      <hr className="home-divider" />
      <Tools detector={detector} copy={copy.tools} onNavigate={onNavigate} />
      <SocialBanner copy={copy.socialBanner} />
      <Videos copy={copy.videos} ui={copy.ui} />
      <Compare detector={detector} copy={copy.compare} />
      {detector?.faq.length > 0 && <Faq copy={{...copy.faq,items:detector.faq}} />}
    </main>
  );
}
