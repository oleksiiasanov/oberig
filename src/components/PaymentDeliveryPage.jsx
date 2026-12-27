import { PageIntro } from "./info/PageIntro.jsx";

function PaymentSection({ section }) {
  return (
    <section className="info-section">
      <h2 className="info-card-title">{section.title}</h2>
      <div className="info-section-body">
        <dl className="info-rows">
          {section.items.map(([label, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        {section.note ? (
          <p className="info-note">
            {section.noteLabel ? <strong>{section.noteLabel}: </strong> : null}
            {section.note}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function PaymentDeliveryPage({ content, onNavigate }) {
  const { paymentDelivery } = content;

  return (
    <main className="shop info-page">
      <PageIntro content={content} current={paymentDelivery.navLabel} title={paymentDelivery.title} onNavigate={onNavigate} />

      <div className="info-sections">
        {paymentDelivery.sections.map((section) => (
          <PaymentSection section={section} key={section.title} />
        ))}
      </div>
    </main>
  );
}
