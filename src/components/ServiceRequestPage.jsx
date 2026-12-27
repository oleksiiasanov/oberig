import { useState } from "react";
import { Check, Wrench } from "lucide-react";
import { InternalLink } from "./InternalLink.jsx";
import { PageIntro } from "./info/PageIntro.jsx";
import { submitServiceRequest } from "../lib/submitServiceRequest.js";

const DEFAULT_PHONE = "+380";
const OTHER_CITY = "__other__";

// Cities with the most Nova Poshta branches; anything else goes through "Other city".
const CITIES = {
  uk: [
    "Київ", "Харків", "Одеса", "Дніпро", "Львів", "Запоріжжя", "Кривий Ріг", "Миколаїв", "Вінниця",
    "Полтава", "Чернігів", "Черкаси", "Суми", "Житомир", "Хмельницький", "Рівне", "Кропивницький",
    "Івано-Франківськ", "Тернопіль", "Луцьк", "Біла Церква", "Ужгород", "Чернівці", "Кременчук",
    "Херсон", "Краматорськ", "Слов’янськ", "Павлоград", "Камʼянське", "Бровари",
  ],
  en: [
    "Kyiv", "Kharkiv", "Odesa", "Dnipro", "Lviv", "Zaporizhzhia", "Kryvyi Rih", "Mykolaiv", "Vinnytsia",
    "Poltava", "Chernihiv", "Cherkasy", "Sumy", "Zhytomyr", "Khmelnytskyi", "Rivne", "Kropyvnytskyi",
    "Ivano-Frankivsk", "Ternopil", "Lutsk", "Bila Tserkva", "Uzhhorod", "Chernivtsi", "Kremenchuk",
    "Kherson", "Kramatorsk", "Sloviansk", "Pavlohrad", "Kamianske", "Brovary",
  ],
};

// Keeps only "+" and digits so words and symbols can't be typed in.
function sanitizePhone(value) {
  return `+${value.replace(/\D/g, "").slice(0, 15)}`;
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("380")) return digits.length === 12;
  return digits.length >= 8 && digits.length <= 15;
}

const EMPTY_FORM = { name: "", surname: "", whatsapp: DEFAULT_PHONE, issue: "", city: "", otherCity: "", branch: "", website: "" };

// Same order as on the page: the first wrong field gets the focus.
function validate(form, consent) {
  return {
    name: !form.name.trim(),
    surname: !form.surname.trim(),
    whatsapp: !isValidPhone(form.whatsapp),
    city: !form.city,
    otherCity: form.city === OTHER_CITY && !form.otherCity.trim(),
    branch: !form.branch.trim(),
    issue: !form.issue.trim(),
    consent: !consent,
  };
}

