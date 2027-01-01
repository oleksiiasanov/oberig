import { Check, Headset, X } from "lucide-react";
import { InternalLink } from "./InternalLink.jsx";
import { HelpBanner } from "./info/HelpBanner.jsx";
import { PageIntro } from "./info/PageIntro.jsx";

const SECTION_ICONS = { check: Check, x: X, support: Headset };

function ServiceCard({ section }) {
  const Icon = SECTION_ICONS[section.icon] || Check;

  return (
    <article className="info-card">
      <span className={`info-card-icon ${section.icon === "x" ? "is-muted" : ""}`}>
        <Icon aria-hidden="true" />
      </span>
      <h2 className="info-card-title">{section.title}</h2>
      <div className="info-card-text">
        <p>{section.text}</p>
        {section.listIntro ? <p>{section.listIntro}</p> : null}
        {section.items?.length ? (
          <ul>
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
      {section.note ? <p className="info-note">{section.note}</p> : null}
    </article>
  );
}

export function ServicePage({ content, onNavigate }) {
  const { service, serviceRequest } = content;

  return (
    <main className="shop info-page">
      <PageIntro content={content} current={service.navLabel} title={service.title} lead={service.lead} onNavigate={onNavigate}>
        <InternalLink className="ds-button" href="/service-request" onNavigate={onNavigate}>
          {service.repairAction}
        </InternalLink>
      </PageIntro>

      <div className="shop-body">
        <div className="info-cards">
          {service.sections.map((section) => (
            <ServiceCard section={section} key={section.title} />
          ))}
        </div>

        <HelpBanner title={serviceRequest.title} text={serviceRequest.lead}>
          <InternalLink className="ds-button shop-help-button" href="/service-request" onNavigate={onNavigate}>
            {service.repairAction}
          </InternalLink>
        </HelpBanner>
      </div>
    </main>
  );
}
