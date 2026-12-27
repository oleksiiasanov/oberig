// Catalog page (/shop) copy. The page texts come from the Figma frames "Catalog (Green dark)" / "Catalog (Green light)".
// The product list, names, prices, availability and antenna filters follow the owner's notes and the current
// site's /order page (read on 2026-12-26).
// `price` is what the buyer pays from 1 January 2027, with VAT; `netPrice` is the price without VAT. Both in UAH, from
// the same page: its 2027 price and its current price. The car holders have no 2027 price there: 500 plus 20% VAT.
// The detector is the exception: the owner set 22 500 without VAT (27 000 less 20% VAT), not the current 24 000.
// English texts are in src/data/en/shop.js.
// `id` is the product id in the CRM catalog; cards for one product in several cable lengths share a `productId`.
// `cartKey` is the cart line ("<id>:<cable length>") when it differs from `id`; `thumb` is the small accessory photo.
// Prices and badges are typed in here for now: connect them to the CRM before this page is published.

import { mergeCopy } from "../lib/mergeCopy.js";
import { shopEn } from "./en/shop.js";

// Figma's "Change This" placeholder, for products the design has no photo of yet.
export const PLACEHOLDER = "/design/home/tool-placeholder.webp";

const uk = {
  vat: { gross: "з ПДВ", net: "без ПДВ" },
  breadcrumbs: { label: "Навігаційний ланцюжок", home: "Головна", current: "Каталог" },
  title: "Каталог виробів D·Vision SDR",
  subtitle: "Детектор та обладнання для вашого комплекту",
  filtersLabel: "Категорії виробів",
  all: "Усі вироби",
  filters: [
    { id: "detector", label: "Детектор" },
    { id: "external-antenna", label: "Виносні антени" },
    { id: "spare-antenna", label: "Запасні антени" },
    { id: "mount", label: "Кріплення" },
  ],
  cta: "Замовити",
  items: [
    {
      id: "detector",
      category: "detector",
      name: "Детектор дронів D·Vision SDR",
      price: 27000,
      netPrice: 22500,
      badge: "Передзамовлення",
      preorder: true,
      image: "/design/product/detector-black.webp",
      thumb: "/design/product/option-detector-black.webp",
    },
    {
      id: "car-antenna",
      category: "external-antenna",
      name: "Виносна антена для авто, 2 м",
      price: 8400,
      netPrice: 7000,
      badge: "В наявності",
      image: "/design/product/car-antenna-set.webp",
      thumb: "/design/product/option-car-antenna-set.webp",
    },
    {
      id: "car-antenna-amp-5",
      productId: "car-antenna-amp",
      cartKey: "car-antenna-amp:5",
      category: "external-antenna",
      name: "Виносна антена для авто з підсиленням, 5 м",
      price: 15840,
      netPrice: 13200,
      badge: "В наявності",
      image: "/design/product/car-antenna-set.webp",
      thumb: "/design/product/option-car-antenna-set.webp",
    },
    {
      id: "car-antenna-amp-10",
      productId: "car-antenna-amp",
      cartKey: "car-antenna-amp:10",
      category: "external-antenna",
      name: "Виносна антена для авто з підсиленням, 10 м",
      price: 17040,
      netPrice: 14200,
      badge: "В наявності",
      image: "/design/product/car-antenna-set.webp",
      thumb: "/design/product/option-car-antenna-set.webp",
    },
    {
      id: "bunker-antenna",
      cartKey: "bunker-antenna:14",
      category: "external-antenna",
      name: "Виносна антена для бліндажа, 14 м",
      price: 18720,
      netPrice: 15600,
      badge: "В наявності",
      image: "/design/product/bunker-antenna-set.webp",
      thumb: "/design/product/option-bunker-antenna-set.webp",
    },
    {
      id: "car-holder-02",
      category: "mount",
      name: "Універсальний тримач для авто",
      price: 600,
      netPrice: 500,
      badge: "В наявності",
      image: "/design/product/car-holder-02-detector.webp",
      thumb: "/design/product/option-car-holder-02-detector.webp",
    },
    {
      id: "car-holder",
      category: "mount",
      name: "Автомобільний тримач",
      price: 600,
      netPrice: 500,
      badge: "Розпродано",
      soldOut: true,
      image: "/design/product/car-holder-detector.webp",
      thumb: "/design/product/option-car-holder-detector.webp",
    },
    {
      id: "molle-mount",
      category: "mount",
      name: "Кріплення на бронежилет (MOLLE)",
      price: 600,
      netPrice: 500,
      badge: "В наявності",
      image: "/design/product/molle-mount-black.webp",
      thumb: "/design/product/option-molle-mount-black.webp",
    },
    {
      id: "antenna-high",
      category: "spare-antenna",
      name: "Антена 2800 – 12000 МГц",
      price: 240,
      netPrice: 200,
      badge: "В наявності",
      image: "/design/product/spare-antenna-high.webp",
      thumb: "/design/product/option-spare-antenna-high.webp",
    },
    {
      id: "antenna-low",
      category: "spare-antenna",
      name: "Антена 500 – 3000 МГц",
      price: 300,
      netPrice: 250,
      badge: "В наявності",
      image: "/design/product/spare-antenna-low.webp",
      thumb: "/design/product/option-spare-antenna-low.webp",
    },
  ],
  help: {
    title: "Потрібна допомога з вибором?",
    text: "Допоможемо підібрати детектор і додаткове обладнання.",
    cta: "Контакти",
  },
};

export const shopContent = { uk, en: mergeCopy(uk, shopEn) };

export const formatMoney = (value, language = "uk") =>
  language === "uk" ? `${value.toLocaleString("uk-UA")} грн` : `UAH ${value.toLocaleString("en-US")}`;

export const cartKey = (item) => item.cartKey || item.id;

/** Catalog order: sold-out products always come last; everything else keeps its place in the list. */
export const soldOutLast = (items) => [...items.filter((item) => !item.soldOut), ...items.filter((item) => item.soldOut)];

/** Finds a catalog item by its own id or by the CRM product id (the first cable length then). */
export const findProduct = (id, language = "uk") => {
  const { items } = shopContent[language] || shopContent.uk;
  return items.find((item) => item.id === id) || items.find((item) => item.productId === id);
};

export const productHref = (id) => `/shop/${id}`;

export function getProductIdFromPath(pathname) {
  const match = pathname.match(/^\/shop\/([a-z0-9-]+)\/?$/);
  return (match && findProduct(match[1])?.id) || null;
}
