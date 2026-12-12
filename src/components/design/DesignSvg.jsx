// Inline SVGs exported from Figma, with their fixed dark-theme colours swapped for theme tokens,
// so one file serves both the dark and the light theme.
const sources = import.meta.glob("../../assets/design/**/*.svg", { query: "?raw", import: "default", eager: true });

const COLOR_TOKENS = {
  "#A4CC5B": "var(--accent-primary)",
  "#CCE68B": "var(--accent-text)",
  "#F0F3E9": "var(--text-primary)",
  "#182015": "var(--surface-section)",
  "#F1F6E7": "var(--surface-badge)",
  "#B3DB6A": "var(--surface-banner)",
  "#182010": "var(--text-on-accent)",
  "#2C3823": "var(--surface-accent-subtle)",
  "#47533D": "var(--border-subtle)",
  "#10150F": "var(--bg-page)",
  "#F4F4F4": "var(--controls-icon)",
  "#423A32": "var(--controls-surface-active)",
};

const cache = new Map();

function themed(name, overrides) {
  const key = `${name}|${JSON.stringify(overrides || {})}`;
  if (cache.has(key)) return cache.get(key);
  const raw = sources[`../../assets/design/${name}.svg`];
  if (!raw) throw new Error(`Unknown design SVG: ${name}`);
  const map = { ...COLOR_TOKENS, ...overrides };
  const markup = raw
    .replace(/#[0-9a-fA-F]{6}\b/g, (hex) => map[hex.toUpperCase()] || hex)
    // Figma exports a fixed inline style and size; the wrapper sets the size instead.
    .replace(/\sstyle="display: block;"/, "")
    .replace(/<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, '<svg$1 width="100%" height="100%"');
  cache.set(key, markup);
  return markup;
}

/** Renders a Figma SVG from src/assets/design, e.g. name="icons/shield". Decorative unless a label is given. */
export function DesignSvg({ name, className = "", label, overrides }) {
  return (
    <span
      className={`design-svg ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: themed(name, overrides) }}
    />
  );
}
