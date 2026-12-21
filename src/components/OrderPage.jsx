import { catalogGroups } from '../lib/liveCatalog.js';
import { ArrowUp, Antenna, CarFront, CircleCheck, Radar, ShieldHalf, ImageOff, TriangleAlert } from "lucide-react";
import { motion } from "framer-motion";
import { FinalCTA } from "./FinalCTA.jsx";

const ITEM_ICONS = {
  radar: Radar,
  "car-front": CarFront,
  antenna: Antenna,
  "shield-half": ShieldHalf,
};

// Card layout follows category; display sections follow the API group.
export const PART_CATEGORY = "part";

export function ItemTag({ item }) {
  if (!item.tag) return null;
  return <span className={`order-item-tag order-item-tag-${item.tagStatus}`}>{item.tag}</span>;
}

export function ItemPhoto({ item, order }) {
  if (item.photo) {
    return (
      <div className="order-item-photo has-photo">
        <ItemTag item={item} />
        <img src={item.photo} alt={item.name} loading="lazy" />
      </div>
    );
  }

  const Icon = ITEM_ICONS[item.icon] || ImageOff;

  return (
    <div className="order-item-photo">
      <ItemTag item={item} />
      <Icon aria-hidden="true" />
      <span className="order-item-photo-label" aria-hidden="true">{order.photoPendingLabel}</span>
    </div>
  );
}

// The order button; a sold-out or unavailable item gets a disabled button that cannot be clicked.
function OrderButton({ item, order, orderLabel, className, href, onClick }) {
  if (item.available === false) {
    const label = item.soldOut
      ? (item.language === "en" ? "Sold out" : "Розпродано")
      : (order.unavailableLabel || (item.language === "en" ? "Not available to order" : "Недоступний для замовлення"));
    return (
      <button type="button" className={`btn btn-primary ${className} is-sold-out`} disabled>
        <span>{label}</span>
      </button>
    );
  }
  return (
    <a className={`btn btn-primary ${className}`} href={href} onClick={onClick}>
      <span>{orderLabel}</span>
    </a>
  );
}

export function ItemModel({ item, order }) {
  if (!item.model) return null;
  const models = item.model.split(", ");
  return (
    <p className="order-item-model">
      {order.modelLabel}:{" "}
      {models.map((model, index) => (
        <span key={model}>
          {model}
          {index < models.length - 1 ? ", " : ""}
        </span>
      ))}
    </p>
  );
}

