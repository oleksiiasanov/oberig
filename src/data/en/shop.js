// English texts of src/data/shop.js. Only texts: ids, prices and photos come from there.
const inStock = "In stock";

export const shopEn = {
  vat: { gross: "incl. VAT", net: "excl. VAT" },
  breadcrumbs: { label: "Breadcrumbs", home: "Home", current: "Catalog" },
  title: "D·Vision SDR product catalog",
  subtitle: "The detector and equipment for your kit",
  filtersLabel: "Product categories",
  all: "All products",
  filters: {
    detector: { label: "Detector" },
    "external-antenna": { label: "External antennas" },
    "spare-antenna": { label: "Spare antennas" },
    mount: { label: "Mounts" },
  },
  cta: "Order",
  items: {
    detector: { name: "D·Vision SDR drone detector", badge: "Pre-order" },
    "car-antenna": { name: "External car antenna, 2 m", badge: inStock },
    "car-antenna-amp-5": { name: "Amplified external car antenna, 5 m", badge: inStock },
    "car-antenna-amp-10": { name: "Amplified external car antenna, 10 m", badge: inStock },
    "bunker-antenna": { name: "External bunker antenna, 14 m", badge: inStock },
    "car-holder-02": { name: "Universal car mount", badge: inStock },
    "car-holder": { name: "Car mount", badge: "Sold out" },
    "molle-mount": { name: "Body armor mount (MOLLE)", badge: inStock },
    "antenna-high": { name: "Antenna 2800 – 12000 MHz", badge: inStock },
    "antenna-low": { name: "Antenna 500 – 3000 MHz", badge: inStock },
  },
  help: {
    title: "Need help choosing?",
    text: "We will help you choose a detector and additional equipment.",
    cta: "Contact us",
  },
};
