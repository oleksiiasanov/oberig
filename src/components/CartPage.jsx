import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DesignSvg } from "./design/DesignSvg.jsx";
import { Price } from "./shop/Price.jsx";
import { InternalLink } from "./InternalLink.jsx";
import { CheckoutChallenge } from "./CheckoutChallenge.jsx";
import { checkoutContent } from "../data/checkout.js";
import { cartKey, formatMoney, PLACEHOLDER, productHref, shopContent } from "../data/shop.js";
import { lineKey, useCart } from "../lib/cartStore.js";
import { clearAttempt, orderAttempt, readAttempt, saveAttempt, submitCheckout, submitVerifiedCrm } from "../lib/checkout.js";
import { checkoutFailure, createCheckoutReporter, emitCheckout } from "../lib/checkout-diagnostics.js";
import { checkCart, itemPrice } from "../lib/liveCatalog.js";
import { LOCAL_DEMO, QUESTIONNAIRE_PATH, saveQuestionnaire } from "../lib/questionnaire.js";
import { localizePath } from "../lib/locale.js";
import { submitOrder } from "../lib/submitOrder.js";

const ORDER_API_URL = import.meta.env.VITE_ORDER_API_URL || "https://api.dvision.com.ua/order";
const TURNSTILE_SITEKEY = import.meta.env.VITE_TURNSTILE_SITEKEY || "";
const PRICES_KEY = "dvision-cart-prices";

const MAX_QUANTITY = 999;
const reportCheckout = createCheckoutReporter(ORDER_API_URL);

const tabStorage = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

function readPrices() {
  try {
    return JSON.parse(tabStorage()?.getItem(PRICES_KEY) || "{}");
  } catch {
    return {};
  }
}

const linesTotal = (lines, field) => lines.reduce((sum, line) => sum + line.quantity * Math.round(line[field] * 100), 0) / 100;

// Keeps only "+" and digits so words and symbols can't be typed in; a local "050…" number gets the country code.
function sanitizePhone(value) {
  const digits = value.replace(/\D/g, "");
  if(!digits)return "";
  return `+${digits.startsWith("0") ? "38" : ""}${digits}`.slice(0, 16);
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  if (!/^[1-9]/.test(digits)) return false;
  if (digits.startsWith("380")) return digits.length === 12;
  return digits.length >= 8 && digits.length <= 15;
}

// The CRM and the orders sheet ("ПІБ") hold one full name, surname first.

function splitName(fullName = "") {
  const words = fullName.trim().split(/\s+/);
  return { name: words.pop(), surname: words.join(" ") };
}

