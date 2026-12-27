/** Green banner with a question, a short text and one action (children: a .ds-button.shop-help-button). */
export function HelpBanner({ title, text, children }) {
  return (
    <section className="shop-help">
      <img className="shop-help-pattern" src="/design/shop/help-pattern.svg" alt="" aria-hidden="true" />
      <div className="shop-help-text">
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      {children}
    </section>
  );
}