export function DescriptionScroll({ label, paragraphs }) {
  return (
    <div className="order-description">
      <h4>{label}</h4>
      <div className="order-description-full">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}

export function CharacteristicsTable({ title, rows }) {
  return (
    <div className="order-spec-table">
      <h4>{title}</h4>
      <dl className="order-spec-list">
        {rows.map(([label, value]) => (
          <div className="order-spec-row" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function FunctionalityGrid({ title, items }) {
  return (
    <div className="order-functionality">
      <h4>{title}</h4>
      <div className="order-functionality-grid">
        {items.map((text) => (
          <div className="order-functionality-tile" key={text}>
            <CircleCheck aria-hidden="true" />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ItemNotice({ notice }) {
  return (
    <div className="order-notice" role="note">
      <h4>
        <TriangleAlert aria-hidden="true" />
        {notice.title}
      </h4>
      <ul>
        {notice.items.map(([label, text]) => (
          <li key={label}>
            <strong>{label}:</strong> {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ExtrasList({ title, items }) {
  return (
    <div className="order-extra-group">
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

// Current price with an asterisk, then a yellow box under it:
// "27 000 грн з 1 січня 2027" and "* Щоб зберегти поточну ціну…".
// Built from spans so it can also sit inside the cart's clickable product rows.
export function FuturePriceBox({ lines, label, note }) {
  return (
    <span className="order-price-future" role="note">
      {lines.map(([tierLabel, value]) => (
        <span className="order-price-future-line" key={tierLabel || "price"}>
          {tierLabel ? `${tierLabel}: ` : ""}
          <strong>{value}</strong> {label}
        </span>
      ))}
      {note ? <span className="order-price-note">* {note}</span> : null}
    </span>
  );
}

export function VatPrice({net, gross, language}) {
  const uk = language !== "en";
  return <span className="vat-prices">
    <span>{uk ? "Вартість без ПДВ" : "Price excluding VAT"} <strong>{net}</strong></span>
    <span>{uk ? "Вартість з ПДВ" : "Price including VAT"} <strong>{gross}</strong></span>
  </span>;
}

export function PriceBlock({ label, price, netPrices = {}, language, futureLabel, futurePrice, futureNote }) {
  if (Array.isArray(price)) {
    const futureTiers = futureLabel && Array.isArray(futurePrice) ? Object.fromEntries(futurePrice) : {};
    const futureLines = price.filter(([tierLabel]) => futureTiers[tierLabel]).map(([tierLabel]) => [tierLabel, futureTiers[tierLabel]]);
    return (
      <div className="order-price order-price-tiers">
        <span className="order-price-label">{label}</span>
        <ul>
          {price.map(([tierLabel, tierValue]) => (
            <li key={tierLabel}>
              {tierLabel}: {netPrices[tierLabel] ? <VatPrice net={netPrices[tierLabel]} gross={tierValue} language={language} /> : <strong>{tierValue}</strong>}
              {futureTiers[tierLabel] && futureNote ? "*" : null}
            </li>
          ))}
        </ul>
        {futureLines.length ? <FuturePriceBox lines={futureLines} label={futureLabel} note={futureNote} /> : null}
      </div>
    );
  }

  const single = futureLabel && typeof futurePrice === "string" ? futurePrice : undefined;
  const line = (
    <p className="order-price">
      {netPrices.single ? <VatPrice net={netPrices.single} gross={price} language={language} /> : <>{label}: <strong>{price}</strong></>}
      {single && futureNote ? "*" : null}
    </p>
  );
  if (!single) return line;
  return (
    <div className="order-price-group">
      {line}
      <FuturePriceBox lines={[[null, single]]} label={futureLabel} note={futureNote} />
    </div>
  );
}

function OrderItem({ item, order, orderLabel, onNavigate }) {
  const cartHref = `/cart?item=${item.id}`;
  const goToCart = (event) => {
    event.preventDefault();
    if(item.available !== false) onNavigate(cartHref);
  };
  const [firstGroup, secondGroup] = item.characteristics || [];

  return (
    <motion.article
      className="order-item"
      id={item.id}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 90, damping: 18 }}
    >
      <div className="order-item-top">
        <ItemPhoto item={item} order={order} />
        <div className="order-item-intro">
          <h3>{item.name}</h3>
          <ItemModel item={item} order={order} />
          <p className="order-item-short">{item.short}</p>
          <OrderButton item={item} order={order} orderLabel={orderLabel} className="order-item-cta-mobile" href={cartHref} onClick={goToCart} />
          {firstGroup ? <CharacteristicsTable title={firstGroup.title} rows={firstGroup.rows} /> : null}
        </div>
      </div>

      <div className={`order-description-row ${secondGroup ? "" : "order-description-row-single"}`}>
        <DescriptionScroll label={order.descriptionLabel} paragraphs={item.description} />
        {secondGroup ? <CharacteristicsTable title={secondGroup.title} rows={secondGroup.rows} /> : null}
      </div>

      {item.functionality?.items?.length ? (
        <FunctionalityGrid title={item.functionality.title} items={item.functionality.items} />
      ) : null}

      {item.notice ? <ItemNotice notice={item.notice} /> : null}

      {item.extras?.length ? (
        <div className="order-extras">
          {item.extras.map((extra) => (
            <ExtrasList title={extra.title} items={extra.items} key={extra.title} />
          ))}
        </div>
      ) : null}

      {item.price ? <PriceBlock netPrices={item.netPrices} language={item.language} label={order.priceLabel} price={item.price} futureLabel={order.futurePriceLabel} futurePrice={item.futurePrice} futureNote={order.futurePriceNote} /> : null}

      <OrderButton item={item} order={order} orderLabel={orderLabel} className="order-item-cta" href={cartHref} onClick={goToCart} />
    </motion.article>
  );
}

function PartItem({ item, order, orderLabel, onNavigate }) {
  const cartHref = `/cart?item=${item.id}`;
  const goToCart = (event) => {
    event.preventDefault();
    if(item.available !== false) onNavigate(cartHref);
  };

  return (
    <motion.article
      className="order-part"
      id={item.id}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 90, damping: 18 }}
    >
      <ItemPhoto item={item} order={order} />
      <div className="order-item-intro">
        <h3>{item.name}</h3>
        <ItemModel item={item} order={order} />
        <p className="order-item-short">{item.short}</p>
      </div>
      <div className="order-part-details">
        <DescriptionScroll label={item.descriptionLabel || order.descriptionLabel} paragraphs={item.description} />
        <div className="order-part-buy">
          {item.price ? <PriceBlock netPrices={item.netPrices} language={item.language} label={order.priceLabel} price={item.price} futureLabel={order.futurePriceLabel} futurePrice={item.futurePrice} futureNote={order.futurePriceNote} /> : null}
          <OrderButton item={item} order={order} orderLabel={orderLabel} className="order-part-cta" href={cartHref} onClick={goToCart} />
        </div>
      </div>
    </motion.article>
  );
}

function QuickNav({ items, quickNav }) {
  const links = quickNav
    .map(([label, category]) => {
      const first = items.find((item) => item.category === category);
      return [label, first?.id];
    })
    .filter(([, id]) => id);

  if (!links.length) return null;

  return (
    <nav className="order-quicknav" aria-label="Quick product navigation">
      {links.map(([label, id]) => (
        <a className="order-quicknav-tab" href={`#${id}`} key={id}>
          {label}
        </a>
      ))}
    </nav>
  );
}

function BackToTop() {
  return (
    <button
      type="button"
      className="order-back-to-top"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}

export function OrderPage({ content, onNavigate }) {
  const { order } = content;
  const { main, additional } = catalogGroups(order.items);
  const renderItem = item => item.category === PART_CATEGORY ?
    <PartItem key={item.id} item={item} order={order} orderLabel={content.meta.primaryAction} onNavigate={onNavigate}/> :
    <OrderItem key={item.id} item={item} order={order} orderLabel={content.meta.primaryAction} onNavigate={onNavigate}/>;

  return (
    <main className="order-page">
      <section className="section order-hero">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, type: "spring", stiffness: 90, damping: 18 }}>
          <h1>{order.title}</h1>
        </motion.div>
        <QuickNav items={[...main,...additional]} quickNav={order.quickNav} />
      </section>

      {main.length > 0 && <section className="section order-list-section"><div className="order-list">{main.map(renderItem)}</div></section>}
      {additional.length > 0 && <section className="section order-list-section" aria-labelledby="additional-products-title">
        <h2 id="additional-products-title" className="catalog-group-title">{order.additionalProductsTitle}</h2>
        <div className="order-list">{additional.map(renderItem)}</div>
      </section>}

      <BackToTop />

      <FinalCTA content={content} />
    </main>
  );
}
