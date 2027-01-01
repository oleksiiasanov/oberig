// Interface labels only. Product data comes from the public CRM catalog.
export const shopContent = {
  "uk": {
    "vat": {
      "gross": "з ПДВ",
      "net": "без ПДВ"
    },
    "breadcrumbs": {
      "label": "Навігаційний ланцюжок",
      "home": "Головна",
      "current": "Каталог"
    },
    "title": "Каталог виробів D·Vision SDR",
    "subtitle": "Детектор та обладнання для вашого комплекту",
    "filtersLabel": "Категорії виробів",
    "all": "Усі вироби",
    "filters": [
      {
        "id": "detector",
        "label": "Детектор"
      },
      {
        "id": "external-antenna",
        "label": "Виносні антени"
      },
      {
        "id": "spare-antenna",
        "label": "Запасні антени"
      },
      {
        "id": "mount",
        "label": "Кріплення"
      }
    ],
    "cta": "Замовити",
    "help": {
      "title": "Потрібна допомога з вибором?",
      "text": "Допоможемо підібрати детектор і додаткове обладнання.",
      "cta": "Контакти"
    }
  },
  "en": {
    "vat": {
      "gross": "incl. VAT",
      "net": "excl. VAT"
    },
    "breadcrumbs": {
      "label": "Breadcrumbs",
      "home": "Home",
      "current": "Catalog"
    },
    "title": "D·Vision SDR product catalog",
    "subtitle": "The detector and equipment for your kit",
    "filtersLabel": "Product categories",
    "all": "All products",
    "filters": [
      {
        "id": "detector",
        "label": "Detector"
      },
      {
        "id": "external-antenna",
        "label": "External antennas"
      },
      {
        "id": "spare-antenna",
        "label": "Spare antennas"
      },
      {
        "id": "mount",
        "label": "Mounts"
      }
    ],
    "cta": "Order",
    "help": {
      "title": "Need help choosing?",
      "text": "We will help you choose a detector and additional equipment.",
      "cta": "Contact us"
    }
  }
};
export const PLACEHOLDER = "/design/home/tool-placeholder.webp";
export const formatMoney = (value, language = "uk") =>
  language === "uk" ? value.toLocaleString("uk-UA")+" грн" : "UAH "+value.toLocaleString("en-US");
export const cartKey = (item) => item.cartKey || item.id;
export const soldOutLast = items => [...items.filter(item=>!item.soldOut),...items.filter(item=>item.soldOut)];
export const productHref = id => '/shop/'+id;
export const getProductIdFromPath = path => path.match(/^\/shop\/([a-z0-9][a-z0-9-]*)\/?$/)?.[1] || null;