function QuantityControl({ value, name, copy, onChange }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  return (
    <div className="checkout-quantity" role="group" aria-label={`${copy.quantity}: ${name}`}>
      <button type="button" aria-label={copy.less} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={copy.quantity}
        value={draft}
        onChange={(event) => {
          const digits = event.target.value;
          if(!/^\d{0,3}$/.test(digits)) {
            setDraft(digits);
            event.target.setCustomValidity(copy.quantity+" (1–999)");
            event.target.reportValidity();
            return;
          }
          event.target.setCustomValidity("");
          setDraft(digits);
          if (Number(digits) >= 1) onChange(Number(digits));
        }}
        onBlur={(event) => {event.target.setCustomValidity("");setDraft(String(value));}}
      />
      <button type="button" aria-label={copy.more} disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="checkout-field">
      <span>{label}</span>
      {children}
      {error ? (
        <span className="checkout-error" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

const HEADER_CLEARANCE = 89;

/** Two columns from the same width as in checkout.css. */
const TWO_COLUMNS = "(min-width: 1040px)";
const watchColumns = (onChange) => {
  const query = window.matchMedia(TWO_COLUMNS);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const hasTwoColumns = () => window.matchMedia(TWO_COLUMNS).matches;

/**
 * Desktop: the total starts level with the first product and, at the end of the page, stands level with the order terms.
 * Where the terms end up on the screen depends on its height, so the sticky offset is measured instead of fixed.
 */
function useSummaryAlignment(sideBySide) {
  const summaryRef = useRef(null);
  const termsRef = useRef(null);
  useEffect(() => {
    const summary = summaryRef.current;
    const update = () => {
      const style = getComputedStyle(summary);
      if (style.position !== "sticky") return;
      const columns = summary.parentElement.getBoundingClientRect();
      const start = columns.top + window.scrollY + parseFloat(style.marginTop);
      const terms = termsRef.current.getBoundingClientRect().top + window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const end = Math.max(HEADER_CLEARANCE, terms - scrollable);
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      // Tall screens: the terms stop lower than the first product, so the total moves down gradually.
      const top = end > start ? start + (end - start) * progress : end;
      // Negative for a long order: the total may then reach into the empty space above the footer (72px).
      const stop = Math.max(-56, columns.bottom + window.scrollY - terms - summary.offsetHeight);
      summary.style.setProperty("--summary-top", `${top}px`);
      summary.style.setProperty("--summary-stop", `${stop}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    observer.observe(summary);
    observer.observe(summary.parentElement);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [sideBySide]);
  return { summaryRef, termsRef };
}

function SuccessDialog({ copy, note, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  const close = () => dialogRef.current.close();
  return (
    <dialog
      className="checkout-dialog"
      aria-labelledby="checkout-success-title"
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        // The dialog's own box is fully covered by its content, so a click on the element itself is on the backdrop.
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="checkout-dialog-body">
        <span className="checkout-dialog-mark">
          <DesignSvg name="icons/success-check" />
        </span>
        <h2 id="checkout-success-title">
          {copy.title[0]}
          <br />
          {copy.title[1]}
        </h2>
        <p>{copy.text}</p>
        {note ? <p>{note}</p> : null}
        <button type="button" className="ds-button checkout-dialog-ok" onClick={close} autoFocus>
          {copy.ok}
        </button>
        <button type="button" className="checkout-dialog-close" aria-label={copy.close} onClick={close}>
          <DesignSvg name="icons/close" overrides={{ "#4C5944": "var(--text-secondary)" }} />
        </button>
      </div>
    </dialog>
  );
}

/**
 * Catalog snapshots preserve the price the buyer saw. Revalidate before checkout.
 */
export function CartPage({ items, content, search, onNavigate }) {
  const language = content.meta.lang;
  const copy = checkoutContent[language] || checkoutContent.uk;
  const shop = shopContent[language] || shopContent.uk;
  const liveItems = content.order.items;

  // Quantities keyed by line: "<id>" or "<id>:<cableLength>" for items sold in several lengths.
  const [quantities, setQuantities] = useCart();
  const sideBySide = useSyncExternalStore(watchColumns, hasTwoColumns, () => true);
  const { summaryRef, termsRef } = useSummaryAlignment(sideBySide);
  const [restored] = useState(() => readAttempt(tabStorage()));
  const saved = restored?.payload;
  const [contact, setContact] = useState({ ...(saved?.surname ? {name:saved.name,surname:saved.surname}:splitName(saved?.name)), phone: saved?.phone || "" });
  const [comment, setComment] = useState(saved?.comment || "");
  const [consent, setConsent] = useState(saved?.whatsappConsent ?? true);
  const [vat, setVat] = useState({
    requested: Boolean(saved?.vatInvoiceRequest),
    recipient: saved?.vatInvoiceRequest?.recipient || "",
    contact: saved?.vatInvoiceRequest?.contact || "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | error | placed (pop-up open)
  const [snapshots, setSnapshots] = useState(readPrices); // the price each line had when the visitor saw it
  const [changes, setChanges] = useState([]);
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [updated, setUpdated] = useState(""); // "" | price | cart
  const [placed, setPlaced] = useState(null); // lines of the sent order, shown behind the pop-up

  const attemptRef = useRef(restored);
  const challengeRef = useRef(null);
  const sheetChallengeRef = useRef(null);
  const submittingRef = useRef(false);
  const formRef = useRef(null);
  const noticeRef = useRef(null);
  const updatedRef = useRef(null);

  // Old links: /cart?item=<id> puts that product in the order.
  useEffect(() => {
    const requested=new URLSearchParams(search).get("item");
    const item = items.find(x=>x.id===requested)||items.find(x=>x.productId===requested&&!x.soldOut);
    if (!item) return;
    if (!item.soldOut) setQuantities((current) => (items.some(x=>(x.id===requested||x.productId===requested)&&current[cartKey(x)]>0) ? current : { ...current, [cartKey(item)]: 1 }));
    window.history.replaceState(window.history.state, "", localizePath("/cart", language));
    setPlaced(null);
    setStatus("idle");
  }, [search]);

  // The checkout is several screens long: bring messages to the visitor instead of silently disabling the button.
  const reveal = (element) => {
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "center", behavior: "instant" });
  };
  useEffect(() => {
    if (changes.length || checkFailed) reveal(noticeRef.current);
  }, [changes, checkFailed]);
  useEffect(() => {
    if (updated && !changes.length) reveal(updatedRef.current);
  }, [updated, changes]);

  const describe = (key) => {
    const [id, length] = key.split(":");
    const cableLengthM = length ? Number(length) : undefined;
    const item = items.find((candidate) => cartKey(candidate) === key);
    const live = liveItems.find((candidate) => candidate.id === id);
    const variant = live?.variants.find((candidate) => candidate.cableLengthM === cableLengthM);
    const prior = snapshots[key] || saved?.items.find((line) => lineKey(line, line.cableLengthM) === key);
    const plainName = live?.name || prior?.name || id;
    const name = item?.name || (length ? `${plainName}, ${length}\u00a0${copy.meter}` : plainName);
    const soldOut = !variant || live.available === false || variant.available === false;
    return {
      key,
      id,
      cableLengthM,
      item,
      name,
      orderName: live?.name || item?.name || prior?.name || id,
      shortName: item?.shortName || name,
      image: item?.image || live?.photo || PLACEHOLDER,
      soldOut,
      status: soldOut ? copy.order.soldOut : item && !item.soldOut ? item.badge : copy.order.inStock,
      currentPrice: variant ? itemPrice(live, cableLengthM) : item ? item.price : prior?.unitPrice || 0,
      // The CRM price wins together with its own price without VAT; it may have none yet.
      currentNetPrice: variant ? (variant.netPriceMinor || 0) / 100 : item?.netPrice || 0,
      priorPrice: prior?.unitPrice,
    };
  };

  const cartLines = Object.entries(quantities)
    .filter(([, quantity]) => quantity > 0)
    .map(([key, quantity]) => {
      const line = describe(key);
      const unitPrice = line.priorPrice ?? line.currentPrice;
      // A price the visitor has just confirmed can be newer than the loaded catalog: its net price is unknown then.
      return { ...line, quantity, unitPrice, unitNetPrice: unitPrice === line.currentPrice ? line.currentNetPrice : 0 };
    });
  const lines = placed || cartLines;
  const total = linesTotal(lines, "unitPrice");
  const netTotal = lines.every((line) => line.unitNetPrice) ? linesTotal(lines, "unitNetPrice") : 0;
  const goods = lines.reduce((sum, line) => sum + line.quantity, 0);
  const goodsLabel = `${goods} ${copy.goods[new Intl.PluralRules(language).select(goods)] || copy.goods.many}`;
  const orderLines = cartLines.map(({ id, orderName, cableLengthM, quantity, unitPrice }) => ({
    id,
    name: orderName,
    ...(cableLengthM === undefined ? {} : { cableLengthM }),
    quantity,
    unitPrice,
  }));

  const preferred=lines.flatMap(l=>l.item?.accessories||[]);
  const suggested = [...new Set([...preferred,...items.map(cartKey)])]
    .map(describe)
    .filter((option) => !option.soldOut && !lines.some((line) => line.key === option.key))
    .slice(0, copy.suggested.limit);

  // Once live prices are known, remember what the visitor was shown: a later change then needs their consent.
  useEffect(() => {
    if (!liveItems.length) return;
    setSnapshots((current) => {
      const missing = orderLines.filter((line) => !current[lineKey(line, line.cableLengthM)]);
      if (!missing.length) return current;
      return { ...current, ...Object.fromEntries(missing.map((line) => [lineKey(line, line.cableLengthM), line])) };
    });
  }, [liveItems, quantities]);
  useEffect(() => {
    try {
      tabStorage()?.setItem(PRICES_KEY, JSON.stringify(snapshots));
    } catch {
      // storage is optional
    }
  }, [snapshots]);

  const setQuantity = (key, value) => {
    if (submittingRef.current) return;
    setUpdated("");
    setCheckFailed(false);
    if (value <= 0) {
      setChanges((current) => current.filter((change) => lineKey(change, change.cableLengthM) !== key));
      setSnapshots(({ [key]: _removed, ...rest }) => rest);
    }
    setQuantities((current) => ({ ...current, [key]: Math.min(value, MAX_QUANTITY) }));
  };

  const confirmChanges = async () => {
    if (checking) return;
    setChecking(true);
    setCheckFailed(false);
    const changeOf = (line) => changes.find((change) => lineKey(change, change.cableLengthM) === lineKey(line, line.cableLengthM));
    const proposed = orderLines
      .filter((line) => changeOf(line)?.type !== "unavailable")
      .map((line) => (changeOf(line)?.type === "price_changed" ? { ...line, unitPrice: changeOf(line).priceMinor / 100 } : line));
    try {
      const newer = proposed.length ? await checkCart(proposed) : [];
      if (newer.length) {
        setChanges(newer);
        return;
      }
      setSnapshots((current) => ({ ...current, ...Object.fromEntries(proposed.map((line) => [lineKey(line, line.cableLengthM), line])) }));
      const removed = changes.filter((change) => change.type === "unavailable").map((change) => [lineKey(change, change.cableLengthM), 0]);
      setQuantities((current) => ({ ...current, ...Object.fromEntries(removed) }));
      setUpdated(changes.some((change) => change.type === "price_changed") ? "price" : "cart");
      setChanges([]);
      setStatus("idle");
    } catch {
      setCheckFailed(true);
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || checking || changes.length || !orderLines.length) return;
    const nextErrors = {
      name: !contact.name.trim(),
      surname: !contact.surname.trim(),
      phone: !isValidPhone(contact.phone),
      recipient: vat.requested && !vat.recipient.trim(),
      vatContact: vat.requested && !vat.contact.trim(),
    };
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors).find((name) => nextErrors[name]);
    if (firstError) {
      formRef.current.elements[firstError]?.focus();
      return;
    }

    const showSuccess = (clientOrderId) => {
      saveQuestionnaire({ clientOrderId, phone: contact.phone.trim() });
      setPlaced(cartLines);
      setQuantities({});
      setSnapshots({});
      setStatus("placed");
    };
    if (LOCAL_DEMO) {
      showSuccess("demo");
      return;
    }

    submittingRef.current = true;
    setStatus("sending");
    setUpdated("");
    setCheckFailed(false);
    const data = {
      items: orderLines,
      total,
      name: contact.name.trim(),
      surname: contact.surname.trim(),
      phone: contact.phone.trim(),
      ...(vat.requested && { vatInvoiceRequest: { recipient: vat.recipient.trim(), contact: vat.contact.trim() } }),
      comment: comment.trim(),
      whatsappConsent: consent,
      language,
    };
    try {
      const attempt = orderAttempt(attemptRef.current, data);
      // A pending unchanged order may already be committed: replay its original ID
      // before current catalog checks. The CRM validates new attempts atomically.
      if (attempt !== attemptRef.current) {
        const fresh = await checkCart(orderLines);
        if (fresh.length) {
          setChanges(fresh);
          setStatus("idle");
          return;
        }
      }
      attemptRef.current = attempt;
      saveAttempt(tabStorage(), attempt);
      const { payload } = attempt;
      const { clientOrderId } = payload;
      await submitCheckout({
        payload,
        submitSheets: async () => {
          // Separate single-use challenge: either destination can succeed independently.
          let challengeToken;
          const started = Date.now();
          emitCheckout(reportCheckout, "sheet_verification", clientOrderId, { code: "started" });
          try {
            challengeToken = await sheetChallengeRef.current?.();
            if (!challengeToken) throw new Error("verification_unavailable");
            emitCheckout(reportCheckout, "sheet_verification", clientOrderId, { code: "ok", durationMs: Date.now() - started });
          } catch (error) {
            emitCheckout(reportCheckout, "sheet_verification", clientOrderId, { ...checkoutFailure(error), durationMs: Date.now() - started });
          }
          const {surname,...sheet}=payload;
          return submitOrder({ ...sheet, name:surname ? surname+" "+sheet.name : sheet.name, challengeToken });
        },
        submitCrm: () =>
          submitVerifiedCrm({
            url: ORDER_API_URL,
            payload,
            report: reportCheckout,
            challenge: async () => {
              if (!TURNSTILE_SITEKEY || !challengeRef.current) throw new Error("verification_unavailable");
              return challengeRef.current();
            },
          }),
        report: reportCheckout,
      });
      clearAttempt(tabStorage());
      attemptRef.current = null;
      try {
        window.gtag?.("event", "purchase", {
          transaction_id: `order-${Date.now()}`,
          currency: "UAH",
          value: total,
          items: orderLines.map((line) => ({ item_id: line.id, item_name: line.name, price: line.unitPrice, quantity: line.quantity })),
        });
      } catch {
        // Analytics cannot turn a saved order into a failed checkout.
      }
      showSuccess(clientOrderId);
    } catch (error) {
      if (error.code === "cart_changed") {
        setChanges(error.changes);
        setStatus("idle");
      } else {
        setStatus("error");
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const toCatalog = (
    <InternalLink className="ds-button" href="/shop" onNavigate={onNavigate}>
      {copy.order.toCatalog}
    </InternalLink>
  );

  const breadcrumbs = (
    <nav className="shop-breadcrumbs" aria-label={shop.breadcrumbs.label}>
      <InternalLink href="/" onNavigate={onNavigate}>
        {shop.breadcrumbs.home}
      </InternalLink>
      <span aria-hidden="true">{"  /  "}</span>
      <span aria-current="page">{copy.breadcrumb}</span>
    </nav>
  );

  // One column: after the order terms, to check the order right before sending it. Laptops: beside the page.
  const summary = (
    <aside className="checkout-panel checkout-summary" ref={summaryRef}>
      <div className="checkout-summary-heading">
        <h2>{copy.summary.title}</h2>
        <p>{goodsLabel}</p>
      </div>
      {lines.length ? (
        <ul>
          {lines.map((line) => (
            <li key={line.key}>
              <span>
                {line.shortName} × {line.quantity}
              </span>
              <strong>
                <Price gross={line.quantity * line.unitPrice} net={line.quantity * line.unitNetPrice} />
              </strong>
              <button
                type="button"
                className="checkout-summary-remove"
                aria-label={`${copy.order.remove}: ${line.name}`}
                title={copy.order.remove}
                onClick={() => setQuantity(line.key, 0)}
              >
                <DesignSvg name="icons/trash" overrides={{ "#4C5944": "currentColor" }} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="checkout-total" role="status">
        <p>{copy.summary.total}</p>
        <p className="checkout-total-sum">
          <Price gross={total} net={netTotal} />
        </p>
      </div>
    </aside>
  );

  const changeVat = (patch) => setVat((current) => ({ ...current, ...patch }));
  const clearError = (name) => setErrors((current) => ({ ...current, [name]: false }));

  return (
    <main className="checkout">
      {breadcrumbs}
      <div className="checkout-heading">
        <h1 className="ds-h2 ds-h2-left">{copy.title}</h1>
        <p>{copy.intro}</p>
      </div>

      <div className="checkout-columns">
        <div className="checkout-goods">
          <section className="checkout-order">
            <div className="checkout-order-heading">
              <h2 className="checkout-h2">{copy.order.title}</h2>
              {goods ? <p>{goodsLabel}</p> : null}
            </div>
            {lines.length ? (
              <ul>
                {lines.map((line) => (
                  <li className="checkout-item" key={line.key}>
                    <img src={line.image} alt="" />
                    <div className="checkout-item-content">
                      <div className="checkout-item-text">
                        <h3>
                          {line.item ? (
                            <InternalLink href={productHref(line.item.id)} onNavigate={onNavigate}>
                              {line.name}
                            </InternalLink>
                          ) : (
                            line.name
                          )}
                        </h3>
                        <p className="checkout-item-status">{line.status}</p>
                      </div>
                      <div className="checkout-item-controls">
                        <QuantityControl
                          value={line.quantity}
                          name={line.name}
                          copy={copy.order}
                          onChange={(value) => setQuantity(line.key, value)}
                        />
                        <p className="checkout-item-price">
                          <Price gross={line.quantity * line.unitPrice} net={line.quantity * line.unitNetPrice} />
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="checkout-item-remove"
                      aria-label={`${copy.order.remove}: ${line.name}`}
                      onClick={() => setQuantity(line.key, 0)}
                    >
                      <DesignSvg name="icons/cross" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="checkout-panel checkout-empty">
                <p>{copy.order.empty}</p>
                {toCatalog}
              </div>
            )}
          </section>

          {suggested.length ? (
            <section className="checkout-suggested">
              <h2 className="checkout-h2">{copy.suggested.title}</h2>
              <ul>
                {suggested.map((option) => (
                  <li key={option.key}>
                    <img src={option.image} alt="" />
                    <div className="checkout-suggested-text">
                      <h3>{option.shortName}</h3>
                      <p>
                        <Price gross={option.currentPrice} net={option.currentNetPrice} />
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`${copy.suggested.add}: ${option.shortName}`}
                      onClick={() => setQuantity(option.key, 1)}
                    >
                      <DesignSvg name="icons/plus" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {sideBySide ? summary : null}

        <form className="checkout-form" onSubmit={handleSubmit} noValidate ref={formRef}>
          <section className="checkout-contact">
            <h2 className="checkout-h2">{copy.contact.title}</h2>
            <div className="checkout-required">
              <div className="checkout-fields checkout-person">
                <Field label={copy.contact.name} error={errors.name && copy.contact.nameError}>
                  <input
                    className="checkout-input"
                    type="text"
                    name="name"
                    maxLength={90}
                    autoComplete="given-name"
                    placeholder={copy.contact.namePlaceholder}
                    aria-required="true"
                    aria-invalid={errors.name || undefined}
                    value={contact.name}
                    onChange={(event) => {
                      setContact({ ...contact, name: event.target.value });
                      clearError("name");
                    }}
                  />
                </Field>
                <Field label={copy.contact.surname} error={errors.surname && copy.contact.surnameError}>
                  <input
                    className="checkout-input"
                    type="text"
                    name="surname"
                    maxLength={90}
                    autoComplete="family-name"
                    placeholder={copy.contact.surnamePlaceholder}
                    aria-required="true"
                    aria-invalid={errors.surname || undefined}
                    value={contact.surname}
                    onChange={(event) => {
                      setContact({ ...contact, surname: event.target.value });
                      clearError("surname");
                    }}
                  />
                </Field>
                <Field label={copy.contact.phone} error={errors.phone && copy.contact.phoneError}>
                  <input
                    className="checkout-input"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    maxLength={24}
                    placeholder={copy.contact.phonePlaceholder}
                    aria-required="true"
                    aria-invalid={errors.phone || undefined}
                    value={contact.phone}
                    onChange={(event) => {
                      setContact({ ...contact, phone: sanitizePhone(event.target.value) });
                      clearError("phone");
                    }}
                  />
                </Field>
              </div>
              <p>{copy.contact.note}</p>
            </div>
            <Field label={copy.contact.comment}>
              <textarea
                className="checkout-input"
                name="comment"
                maxLength={1000}
                placeholder={copy.contact.commentPlaceholder}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </Field>
          </section>

          <section className="checkout-panel checkout-terms" ref={termsRef}>
            <h2 className="checkout-h2">{copy.terms.title}</h2>
            <ul>
              {copy.terms.items.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          </section>

          {sideBySide ? null : summary}

          <div className="checkout-options">
            <label className="checkout-check">
              <input type="checkbox" name="consent" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
              <span>{copy.consent}</span>
            </label>
            <label className="checkout-check">
              <input
                type="checkbox"
                name="vatRequested"
                checked={vat.requested}
                onChange={(event) => changeVat({ requested: event.target.checked })}
              />
              <span>{copy.vat.request}</span>
            </label>
            {vat.requested ? (
              <div className="checkout-panel checkout-vat">
                {copy.vat.help.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <div className="checkout-fields">
                  <Field label={copy.vat.recipient} error={errors.recipient && copy.vat.error}>
                    <input
                      className="checkout-input"
                      name="recipient"
                      maxLength={200}
                      aria-required="true"
                      aria-invalid={errors.recipient || undefined}
                      value={vat.recipient}
                      onChange={(event) => {
                        changeVat({ recipient: event.target.value });
                        clearError("recipient");
                      }}
                    />
                  </Field>
                  <Field label={copy.vat.contact} error={errors.vatContact && copy.vat.error}>
                    <input
                      className="checkout-input"
                      name="vatContact"
                      maxLength={200}
                      aria-required="true"
                      aria-invalid={errors.vatContact || undefined}
                      value={vat.contact}
                      onChange={(event) => {
                        changeVat({ contact: event.target.value });
                        clearError("vatContact");
                      }}
                    />
                  </Field>
                </div>
              </div>
            ) : null}
          </div>

          {changes.length || checkFailed ? (
            <div className="checkout-panel checkout-notice" role="alert" tabIndex={-1} ref={noticeRef}>
              {changes.length ? <h2 className="checkout-h2">{copy.changes.title}</h2> : null}
              {changes.map((change) => {
                const key = lineKey(change, change.cableLengthM);
                const line = cartLines.find((candidate) => candidate.key === key);
                return (
                  <div key={key}>
                    <strong>{line?.name || describe(key).name}</strong>
                    {change.type === "unavailable" ? (
                      <p>{copy.changes.unavailable}</p>
                    ) : (
                      <p>
                        {copy.changes.price} <s>{formatMoney(line?.unitPrice || 0, language)}</s> → <strong>{formatMoney(change.priceMinor / 100, language)}</strong>
                      </p>
                    )}
                  </div>
                );
              })}
              {changes.length ? <p>{copy.changes.text}</p> : null}
              {checkFailed ? <p className="checkout-error">{copy.changes.failed}</p> : null}
              {changes.length ? (
                <button type="button" className="ds-button" disabled={checking} onClick={confirmChanges}>
                  {changes.some((change) => change.type === "unavailable") ? copy.changes.confirmRemoval : copy.changes.confirmPrice}
                </button>
              ) : null}
            </div>
          ) : null}
          {checking ? <p role="status">{copy.changes.checking}</p> : null}
          {updated && !changes.length ? (
            <div className="checkout-panel checkout-notice" role="status" tabIndex={-1} ref={updatedRef}>
              <strong>
                {updated === "price" ? copy.changes.updatedPrice : copy.changes.updatedCart} {copy.summary.total}: {formatMoney(total, language)}
              </strong>
              <p>{lines.length ? copy.changes.next : copy.changes.nowEmpty}</p>
            </div>
          ) : null}
          {status === "error" ? (
            <p className="checkout-error" role="alert">
              {copy.error}
            </p>
          ) : null}
          {ORDER_API_URL && TURNSTILE_SITEKEY ? (
            <div className="checkout-challenges">
              <CheckoutChallenge sitekey={TURNSTILE_SITEKEY} challengeRef={challengeRef} />
              <CheckoutChallenge sitekey={TURNSTILE_SITEKEY} challengeRef={sheetChallengeRef} />
            </div>
          ) : null}
          <button
            type="submit"
            className="ds-button checkout-submit"
            disabled={status === "sending" || checking || changes.length > 0 || !lines.length}
          >
            {status === "sending" ? copy.sending : copy.submit}
          </button>
        </form>
      </div>

      {status === "placed" ? (
        <SuccessDialog copy={copy.success} note={vat.requested ? copy.vat.sent : null} onClose={() => onNavigate(QUESTIONNAIRE_PATH)} />
      ) : null}
    </main>
  );
}
