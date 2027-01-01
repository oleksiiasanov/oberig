import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { DesignSvg } from "./design/DesignSvg.jsx";
import { useLocalize } from "../lib/language.js";
import { Brand } from "./Brand.jsx";
import { LANGUAGES, SELECTABLE_LANGUAGE_CODES } from "../data/content.js";
import { SocialIcon } from "./design/SocialLinks.jsx";
import { useCart } from "../lib/cartStore.js";

function LanguageSwitcher({ language, onLanguageChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const currentLanguage = LANGUAGES[language] || LANGUAGES.en;

  return (
    <div className={`language-switcher ${isOpen ? "is-open" : ""}`} aria-label="Language">
      <button
        type="button"
        className="language-current"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((value) => !value)}
      >
        <span>{currentLanguage.label}</span>
        <DesignSvg name="icons/dropdown-down" className="language-chevron" />
      </button>
      <div className="language-menu" role="menu">
        {SELECTABLE_LANGUAGE_CODES.map((code) => {
          const config = LANGUAGES[code];

          return (
            <button
              type="button"
              className={`language-option ${language === code ? "is-active" : ""}`}
              aria-pressed={language === code}
              role="menuitemradio"
              onClick={() => {
                onLanguageChange(code);
                setIsOpen(false);
              }}
              key={code}
            >
              <span>{config.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** "Contacts" opens on hover, click or keyboard; in the phone menu it unfolds in place. */
function ContactsMenu({ label, whatsappUrl, socials, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const hoveredRef = useRef(false);
  const triggerRef = useRef(null);

  const hover = (event, value) => {
    // Touch also fires these events, right before the click that should toggle the list.
    if (event.pointerType !== "mouse") return;
    hoveredRef.current = value;
    setIsOpen(value);
  };

  return (
    <div
      className={`contacts-menu ${isOpen ? "is-open" : ""}`}
      onPointerEnter={(event) => hover(event, true)}
      onPointerLeave={(event) => hover(event, false)}
      onBlur={(event) => {
        if (!hoveredRef.current && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current.focus();
      }}
    >
      <button
        type="button"
        className="contacts-menu-trigger"
        aria-expanded={isOpen}
        aria-controls="contacts-menu"
        ref={triggerRef}
        // Hover has already opened the list: a mouse click must not close it again.
        onClick={() => setIsOpen((value) => hoveredRef.current || !value)}
      >
        {label}
        <DesignSvg name="icons/dropdown-down" className="contacts-menu-chevron" />
      </button>
      <div className="contacts-menu-panel" id="contacts-menu">
        <ul>
          {[["WhatsApp", "", whatsappUrl], ...socials].map(([name, , href]) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  setIsOpen(false);
                  onSelect();
                }}
              >
                <SocialIcon name={name} />
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Header({ content, language, theme, onThemeToggle, onLanguageChange, onNavigate }) {
  const localize = useLocalize();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const scrollYRef = useRef(0);
  const headerRef = useRef(null);

  const [cartQuantities] = useCart();
  const cartCount = Object.values(cartQuantities).reduce((sum, quantity) => sum + (Number(quantity) || 0), 0);

  const closeMenu = () => setIsMenuOpen(false);
  const handleNavClick = (event, href) => {
    event.preventDefault();
    // The closing menu puts the page back where it was: a newly opened page starts at the top instead.
    scrollYRef.current = 0;
    closeMenu();
    onNavigate(href);
  };

  useEffect(() => {
    if (!isMenuOpen || typeof window === "undefined") return undefined;

    const root = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || root.scrollTop || 0;

    scrollYRef.current = scrollY;
    // The open menu fixes the header to the screen (site.css); the padding keeps its place in the page.
    body.style.paddingTop = `${headerRef.current.offsetHeight}px`;
    root.classList.add("menu-open");
    body.classList.add("menu-open");
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    return () => {
      root.classList.remove("menu-open");
      body.classList.remove("menu-open");
      body.style.paddingTop = "";
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      window.scrollTo({ top: scrollYRef.current, behavior: "instant" });
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header className="site-header ds-header" ref={headerRef}>
      <Brand href="/" onNavigate={onNavigate} />
      <div className={`header-actions ${isMenuOpen ? "is-open" : ""}`} id="site-menu">
        <div className="drawer-head">
          <span>{content.meta.menuLabel}</span>
          <button type="button" className="drawer-close" aria-label={content.meta.closeMenuLabel} onClick={closeMenu}>
            <DesignSvg name="icons/close" overrides={{ "#4C5944": "var(--text-primary)" }} />
          </button>
        </div>
        <nav className="nav" aria-label={content.meta.navLabel}>
          {content.nav.map(([href, label]) =>
            href === content.whatsappUrl ? (
              <ContactsMenu label={label} whatsappUrl={href} socials={content.socials} onSelect={closeMenu} key={href} />
            ) : (
              <a
                href={localize(href)}
                onClick={(event) => handleNavClick(event, href)}
                key={href}
              >
                {label}
              </a>
            ),
          )}
        </nav>
      </div>
      <div className="header-controls">
        <LanguageSwitcher language={language} onLanguageChange={onLanguageChange} />
        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === "dark" ? content.meta.themeToLight : content.meta.themeToDark}
          aria-pressed={theme === "light"}
          onClick={onThemeToggle}
        >
          {/* The icon shows the theme the button switches to: sun in the dark theme, moon in the light one. */}
          {theme === "dark" ? (
            <DesignSvg name="icons/theme-mode" />
          ) : (
            <DesignSvg name="icons/theme-moon" overrides={{ "#172211": "var(--text-primary)" }} />
          )}
        </button>
        <a
          className={`cart-link ${cartCount ? "is-full" : ""}`}
          href={localize("/cart")}
          aria-label={cartCount ? `${content.cart.openLabel}: ${cartCount}` : content.cart.openLabel}
          onClick={(event) => handleNavClick(event, "/cart")}
        >
          <DesignSvg name={cartCount ? "icons/shopping-bag-full" : "icons/shopping-bag"} className="cart-link-icon" />
          {cartCount ? <span className="cart-link-count" aria-hidden="true">{cartCount > 99 ? "99+" : cartCount}</span> : null}
        </a>
        <button
          type="button"
          className="menu-toggle"
          aria-label={content.meta.menuLabel}
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          onClick={() => setIsMenuOpen((value) => !value)}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          <span>{content.meta.menuLabel}</span>
        </button>
      </div>
      <button
        type="button"
        className={`menu-backdrop ${isMenuOpen ? "is-open" : ""}`}
        aria-label={content.meta.closeMenuLabel}
        onClick={closeMenu}
      />
    </header>
  );
}
