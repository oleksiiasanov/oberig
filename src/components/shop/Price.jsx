import { useContext } from "react";
import { LanguageContext } from "../../lib/language.js";
import { formatMoney, shopContent } from "../../data/shop.js";

/**
 * Price on two lines: with VAT (what the buyer pays), then without VAT.
 * `net` can be missing while the CRM holds only one price; then only that price is shown, with no VAT label.
 */
export function Price({ gross, net, className = "" }) {
  const language = useContext(LanguageContext);
  const { vat } = shopContent[language] || shopContent.uk;
  return (
    <span className={`ds-price ${className}`}>
      <span className="ds-price-gross">
        {formatMoney(gross, language)}
        {net ? <small> {vat.gross}</small> : null}
      </span>
      {net ? (
        <span className="ds-price-net">
          {formatMoney(net, language)} {vat.net}
        </span>
      ) : null}
    </span>
  );
}
