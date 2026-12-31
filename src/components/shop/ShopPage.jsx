import { useState } from "react";
import { productHref, shopContent, soldOutLast } from "../../data/shop.js";
import { Price } from "./Price.jsx";
import { InternalLink } from "../InternalLink.jsx";
import { HelpBanner } from "../info/HelpBanner.jsx";
import { WHATSAPP_URL } from "../../data/content.js";

export function ShopPage({ items:products, language, onNavigate }) {
  const copy = shopContent[language] || shopContent.uk;
  const [filter, setFilter] = useState("all");
  const filters = [{ id: "all", label: `${copy.all} (${products.length})` }, ...copy.filters];
  const items = soldOutLast(filter === "all" ? products : products.filter((item) => item.category === filter));

  return (
    <main className="shop is-catalog">
      <nav className="shop-breadcrumbs" aria-label={copy.breadcrumbs.label}>
        <InternalLink href="/" onNavigate={onNavigate}>
          {copy.breadcrumbs.home}
        </InternalLink>
        <span aria-hidden="true">{"  /  "}</span>
        <span aria-current="page">{copy.breadcrumbs.current}</span>
      </nav>

      <div className="shop-heading">
        <h1 className="ds-h2 ds-h2-left">{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </div>

      <div className="shop-filters" role="group" aria-label={copy.filtersLabel}>
        {filters.map(({ id, label }) => (
          <button type="button" className="shop-filter" aria-pressed={filter === id} onClick={() => setFilter(id)} key={id}>
            {label}
          </button>
        ))}
      </div>

      <div className="shop-body">
        <ul className="shop-grid">
          {items.map((item) => (
            <li className={`product-card ${item.soldOut ? "is-sold-out" : ""}`} key={item.id}>
              <span className={`ds-badge ${item.preorder || item.soldOut ? "is-muted" : ""}`}>{item.badge}</span>
              {/* Same address as the title link, so keyboards and screen readers skip it. */}
              <InternalLink
                className="product-card-media"
                href={productHref(item.id)}
                onNavigate={onNavigate}
                tabIndex={-1}
                aria-hidden="true"
              >
                <img src={item.image} alt="" />
              </InternalLink>
              <div className="product-card-body">
                <div className="shop-card-text">
                  <h2 className="product-card-title">
                    <InternalLink href={productHref(item.id)} onNavigate={onNavigate}>
                      {item.name}
                    </InternalLink>
                  </h2>
                  <p className="shop-card-price">
                    <Price gross={item.price} net={item.netPrice} />
                  </p>
                </div>
                {item.soldOut ? null : (
                  <InternalLink
                    className="ds-button is-small"
                    href={productHref(item.id)}
                    aria-label={`${copy.cta}: ${item.name}`}
                    onNavigate={onNavigate}
                  >
                    {copy.cta}
                  </InternalLink>
                )}
              </div>
            </li>
          ))}
        </ul>

        <HelpBanner title={copy.help.title} text={copy.help.text}>
          <a className="ds-button shop-help-button" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
            {copy.help.cta}
          </a>
        </HelpBanner>
      </div>
    </main>
  );
}
