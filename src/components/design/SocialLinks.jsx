import { SOCIAL_LINKS } from "../../data/content.js";
import { DesignSvg } from "./DesignSvg.jsx";

const ART = { Facebook: "footer-1", Instagram: "footer-2", TikTok: "footer-3", YouTube: "footer-4", WhatsApp: "whatsapp" };
const DISC = { "#2C3823": "var(--surface-subtle)" };

/** One round icon by network name. The design has no WhatsApp icon: that one is drawn to match the others. */
export function SocialIcon({ name }) {
  return <DesignSvg name={`icons/social-${ART[name]}`} overrides={DISC} />;
}

/** Round social icons of the design system: the footer. */
export function SocialLinks() {
  return (
    <div className="ds-socials">
      {SOCIAL_LINKS.map(([name, , href]) => (
        <a href={href} target="_blank" rel="noreferrer" aria-label={name} key={name}>
          <SocialIcon name={name} />
        </a>
      ))}
    </div>
  );
}
