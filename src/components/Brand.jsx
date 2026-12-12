import { DesignSvg } from "./design/DesignSvg.jsx";

// Logo from the Figma header: "D·VISION" wordmark plus the green "SDR" badge.
// In the light theme the badge lettering uses the page text colour, as in the light Figma frame.
export function Brand({ href = "/", onNavigate }) {
  return (
    <a
      className="ds-logo"
      href={href}
      aria-label="D·Vision SDR"
      onClick={(event) => {
        if (!onNavigate) return;
        event.preventDefault();
        onNavigate(href);
      }}
    >
      <DesignSvg name="icons/logo-wordmark" className="ds-logo-wordmark" />
      <DesignSvg name="icons/logo-sdr" className="ds-logo-badge" overrides={{ "#10150F": "var(--logo-badge-ink)" }} />
    </a>
  );
}
