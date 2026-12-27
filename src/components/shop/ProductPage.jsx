import { useState } from "react";
import { DesignSvg } from "../design/DesignSvg.jsx";
import { Price } from "./Price.jsx";
import { InternalLink } from "../InternalLink.jsx";
import { CarouselArrows, Faq, useCarousel } from "../home/HomePage.jsx";
import { homeContent } from "../../data/home.js";
import { productContent } from "../../data/products.js";
import { productFaq } from "../../data/productFaq.js";
import { cartKey, findProduct, PLACEHOLDER, productHref, shopContent } from "../../data/shop.js";
import { useCart } from "../../lib/cartStore.js";

const count = (number, forms, language) => `${number} ${forms[new Intl.PluralRules(language).select(number)] || forms.many}`;

/** Whether an item is in the order, and a switch that adds one piece or takes the item out. */
function useOrder() {
  const [quantities, setQuantities] = useCart();
  return {
    has: (item) => quantities[cartKey(item)] > 0,
    toggle: (item) => {
      const key = cartKey(item);
      setQuantities((current) => ({ ...current, [key]: current[key] > 0 ? 0 : 1 }));
    },
  };
}

function Badge({ item }) {
  return <span className={`ds-badge ${item.preorder || item.soldOut ? "is-muted" : ""}`}>{item.badge}</span>;
}

