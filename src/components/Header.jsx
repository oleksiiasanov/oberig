import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { DesignSvg } from "./design/DesignSvg.jsx";
import { Brand } from "./Brand.jsx";
import { LANGUAGES, SELECTABLE_LANGUAGE_CODES } from "../data/content.js";
import { SocialIcon } from "./SocialIcon.jsx";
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

function CatalogDropdown({ href, label, items, onNavigate, closeMenu }) {
  const [isOpen, setIsOpen] = useState(false);

  const navigateTo = (event, target) => {
    event.preventDefault();
    closeMenu();
    setIsOpen(false);
    onNavigate(target);
  };

  return (
    <div
      className={`nav-dropdown ${isOpen ? "is-open" : ""}`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <div className="nav-dropdown-row">
        <a className="nav-dropdown-trigger" href={href} onClick={(event) => navigateTo(event, href)}>
          {label}
        </a>
        <button
          type="button"
          className="nav-dropdown-toggle"
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-label={label}
          onClick={() => setIsOpen((value) => !value)}
        >
          <DesignSvg name="icons/dropdown-down" className="nav-dropdown-chevron" />
        </button>
      </div>
      <div className="nav-dropdown-panel" role="menu">
        <div className="nav-dropdown-panel-inner">
          {items.map((item) => (
            <a
              href={`${href}#${item.id}`}
              role="menuitem"
              onClick={(event) => navigateTo(event, `${href}#${item.id}`)}
              key={item.id}
            >
              {item.navLabel || item.name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Header({ content, language, theme, onThemeToggle, onLanguageChange, onNavigate }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const scrollYRef = useRef(0);

  const [cartQuantities] = useCart();
  const cartCount = Object.values(cartQuantities).reduce((sum, quantity) => sum + (Number(quantity) || 0), 0);

  const closeMenu = () => setIsMenuOpen(false);
  // Each entry links to its catalog card.
  const { items } = content.order;
  const catalogItems = items;
  const handleNavClick = (event, href) => {
    if (href.startsWith("http")) {
      closeMenu();
      return;
    }

    event.preventDefault();
    closeMenu();
    onNavigate(href);
  };

  useEffect(() => {
    if (!isMenuOpen || typeof window === "undefined") return undefined;

    const root = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || root.scrollTop || 0;

    scrollYRef.current = scrollY;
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
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      window.scrollTo(0, scrollYRef.current);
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
    <header className="site-header ds-header">
      <Brand href="/" onNavigate={onNavigate} />
      <div className={`header-actions ${isMenuOpen ? "is-open" : ""}`} id="site-menu">
        <div className="drawer-head">
          <span>{content.meta.menuLabel}</span>
          <button type="button" className="drawer-close" aria-label={content.meta.closeMenuLabel} onClick={closeMenu}>
            <X aria-hidden="true" />
          </button>
        </div>
        <nav className="nav" aria-label={content.meta.navLabel}>
          {content.nav.map(([href, label]) =>
            href === "/order" ? (
              <CatalogDropdown
                href={href}
                label={label}
                items={catalogItems}
                onNavigate={onNavigate}
                closeMenu={closeMenu}
                key={href}
              />
            ) : (
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noreferrer" : undefined}
                onClick={(event) => handleNavClick(event, href)}
                key={href}
              >
                {label}
              </a>
            ),
          )}
        </nav>
        <div className="social-links header-socials" aria-label="Social links">
          {content.socials.map(([name, label, href]) => (
            <a href={href} target="_blank" rel="noreferrer" aria-label={name} key={name}>
              <SocialIcon name={name} />
              <span className="sr-only">{label}</span>
            </a>
          ))}
        </div>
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
          <DesignSvg name="icons/theme-mode" />
        </button>
        <a
          className="cart-link"
          href="/cart"
          aria-label={cartCount ? `${content.cart.openLabel}: ${cartCount}` : content.cart.openLabel}
          onClick={(event) => handleNavClick(event, "/cart")}
        >
          <DesignSvg name="icons/shopping-bag" className="cart-link-icon" />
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
