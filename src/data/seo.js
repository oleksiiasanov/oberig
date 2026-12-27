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
    products: {
      detector: {
        title: "Детектор дронів D·Vision SDR, 500–8700 МГц",
        description: "Портативний детектор БПЛА на SDR-платформі, 500–8700 МГц. Виявляє аналогові та цифрові відеосигнали. Характеристики, комплектація, ціна та відповіді на питання.",
      },
      "car-antenna": {
        title: "Виносна антена для авто, 2 м",
        description: "Двохантенна система на магнітному кріпленні з кабелем 2 м для детектора D·Vision SDR. Виносить точку прийому сигналу за межі автомобіля.",
      },
      "car-antenna-amp-5": {
        title: "Виносна антена з підсиленням, 5 м",
        description: "Антена з активним підсилювачем, магнітним кріпленням і кабелем 5 м для детектора D·Vision SDR. Підходить для звичайних і броньованих авто.",
      },
      "car-antenna-amp-10": {
        title: "Виносна антена з підсиленням, 10 м",
        description: "Антена з активним підсилювачем, магнітним кріпленням і кабелем 10 м для детектора D·Vision SDR. Підходить для звичайних і броньованих авто.",
      },
      "bunker-antenna": {
        title: "Виносна антена для бліндажа, 14 м",
        description: "Двохантенна система з підсилювачем і ВЧ-кабелем 14 м для детектора D·Vision SDR. Приймає сигнал зовні, поки ви в укритті.",
      },
      "car-holder-02": {
        title: "Універсальний тримач детектора для авто",
        description: "Універсальне кріплення на посиленій вакуумній присосці, яке фіксує детектор D·Vision SDR на панелі авто. Характеристики та ціна.",
      },
      "car-holder": {
        title: "Автомобільний тримач детектора",
        description: "Кріплення на вакуумній присосці для фіксації детектора D·Vision SDR на панелі авто. Характеристики та сумісність.",
      },
      "molle-mount": {
        title: "Кріплення детектора на бронежилет (MOLLE)",
        description: "Кріплення MOLLE надійно фіксує детектор D·Vision SDR на бронежилеті чи спорядженні та залишає руки вільними. Характеристики та ціна.",
      },
      "antenna-high": {
        title: "Антена 2800–12000 МГц для детектора",
        description: "Запасна антена верхнього діапазону 2800–12000 МГц для детектора дронів D·Vision SDR. Характеристики, сумісність і ціна.",
      },
      "antenna-low": {
        title: "Антена 500–3000 МГц для детектора",
        description: "Запасна антена нижнього діапазону 500–3000 МГц для детектора дронів D·Vision SDR. Характеристики, сумісність і ціна.",
      },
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
    products: {
      detector: {
        title: "D·Vision SDR drone detector, 500–8700 MHz",
        description: "Portable UAV detector on an SDR platform, 500–8700 MHz. Detects analog and digital video signals. Specifications, package contents, price and FAQ.",
      },
      "car-antenna": {
        title: "External car antenna, 2 m",
        description: "Two-antenna system with a magnetic mount and a 2 m cable for the D·Vision SDR detector. Moves signal reception outside the vehicle.",
      },
      "car-antenna-amp-5": {
        title: "Amplified external car antenna, 5 m",
        description: "Antenna with an active amplifier, magnetic mount and 5 m cable for the D·Vision SDR detector. Suits regular and armored vehicles.",
      },
      "car-antenna-amp-10": {
        title: "Amplified external car antenna, 10 m",
        description: "Antenna with an active amplifier, magnetic mount and 10 m cable for the D·Vision SDR detector. Suits regular and armored vehicles.",
      },
      "bunker-antenna": {
        title: "External bunker antenna, 14 m",
        description: "Two-antenna system with an amplifier and a 14 m RF cable for the D·Vision SDR detector. Receives the signal outside while you stay in the shelter.",
      },
      "car-holder-02": {
        title: "Universal car mount for the detector",
        description: "Universal mount with a reinforced suction cup that holds the D·Vision SDR detector on a vehicle dashboard. Specifications and price.",
      },
      "car-holder": {
        title: "Car mount for the detector",
        description: "Suction cup mount that holds the D·Vision SDR detector on a vehicle dashboard. Specifications and compatibility.",
      },
      "molle-mount": {
        title: "Body armor mount for the detector (MOLLE)",
        description: "MOLLE mount that holds the D·Vision SDR detector securely on body armor or gear and keeps your hands free. Specifications and price.",
      },
      "antenna-high": {
        title: "2800–12000 MHz antenna for the detector",
        description: "Spare high-band 2800–12000 MHz antenna for the D·Vision SDR drone detector. Specifications, compatibility and price.",
      },
      "antenna-low": {
        title: "500–3000 MHz antenna for the detector",
        description: "Spare low-band 500–3000 MHz antenna for the D·Vision SDR drone detector. Specifications, compatibility and price.",
      },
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
