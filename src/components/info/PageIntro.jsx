import { InternalLink } from "../InternalLink.jsx";

/**
 * Top of an information page: breadcrumbs, title, optional lead text and actions (children).
 * `parents` are the links between the home page and the current page: [[href, label], ...].
 */
export function PageIntro({ content, current, parents = [], title, lead, meta, onNavigate, children }) {
  const { breadcrumbs } = content;

  return (
    <>
      <nav className="shop-breadcrumbs" aria-label={breadcrumbs.label}>
        {[["/", breadcrumbs.home], ...parents].map(([href, label]) => (
          <span key={href}>
            <InternalLink href={href} onNavigate={onNavigate}>
              {label}
            </InternalLink>
            <span aria-hidden="true">{"  /  "}</span>
          </span>
        ))}
        <span aria-current="page">{current}</span>
      </nav>

      <div className="shop-heading info-heading">
        {meta}
        <h1 className="ds-h2 ds-h2-left">{title}</h1>
        {lead ? <p>{lead}</p> : null}
        {children}
      </div>
    </>
  );
}
