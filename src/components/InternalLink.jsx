import { useLocalize } from "../lib/language.js";

/** Link inside the site: changes the page without a reload. */
export function InternalLink({ href, onNavigate, ...props }) {
  const localize = useLocalize();
  return (
    <a
      href={localize(href)}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(href);
      }}
      {...props}
    />
  );
}
