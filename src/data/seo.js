// Title and description of every page for search results, browser tabs and shared links.
// Titles get " | D·Vision SDR" added when they do not name the brand themselves.
// Aim for up to 60 characters in a title and 160 in a description. News posts use their own title and summary.
// Manual sections are keyed by the last part of their address; a new section without a text here uses its first paragraph.

export const seo = {
  uk: {
    landing: {
      title: "D·Vision SDR. Детектор БПЛА на основі SDR-платформи",
      description: "Портативний детектор дронів 500–8700 МГц: аналогові FPV, DJI, Walksnail. Цикл сканування ~9 секунд, дальність виявлення до 5 км, до 6 годин від батареї.",
    },
    shop: {
      title: "Каталог: детектор дронів, антени та кріплення",
      description: "Детектор дронів D·Vision SDR, виносні антени для авто та бліндажа, запасні антени, тримачі для авто і кріплення MOLLE. Ціни з ПДВ і без ПДВ.",
    },
    cart: { title: "Оформлення замовлення", description: "Перевірте ваш комплект D·Vision SDR і залиште контактні дані для зв'язку з менеджером." },
    questionnaire: { title: "Опитування", description: "Коротке опитування для покупців D·Vision SDR." },
    order: { title: "Замовлення", description: "Детектор дронів D·Vision SDR та комплектуючі." },
    service: {
      title: "Гарантія та сервіс детектора дронів",
      description: "12 місяців гарантії на детектори D·Vision SDR, діагностика, ремонт і технічна підтримка. Дізнайтеся, як передати пристрій у сервіс.",
    },
    "service-request": {
      title: "Заявка на ремонт детектора",
      description: "Заповніть форму, щоб передати детектор D·Vision SDR на діагностику та ремонт. Ми зв'яжемося з вами у WhatsApp.",
    },
    "payment-and-delivery": {
      title: "Оплата і доставка",
      description: "Як оплатити та отримати детектор дронів D·Vision SDR і комплектуючі: способи оплати, передоплата, терміни та умови доставки.",
    },
    news: {
      title: "Новини та оновлення",
      description: "Новини та оновлення D·Vision SDR: нові версії програм, аксесуари, оновлення інструкції та сервісу.",
    },
    manual: {
      title: "Інструкція користувача",
      description: "Інструкція до детектора дронів D·Vision SDR: підготовка до роботи, керування, меню, налаштування, інструменти, віддалений доступ і оновлення.",
    },
    manualSections: {
      "technical-specifications": "Технічні характеристики детектора дронів D·Vision SDR: діапазон частот, типи сигналів, розміри, вага, живлення та роз'єми.",
      "package-contents": "Що входить у комплект детектора дронів D·Vision SDR і що потрібно придбати окремо.",
      "getting-started": "Як підготувати детектор D·Vision SDR до роботи: встановлення антен, карта microSD, заряджання та перше ввімкнення.",
      "device-controls": "Кнопки та елементи керування детектора дронів D·Vision SDR: що робить кожна з них.",
      menu: "Головне меню детектора D·Vision SDR: режими роботи та розділи пристрою.",
      "additional-tools": "Додаткові інструменти D·Vision SDR: Водоспад, Тест РЕБ, RC-керування та Пошук дрона. Як читати дані на екрані.",
      settings: "Налаштування детектора D·Vision SDR: діапазон сканування, типи сигналів, запис, дата і час, USB та віддалений доступ.",
      "software-update": "Як оновити прошивку детектора D·Vision SDR через USB за допомогою застосунку SDR-Network-Bridge: покрокова інструкція.",
      "remote-control": "Як підключити детектор D·Vision SDR до ПК з Windows, смартфона чи планшета на Android і керувати ним віддалено.",
      "about-external-antennas": "Виносні антени для детектора D·Vision SDR: види, встановлення та підключення.",
    },
  },
  en: {
    landing: {
      title: "D·Vision SDR. UAV detector based on an SDR platform",
      description: "Portable 500–8700 MHz drone detector for analog FPV, DJI and Walksnail. Scan cycle of ~9 seconds, detection range up to 5 km, up to 6 hours on battery.",
    },
    shop: {
      title: "Catalog: drone detector, antennas and mounts",
      description: "D·Vision SDR drone detector, external antennas for vehicles and bunkers, spare antennas, car mounts and a MOLLE mount. Prices with and without VAT.",
    },
    cart: { title: "Checkout", description: "Check your D·Vision SDR kit and leave your contact details so that a manager can reach you." },
    questionnaire: { title: "Survey", description: "A short survey for D·Vision SDR customers." },
    order: { title: "Order", description: "D·Vision SDR drone detector and accessories." },
    service: {
      title: "Drone detector warranty and service",
      description: "12-month warranty on D·Vision SDR detectors, diagnostics, repair and technical support. Find out how to send your device in for service.",
    },
    "service-request": {
      title: "Detector repair request",
      description: "Fill in the form to send your D·Vision SDR detector in for diagnostics and repair. We will contact you on WhatsApp.",
    },
    "payment-and-delivery": {
      title: "Payment and delivery",
      description: "How to pay for and receive the D·Vision SDR drone detector and accessories: payment methods, prepayment, lead times and delivery terms.",
    },
    news: {
      title: "News and updates",
      description: "D·Vision SDR news and product updates: new software versions, accessories, manual and service updates.",
    },
    manual: {
      title: "User manual",
      description: "User manual for the D·Vision SDR drone detector: getting started, controls, menu, settings, tools, remote access and software updates.",
    },
    manualSections: {
      "technical-specifications": "Technical specifications of the D·Vision SDR drone detector: frequency range, signal types, dimensions, weight, power and connectors.",
      "package-contents": "What is included with the D·Vision SDR drone detector and what you need to buy separately.",
      "getting-started": "How to get the D·Vision SDR detector ready: attaching the antennas, microSD card, charging and first start.",
      "device-controls": "Buttons and controls of the D·Vision SDR drone detector and what each of them does.",
      menu: "Main menu of the D·Vision SDR detector: operating modes and sections of the device.",
      "additional-tools": "Additional D·Vision SDR tools: Waterfall, EW test, RC control and Drone search. How to read the data on the screen.",
      settings: "D·Vision SDR detector settings: scanning range, signal types, recording, date and time, USB and remote access.",
      "software-update": "How to update the D·Vision SDR detector firmware over USB with the SDR-Network-Bridge app, step by step.",
      "remote-control": "How to connect the D·Vision SDR detector to a Windows PC, an Android phone or tablet and control it remotely.",
      "about-external-antennas": "External antennas for the D·Vision SDR detector: types, installation and connection.",
    },
  },
};
