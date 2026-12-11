import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Wrench } from "lucide-react";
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

function validate(form, consent) {
  return {
    name: !form.name.trim(),
    surname: !form.surname.trim(),
    whatsapp: !isValidPhone(form.whatsapp),
    issue: !form.issue.trim(),
    city: !form.city,
    otherCity: form.city === OTHER_CITY && !form.otherCity.trim(),
    branch: !form.branch.trim(),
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

  const goBack = (event) => {
    event.preventDefault();
    onNavigate("/service");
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Service request failed:", error);
      setStatus("error");
    }
  };

  const field = (name, label, input) => (
    <label>
      <span>{label}<span className="service-request-asterisk" aria-hidden="true">*</span></span>
      {input}
      {errors[name] ? <span className="cart-error" role="alert">{t[`${name}Error`]}</span> : null}
    </label>
  );

  return (
    <main className="service-request-page">
      <section className="section service-hero service-request-hero">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, type: "spring", stiffness: 90, damping: 18 }}>
          <a className="service-request-back" href="/service" onClick={goBack}>
            <ArrowLeft aria-hidden="true" />
            <span>{t.backLabel}</span>
          </a>
          <h1>{t.title}</h1>
          {status !== "sent" ? <p className="service-lead">{t.lead}</p> : null}
        </motion.div>
      </section>


      <section className="section service-request-section">
        {status === "sent" ? (
          <div className="cart-success" role="status">
            <CheckCircle2 aria-hidden="true" />
            <p><strong>{t.successTitle}</strong><br />{t.successText}</p>
            <a className="btn btn-secondary" href="/service" onClick={goBack}>{t.successBack}</a>
          </div>
        ) : (
          <form className="cart-submit service-request-form" onSubmit={handleSubmit} noValidate>
            {/* Wide screens: contacts, return address and issue in three columns. Tablet: two, issue below. Phone: one. */}
            <div className="service-request-columns">
              <div className="service-request-group">
                <h2 className="cart-subtitle">{t.contactTitle}</h2>
                <div className="cart-fields service-request-stack">
                  {field("name", t.nameLabel,
                    <input type="text" name="name" maxLength={100} autoComplete="given-name" aria-invalid={errors.name || undefined} value={form.name} onChange={update("name")} />)}
                  {field("surname", t.surnameLabel,
                    <input type="text" name="surname" maxLength={100} autoComplete="family-name" aria-invalid={errors.surname || undefined} value={form.surname} onChange={update("surname")} />)}
                  {field("whatsapp", t.whatsappLabel,
                    <input type="tel" name="whatsapp" inputMode="tel" autoComplete="tel" maxLength={16} aria-invalid={errors.whatsapp || undefined} value={form.whatsapp} onChange={update("whatsapp")} onBlur={checkWhatsapp} />)}
                </div>
              </div>

              <div className="service-request-group">
                <h2 className="cart-subtitle">{t.deliveryTitle}</h2>
                <div className="cart-fields service-request-stack">
                  {field("city", t.cityLabel,
                    <select name="city" aria-invalid={errors.city || undefined} value={form.city} onChange={update("city")}>
                      <option value="" disabled>{t.cityPlaceholder}</option>
                      {cities.map((city) => <option key={city} value={city}>{city}</option>)}
                      <option value={OTHER_CITY}>{t.otherCity}</option>
                    </select>)}
                  {form.city === OTHER_CITY ? field("otherCity", t.otherCityLabel,
                    <input type="text" name="otherCity" maxLength={100} autoComplete="address-level2" aria-invalid={errors.otherCity || undefined} value={form.otherCity} onChange={update("otherCity")} />) : null}
                  {field("branch", t.branchLabel,
                    <input type="text" name="branch" maxLength={20} inputMode="numeric" placeholder={t.branchPlaceholder} aria-invalid={errors.branch || undefined} value={form.branch} onChange={update("branch")} />)}
                </div>
              </div>

              <div className="service-request-group service-request-issue">
                <h2 className="cart-subtitle">{t.issueTitle}</h2>
                <div className="cart-fields service-request-stack">
                  {field("issue", t.issueLabel,
                    <textarea name="issue" rows={5} maxLength={2000} placeholder={t.issuePlaceholder} aria-invalid={errors.issue || undefined} value={form.issue} onChange={update("issue")} />)}
                </div>
              </div>
            </div>
            <p className="service-request-required-note">
              <span className="service-request-asterisk" aria-hidden="true">*</span> {t.requiredNote}
            </p>

            <article className="service-section service-request-terms">
              <div className="service-section-head">
                <Wrench aria-hidden="true" />
                <h2>{t.termsTitle}</h2>
              </div>
              {t.termGroups.map((group) => (
                <div className="service-request-terms-group" key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
              <p className="service-note">{t.termsNote}</p>
            </article>

            {/* Hidden from people; bots that fill every field get dropped by the script. */}
            <label className="sr-only" aria-hidden="true">
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
            </label>

            <label className="cart-consent">
              <input type="checkbox" name="consent" checked={consent} onChange={(event) => { setConsent(event.target.checked); setErrors((e) => ({ ...e, consent: false })); }} />
              <span>{t.consent}</span>
            </label>
            {errors.consent ? <p className="cart-error" role="alert">{t.consentError}</p> : null}
            {status === "error" ? <p className="cart-error" role="alert">{t.errorMessage}</p> : null}

            <button type="submit" className="btn btn-primary cart-submit-btn" disabled={status === "sending"}>
              <span>{status === "sending" ? t.sending : t.submit}</span>
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
