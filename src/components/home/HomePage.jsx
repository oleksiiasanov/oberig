import { useCallback, useEffect, useRef, useState } from "react";
import { DesignSvg } from "../design/DesignSvg.jsx";
import { SdrDiagram } from "./SdrDiagram.jsx";
import { homeContent } from "../../data/home.js";
import { SOCIAL_LINKS } from "../../data/content.js";

const SOCIAL_URL = Object.fromEntries(SOCIAL_LINKS.map(([name, , href]) => [name, href]));
// Order and artwork as in the Figma banner and footer.
const BANNER_SOCIALS = [["Instagram", 1], ["TikTok", 2], ["YouTube", 3], ["Facebook", 4]];
const FOOTER_SOCIALS = [["Facebook", 1], ["Instagram", 2], ["TikTok", 3], ["YouTube", 4]];

function OrderButton({ label, onNavigate }) {
  return (
    <a
      className="ds-button"
      href="/order"
      onClick={(event) => {
        event.preventDefault();
        onNavigate("/order");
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
function useCarousel() {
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

function CarouselArrows({ edges, scroll, ui }) {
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

/** FAQ card / dropdown menu from the design system. Items the design has no text for yet do not open. */
function Accordion({ items, defaultOpen = 0, variant = "faq", renderAnswer }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`ds-accordion ds-accordion-${variant}`}>
      {items.map((item, index) => {
        const isOpen = open === index && item.answer;
        const hasAnswer = Boolean(item.answer);
        const id = `${variant}-${index}`;
        return (
          <div className={`ds-accordion-item ${isOpen ? "is-open" : ""}`} key={item.title}>
            <h3>
              <button
                type="button"
                aria-expanded={Boolean(isOpen)}
                aria-controls={hasAnswer ? id : undefined}
                aria-disabled={!hasAnswer || undefined}
                data-missing-copy={hasAnswer ? undefined : "true"}
                onClick={() => hasAnswer && setOpen(isOpen ? -1 : index)}
              >
                <span>{item.title}</span>
                <DesignSvg name={isOpen ? "icons/dropdown-up" : "icons/dropdown-down-16"} className="ds-accordion-icon" />
              </button>
            </h3>
            {isOpen ? (
              <div className="ds-accordion-body" id={id}>
                {renderAnswer(item.answer)}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function Hero({ copy, onNavigate }) {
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
          <OrderButton label={copy.cta} onNavigate={onNavigate} />
        </div>
        <div className="home-hero-media">
          {/* Placeholder: Figma has an empty image slot here; the current site photo stands in. */}
          <img src="/hero_main.png" alt="" />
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
          <article className="adv-card adv-card-range">
            <img className="adv-range-device" src="/design/home/advantage-detector.webp" alt="" />
            <img className="adv-range-screen" src="/design/home/advantage-screen.webp" alt="" />
            <p className="adv-label">{copy.range.label}</p>
            <p className="adv-value ds-gradient-text">{copy.range.value}</p>
          </article>
          <article className="adv-card">
            <DesignSvg name="icons/shield" className="adv-icon" />
            <p className="adv-title">{copy.coverage.title}</p>
            <p className="adv-text">
              <Lines lines={copy.coverage.text} />
            </p>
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
          <article className="adv-card">
            <DesignSvg name="icons/clock" className="adv-icon" />
            <p className="adv-label">{copy.autonomy.label}</p>
            <p className="adv-value">{copy.autonomy.value}</p>
            <p className="adv-text">{copy.autonomy.text}</p>
          </article>
          <article className="adv-card">
            <DesignSvg name="icons/distance" className="adv-icon" />
            <p className="adv-label">
              <Lines lines={copy.distance.label} />
            </p>
            <p className="adv-value ds-gradient-text">{copy.distance.value}</p>
          </article>
          <article className="adv-card adv-card-station">
            <p className="adv-title adv-title-tight">{copy.station.title}</p>
            <p className="adv-text">{copy.station.text}</p>
            <img className="adv-laptop" src="/design/home/advantage-laptop.webp" alt="" />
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
              <div className="product-card-media">
                <img src={item.image} alt="" loading="lazy" />
              </div>
              <div className="product-card-body">
                <h3 className="product-card-title">{item.name}</h3>
                <OrderButton label={copy.cta} onNavigate={onNavigate} />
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
          <Accordion
            variant="steps"
            items={copy.steps.map((step) => ({ title: step.title, answer: step.answer }))}
            renderAnswer={(answer) => <p>{answer}</p>}
          />
          <p className="home-note">{copy.note}</p>
        </div>
        <div className="home-how-diagram">
          <SdrDiagram copy={copy.diagram} />
        </div>
      </div>
    </section>
  );
}

function Tools({ copy, onNavigate }) {
  return (
    <section className="home-tools">
      {copy.items.map((tool, index) => (
        <div className={`home-section home-tool ${index === 0 ? "is-first" : ""}`} key={tool.title}>
          {index === 0 ? <H2>{copy.title}</H2> : null}
          <div className={`home-split ${index % 2 ? "home-split-text-first" : "home-split-media-first"} home-tool-split`}>
            <div className="home-tool-media">
              {/* Placeholder: Figma has an empty image slot here; the current site photo stands in. */}
              <img src={tool.image} alt="" loading="lazy" />
            </div>
            <div className="home-tool-text">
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
              <OrderButton label={copy.cta} onNavigate={onNavigate} />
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

function Videos({ copy, ui }) {
  const { trackRef, edges, scroll } = useCarousel();
  return (
    <section className="home-section home-videos">
      <div className="home-inner">
        <H2>{copy.title}</H2>
        <ul className="ds-carousel video-track" ref={trackRef}>
          {copy.items.map((image) => (
            <li className="video-card" key={image}>
              <a href={SOCIAL_URL.YouTube} target="_blank" rel="noreferrer" aria-label={copy.play}>
                <img src={image} alt="" loading="lazy" />
                <span className="video-card-fade" />
                <span className="video-card-play">
                  <DesignSvg name="icons/play-button" />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <CarouselArrows edges={edges} scroll={scroll} ui={ui} />
      </div>
    </section>
  );
}

function Compare({ copy }) {
  return (
    <section className="home-section home-compare">
      <H2>{copy.title}</H2>
      <div className="compare-scroll">
        <table className="compare-table">
          <thead>
            <tr>
              <td />
              <th scope="col" className="is-ours">
                <DesignSvg name="compare/dvision" className="compare-device compare-device-ours" />
                <span className="compare-name">{copy.ours.name}</span>
                <span className="compare-basis">{copy.ours.basis}</span>
              </th>
              <th scope="col">
                <DesignSvg name="compare/analog" className="compare-device compare-device-theirs" />
                <span className="compare-name">{copy.theirs.name}</span>
                <span className="compare-basis">{copy.theirs.basis}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {copy.rows.map(([label, ours, theirs]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className="is-ours">{ours}</td>
                <td>{Array.isArray(theirs) ? <Lines lines={theirs} /> : theirs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Faq({ copy }) {
  return (
    <section className="home-section home-faq" id="faq">
      <div className="home-inner">
        <H2>{copy.title}</H2>
        <Accordion
          items={copy.items.map((item) => ({ title: item.question, answer: item.answer }))}
          renderAnswer={(answer) => (
            <>
              <p>{answer.intro}</p>
              <ul>
                {answer.list.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </>
          )}
        />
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
      <div className="site-footer-ds-socials">
        {FOOTER_SOCIALS.map(([name, art]) => (
          <a href={SOCIAL_URL[name]} target="_blank" rel="noreferrer" aria-label={name} key={name}>
            <DesignSvg name={`icons/social-footer-${art}`} overrides={{ "#2C3823": "var(--surface-subtle)" }} />
          </a>
        ))}
      </div>
    </footer>
  );
}

export function HomePage({ language, onNavigate }) {
  const copy = homeContent[language] || homeContent.uk;
  return (
    <main className="home">
      <Hero copy={copy.hero} onNavigate={onNavigate} />
      <Advantages copy={copy.advantages} />
      <About copy={copy.about} />
      <Products copy={copy.products} ui={copy.ui} onNavigate={onNavigate} />
      <HowItWorks copy={copy.howItWorks} />
      <hr className="home-divider" />
      <Tools copy={copy.tools} onNavigate={onNavigate} />
      <SocialBanner copy={copy.socialBanner} />
      <Videos copy={copy.videos} ui={copy.ui} />
      <Compare copy={copy.compare} />
      <Faq copy={copy.faq} />
    </main>
  );
}
