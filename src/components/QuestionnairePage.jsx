import { useEffect, useRef, useState } from "react";
import { InternalLink } from "./InternalLink.jsx";
import { checkoutContent } from "../data/checkout.js";
import { shopContent } from "../data/shop.js";
import { LOCAL_DEMO, readQuestionnaire, saveQuestionnaire } from "../lib/questionnaire.js";
import { submitSurvey } from "../lib/submitOrder.js";
import { localizePath } from "../lib/locale.js";

/**
 * "Where did you hear about us", opened after an order. The answer lands in that order's row in the CRM sheet,
 * so without an order in this tab there is nothing to attach it to and the visitor goes to the home page.
 */
export function QuestionnairePage({ language, onNavigate }) {
  const copy = (checkoutContent[language] || checkoutContent.uk).survey;
  const shop = shopContent[language] || shopContent.uk;
  const [order] = useState(() => readQuestionnaire() || (LOCAL_DEMO ? { clientOrderId: "demo", phone: "" } : null));
  const [choice, setChoice] = useState("");
  const [other, setOther] = useState("");
  const [status, setStatus] = useState(order?.answered ? "done" : "idle"); // idle | sending | error | done
  const headingRef = useRef(null);
  const isOther = choice === copy.other;
  const source = isOther ? (other.trim() ? `${copy.other}: ${other.trim()}` : "") : choice;

  useEffect(() => {
    if (order) return;
    window.history.replaceState({}, "", localizePath("/", language));
    onNavigate("/");
  }, [order]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [status === "done"]);

  if (!order) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!source || status === "sending") return;
    setStatus("sending");
    try {
      if (!LOCAL_DEMO) {
        await submitSurvey({ clientOrderId: order.clientOrderId, phone: order.phone, source });
        saveQuestionnaire({ ...order, answered: true });
      }
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  const option = (value, label = value) => (
    <label className="checkout-check" key={value}>
      <input type="radio" name="source" value={value} checked={choice === value} onChange={() => setChoice(value)} />
      <span>{label}</span>
    </label>
  );

  return (
    <main className="checkout">
      <nav className="shop-breadcrumbs" aria-label={shop.breadcrumbs.label}>
        <InternalLink href="/" onNavigate={onNavigate}>
          {shop.breadcrumbs.home}
        </InternalLink>
        <span aria-hidden="true">{"  /  "}</span>
        <span aria-current="page">{copy.breadcrumb}</span>
      </nav>
      {status === "done" ? (
        <div className="checkout-panel checkout-survey">
          <h1 className="checkout-h2" tabIndex={-1} ref={headingRef}>
            {copy.thanks}
          </h1>
        </div>
      ) : (
        <form className="checkout-panel checkout-survey" onSubmit={handleSubmit}>
          <h1 className="checkout-h2" tabIndex={-1} ref={headingRef}>
            {copy.title}
          </h1>
          <fieldset>
            <legend>{copy.question}</legend>
            {option(copy.recommendation)}
            {copy.social.map((name) => option(`${copy.socialTitle}: ${name}`, name))}
            {option(copy.google)}
            {option(copy.other)}
            {isOther ? (
              <input
                className="checkout-input"
                type="text"
                maxLength={200}
                value={other}
                placeholder={copy.otherPlaceholder}
                aria-label={copy.otherPlaceholder}
                onChange={(event) => setOther(event.target.value)}
                autoFocus
              />
            ) : null}
          </fieldset>
          {status === "error" ? (
            <p className="checkout-error" role="alert">
              {copy.error}
            </p>
          ) : null}
          <button type="submit" className="ds-button" disabled={!source || status === "sending"}>
            {status === "sending" ? copy.sending : copy.submit}
          </button>
        </form>
      )}
    </main>
  );
}