export function ServiceRequestPage({ content, onNavigate }) {
  const t = content.serviceRequest;
  const cities = CITIES[content.meta.lang] || CITIES.en;
  const [form, setForm] = useState(EMPTY_FORM);
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  const update = (field) => (event) => {
    const value = field === "whatsapp" ? sanitizePhone(event.target.value) : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: false }));
  };

  // Shows a wrong number as soon as the visitor leaves the field, not only on submit.
  const checkWhatsapp = () => {
    if (form.whatsapp !== DEFAULT_PHONE) setErrors((current) => ({ ...current, whatsapp: !isValidPhone(form.whatsapp) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;
    const nextErrors = validate(form, consent);
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors).find((key) => nextErrors[key]);
    if (firstInvalid) {
      event.currentTarget.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const request = {
      name: form.name.trim(),
      surname: form.surname.trim(),
      whatsapp: form.whatsapp,
      issue: form.issue.trim(),
      city: form.city === OTHER_CITY ? form.otherCity.trim() : form.city,
      branch: form.branch.trim(),
      consent,
      website: form.website,
    };

    setStatus("sending");
    try {
      await submitServiceRequest(request);
      setStatus("sent");
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (error) {
      console.error("Service request failed:", error);
      setStatus("error");
    }
  };

  // Form controls are the ones from the checkout page (checkout.css).
  const field = (name, label, input) => (
    <label className="checkout-field">
      <span>
        {label} <span aria-hidden="true">*</span>
      </span>
      {input}
      {errors[name] ? <span className="checkout-error" role="alert">{t[`${name}Error`]}</span> : null}
    </label>
  );
  const control = (name) => ({
    className: "checkout-input",
    name,
    "aria-invalid": errors[name] || undefined,
    "aria-required": true,
    value: form[name],
    onChange: update(name),
  });

  return (
    <main className="shop info-page repair-page">
      <PageIntro
        content={content}
        parents={[["/service", t.backLabel]]}
        current={t.navLabel}
        title={t.title}
        lead={status === "sent" ? null : t.lead}
        onNavigate={onNavigate}
      />

      {status === "sent" ? (
        <div className="info-card repair-success" role="status">
          <span className="info-card-icon">
            <Check aria-hidden="true" />
          </span>
          <h2 className="info-card-title">{t.successTitle}</h2>
          <p>{t.successText}</p>
          <InternalLink className="ds-button" href="/service" onNavigate={onNavigate}>
            {t.successBack}
          </InternalLink>
        </div>
      ) : (
        <form className="repair-form" onSubmit={handleSubmit} noValidate>
          <div className="repair-groups">
            <section className="repair-group">
              <h2 className="checkout-h2">{t.contactTitle}</h2>
              <div className="checkout-fields">
                {field("name", t.nameLabel, <input type="text" maxLength={100} autoComplete="given-name" {...control("name")} />)}
                {field("surname", t.surnameLabel, <input type="text" maxLength={100} autoComplete="family-name" {...control("surname")} />)}
                {field("whatsapp", t.whatsappLabel,
                  <input type="tel" inputMode="tel" autoComplete="tel" maxLength={16} onBlur={checkWhatsapp} {...control("whatsapp")} />)}
              </div>
            </section>

            <section className="repair-group">
              <h2 className="checkout-h2">{t.deliveryTitle}</h2>
              <div className="checkout-fields">
                {field("city", t.cityLabel,
                  <select {...control("city")}>
                    <option value="" disabled>{t.cityPlaceholder}</option>
                    {cities.map((city) => <option key={city} value={city}>{city}</option>)}
                    <option value={OTHER_CITY}>{t.otherCity}</option>
                  </select>)}
                {form.city === OTHER_CITY
                  ? field("otherCity", t.otherCityLabel, <input type="text" maxLength={100} autoComplete="address-level2" {...control("otherCity")} />)
                  : null}
                {field("branch", t.branchLabel,
                  <input type="text" maxLength={20} inputMode="numeric" placeholder={t.branchPlaceholder} {...control("branch")} />)}
              </div>
            </section>

            <section className="repair-group">
              <h2 className="checkout-h2">{t.issueTitle}</h2>
              {field("issue", t.issueLabel, <textarea rows={5} maxLength={2000} placeholder={t.issuePlaceholder} {...control("issue")} />)}
              <p className="repair-required">
                <span aria-hidden="true">*</span> {t.requiredNote}
              </p>
            </section>
          </div>

          {/* Phones: the terms come before the consent. Desktop: they are in the right column. */}
          <aside className="repair-terms" aria-labelledby="repair-terms-title">
            <span className="info-card-icon">
              <Wrench aria-hidden="true" />
            </span>
            <h2 className="info-card-title" id="repair-terms-title">{t.termsTitle}</h2>
            {t.termGroups.map((group) => (
              <div className="info-card-text" key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
            <p className="info-note">{t.termsNote}</p>
          </aside>

          <div className="repair-send">
            {/* Hidden from people; bots that fill every field get dropped by the script. */}
            <label className="sr-only" aria-hidden="true">
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
            </label>

            <label className="checkout-check">
              <input
                type="checkbox"
                name="consent"
                aria-invalid={errors.consent || undefined}
                checked={consent}
                onChange={(event) => {
                  setConsent(event.target.checked);
                  setErrors((current) => ({ ...current, consent: false }));
                }}
              />
              <span>{t.consent}</span>
            </label>
            {errors.consent ? <p className="checkout-error" role="alert">{t.consentError}</p> : null}
            {status === "error" ? <p className="checkout-error" role="alert">{t.errorMessage}</p> : null}

            <button type="submit" className="ds-button" disabled={status === "sending"}>
              {status === "sending" ? t.sending : t.submit}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