function Gallery({ item, images, copy, ui }) {
  const [current, setCurrent] = useState(0);
  const hasSeveral = images.length > 1;
  const number = (value) => String(value).padStart(2, "0");
  return (
    <div className="product-gallery" role="group" aria-label={copy.label}>
      <div className={`product-photo ${hasSeveral ? "has-controls" : ""}`}>
        <div className="product-photo-frame">
          <Badge item={item} />
          {/* Every photo gets the same frame: a taller one has its own blurred copy at the sides. */}
          {hasSeveral ? <img className="product-photo-backdrop" src={images[current]} alt="" /> : null}
          <img
            className={images[current] === PLACEHOLDER ? "is-placeholder" : undefined}
            src={images[current]}
            alt={images[current] === PLACEHOLDER ? "" : item.name}
          />
        </div>
        {hasSeveral ? (
          <div className="product-photo-controls">
            <p aria-live="polite">
              {number(current + 1)} / {number(images.length)}
            </p>
            <CarouselArrows
              ui={ui}
              edges={{ start: current === 0, end: current === images.length - 1 }}
              scroll={(direction) => setCurrent(current + direction)}
            />
          </div>
        ) : null}
      </div>
      {hasSeveral ? (
        <div className="product-thumbs">
          {images.map((src, index) => (
            <button
              type="button"
              aria-label={`${copy.photo} ${index + 1}`}
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
              key={index}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Accessory row: the whole card adds the item to the order or takes it out. */
function KitOption({ item, name, order }) {
  const added = order.has(item);
  return (
    <li>
      <button type="button" className="kit-option" aria-pressed={added} onClick={() => order.toggle(item)}>
        <img src={item.thumb || PLACEHOLDER} alt="" />
        <span className="kit-option-text">
          <span className="kit-option-status">{item.badge}</span>
          <span className="kit-option-name">{name}</span>
          <Price className="kit-option-price" gross={item.price} net={item.netPrice} />
        </span>
        {added ? (
          <span className="kit-option-check">
            <DesignSvg name="icons/check" overrides={{ "#A4CC5B": "var(--text-on-accent)" }} />
          </span>
        ) : null}
      </button>
    </li>
  );
}

function KitGroup({ title, options, order, scrolls = false }) {
  return (
    <section className="kit-group">
      <h2>{title}</h2>
      <ul className={scrolls ? "kit-scroll" : undefined}>
        {options.map(({ item, name }) => (
          <KitOption item={item} name={name} order={order} key={item.id} />
        ))}
      </ul>
    </section>
  );
}

function Related({ copy, items, ui, onNavigate }) {
  const { trackRef, edges, scroll } = useCarousel();
  return (
    <section className="product-related">
      <div className="product-related-heading">
        <h2 className="ds-h2 ds-h2-left">{copy.equipment}</h2>
        <CarouselArrows edges={edges} scroll={scroll} ui={ui} />
      </div>
      <ul className="ds-carousel" ref={trackRef}>
        {items.map((item) => (
          <li className="product-card" key={item.id}>
            <Badge item={item} />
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
              <InternalLink
                className="ds-button"
                href={productHref(item.id)}
                aria-label={`${copy.details}: ${item.name}`}
                onNavigate={onNavigate}
              >
                {copy.details}
              </InternalLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProductPage({ id, language, onNavigate }) {
  const copy = productContent[language] || productContent.uk;
  const shop = shopContent[language] || shopContent.uk;
  const home = homeContent[language] || homeContent.uk;
  const faq = productFaq[language] || productFaq.uk;
  const order = useOrder();
  const item = findProduct(id, language);
  const product = copy.items[id];
  const title = product.title || item.name;
  const isDetector = id === "detector";
  const added = order.has(item);

  const option = (entry) => {
    const [optionId, name] = Array.isArray(entry) ? entry : [entry];
    const optionItem = findProduct(optionId, language);
    return { item: optionItem, name: name || copy.shortNames[optionId] || optionItem.name };
  };
  const detector = findProduct("detector", language);
  // The accessories chosen for this product come first, then everything else that can be ordered.
  const chosen = product.options.map(option);
  const equipment = [...chosen, ...shop.items.filter((other) => !chosen.some((entry) => entry.item.id === other.id)).map((other) => option(other.id))].filter(
    (entry) => entry.item.id !== id && entry.item.id !== "detector" && !entry.item.soldOut,
  );
  const relatedIds = [...new Set([...(product.related || []), ...copy.related, ...shop.items.map((other) => other.id)])];
  const related = relatedIds
    .map((otherId) => findProduct(otherId, language))
    .filter((other) => other.id !== id && other.id !== "detector" && !other.soldOut);

  return (
    <main className={`product-page ${isDetector ? "is-detector" : ""}`}>
      <div className="product-main">
        <nav className="shop-breadcrumbs" aria-label={shop.breadcrumbs.label}>
          <InternalLink href="/" onNavigate={onNavigate}>
            {shop.breadcrumbs.home}
          </InternalLink>
          <span aria-hidden="true">{"  /  "}</span>
          <InternalLink href="/shop" onNavigate={onNavigate}>
            {copy.catalog}
          </InternalLink>
          <span aria-hidden="true">{"  /  "}</span>
          <span aria-current="page">{title}</span>
        </nav>

        <div className="product-sections">
          <div className="product-layout">
            <div className="product-top">
              <h1 className="ds-h2 ds-h2-left product-title">{title}</h1>
              <div className="product-hero">
                <Gallery item={item} images={product.images || [PLACEHOLDER]} copy={copy.gallery} ui={home.ui} />
                <div className="product-overview">
                  <div className="product-lead">
                    <p className="product-short">{product.short}</p>
                    <p className="product-model">
                      {copy.model}: {product.model}
                    </p>
                  </div>
                  {product.keySpecs ? (
                    <div className="product-key-specs">
                      <h2>{product.keySpecs.title}</h2>
                      <dl>
                        {product.keySpecs.rows.map(([label, lines]) => (
                          <div key={label}>
                            <dt>{label}:</dt>{" "}
                            <dd>
                              {lines.map((line, index) => (
                                <span key={line}>
                                  {index ? <br /> : null}
                                  {line}
                                </span>
                              ))}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ) : null}
                  <p className="product-price">
                    <Price gross={item.price} net={item.netPrice} />
                  </p>
                  {item.soldOut ? (
                    <button type="button" className="ds-button product-order" disabled>
                      {item.badge}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`ds-button product-order ${added ? "is-added" : ""}`}
                      aria-pressed={added}
                      onClick={() => order.toggle(item)}
                    >
                      {added ? <DesignSvg name="icons/check" overrides={{ "#A4CC5B": "currentColor" }} /> : null}
                      {added ? copy.added : copy.add}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <aside className="product-kit">
              {isDetector ? null : (
                <KitGroup title={copy.compatible} options={[{ item: detector, name: detector.name }]} order={order} />
              )}
              <KitGroup title={copy.equipment} options={equipment} order={order} scrolls />
            </aside>

            <div className="product-details">
              <section className="product-description">
                <h2>{product.descriptionTitle || copy.description}</h2>
                {product.description.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
              {product.specs ? (
                <section className="product-specs">
                  <h2>{product.specs.title}</h2>
                  <dl>
                    {product.specs.rows.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}
              {(product.lists || []).map((list) => (
                <section className="product-list" key={list.title}>
                  <h2>{list.title}</h2>
                  <ul>
                    {list.items.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          <Related copy={copy} items={related} ui={home.ui} onNavigate={onNavigate} />
        </div>
      </div>

      {/* The FAQ section of the home page with this product's own questions. */}
      <div className="home product-faq">
        <Faq copy={{ title: home.faq.title, items: faq[id] }} />
      </div>
    </main>
  );
}

/** Bar with the current order. It rests under the footer and sticks to the bottom of the screen above it. */
export function KitBar({ id, language, onNavigate }) {
  const copy = productContent[language] || productContent.uk;
  const shop = shopContent[language] || shopContent.uk;
  const [quantities] = useCart();
  const lines = shop.items
    .map((item) => ({ item, quantity: Number(quantities[cartKey(item)]) || 0 }))
    .filter((line) => line.quantity > 0);
  if (!lines.length) return null;

  // The detector names the kit; without it, the product of this page, or the first one in the order.
  const main = lines.find((line) => line.item.id === "detector") || lines.find((line) => line.item.id === id) || lines[0];
  const goods = lines.reduce((sum, line) => sum + line.quantity, 0);
  const sum = (field) => lines.reduce((total, line) => total + line.quantity * line.item[field], 0);
  const accessories = goods - main.quantity;
  const name = copy.shortNames[main.item.id] || main.item.name;

  return (
    <section className="kit-bar" aria-label={copy.kit.label}>
      <div className="kit-bar-inner">
        <div className="kit-bar-summary" role="status">
          <p className="kit-bar-title">
            {copy.kit.label}: {count(goods, copy.kit.goods, language)}
          </p>
          <p>
            {name} × {main.quantity}
            {accessories ? ` + ${count(accessories, copy.kit.accessories, language)}` : ""}
          </p>
        </div>
        <div className="kit-bar-total">
          <p>{copy.kit.total}</p>
          <p className="kit-bar-sum">
            <Price gross={sum("price")} net={sum("netPrice")} />
          </p>
        </div>
        <InternalLink className="ds-button" href="/cart" onNavigate={onNavigate}>
          {copy.kit.checkout}
        </InternalLink>
      </div>
    </section>
  );
}
