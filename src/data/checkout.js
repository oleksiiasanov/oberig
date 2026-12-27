// Checkout page (/cart) copy, from the Figma frames "Checkout" and "Order success".
// Texts the design has no place for (errors, price changes, invoice without VAT, survey) follow the current site.
// English texts are in src/data/en/checkout.js.

import { mergeCopy } from "../lib/mergeCopy.js";
import { checkoutEn } from "./en/checkout.js";


const uk = {
  breadcrumb: "Оформлення замовлення",
  title: "Оформлення замовлення",
  intro: "Перевірте ваш комплект і залиште контактні дані для зв'язку з менеджером.",
  goods: { one: "товар", few: "товари", many: "товарів" },
  meter: "м",
  order: {
    title: "Ваше замовлення",
    empty: "Замовлення порожнє. Додайте товар, щоб залишити заявку.",
    toCatalog: "До каталогу",
    remove: "Видалити з замовлення",
    quantity: "Кількість",
    less: "Зменшити кількість",
    more: "Збільшити кількість",
    inStock: "В наявності",
    soldOut: "Розпродано",
  },
  suggested: {
    title: "Оберіть додаткове обладнання",
    add: "Додати до замовлення",
    // Figma's four first; the next ones move up as the visitor adds these. Without a detector in the order it leads.
    ids: [
      "detector",
      "car-holder-02",
      "molle-mount",
      "antenna-high",
      "car-antenna",
      "antenna-low",
      "car-antenna-amp-5",
      "car-antenna-amp-10",
      "bunker-antenna",
    ],
    limit: 4,
  },
  // Shorter names Figma uses in the accessory cards and in the summary.
  shortNames: {
    detector: "Детектор D·Vision SDR",
    "car-holder-02": "Універсальний тримач",
    "molle-mount": "Кріплення MOLLE",
    "car-antenna": "Виносна антена, 2\u00a0м",
  },
  images: {
    detector: "/design/product/option-detector-black.webp",
    "antenna-low": "/design/product/option-spare-antenna-low.webp",
    "antenna-high": "/design/product/option-spare-antenna-high.webp",
    "molle-mount": "/design/product/option-molle-mount-black.webp",
    "car-holder-02": "/design/product/option-car-holder-02-detector.webp",
    "car-antenna": "/design/product/option-car-antenna-set.webp",
    "car-antenna-amp-5": "/design/product/option-car-antenna-set.webp",
    "car-antenna-amp-10": "/design/product/option-car-antenna-set.webp",
    "car-holder": "/design/product/option-car-holder-detector.webp",
    "bunker-antenna": "/design/product/option-bunker-antenna-set.webp",
  },
  contact: {
    title: "Контактні дані",
    name: "Ім’я *",
    namePlaceholder: "Введіть ваше ім’я",
    nameError: "Вкажіть ім’я.",
    surname: "Прізвище *",
    surnamePlaceholder: "Введіть ваше прізвище",
    surnameError: "Вкажіть прізвище.",
    phone: "Телефон *",
    phonePlaceholder: "+380 __ ___ __ __",
    phoneError: "Введіть номер у міжнародному форматі, наприклад +380501234567.",
    note: "* Обов’язкові поля. Для зв’язку вкажіть номер із WhatsApp.",
    comment: "Коментар (опціонально)",
    commentPlaceholder: "Ваші побажання до замовлення",
  },
  terms: {
    title: "Умови замовлення",
    items: [
      "Очікування по передзамовленню: не менше 8 тижнів",
      "При замовленні від 2 од. необхідно внести передплату 50% від суми замовлення.",
      "Повна оплата здійснюється перед відправленням замовлення на розрахунковий рахунок. Післяплата наразі недоступна.",
      "Замовлення та відправлення здійснюються виключно на території України. Доставка за кордон недоступна.",
    ],
  },
  consent:
    "Оформлюючи замовлення, я надаю згоду на отримання сповіщень щодо статусу замовлення, оновлень та спілкування з представником D·Vision SDR у WhatsApp на вказаний номер.",
  vat: {
    request: "Запросити рахунок без ПДВ",
    help: [
      "Якщо ви купуєте для військової частини або іншої організації, яка має право отримати товар без ПДВ, оберіть цю опцію. Заявку можна подати й тоді, коли замовлення оплачує благодійний фонд або інша особа, а товар призначений для передачі такій організації.",
      "Вкажіть назву кінцевого отримувача та контакт для зв’язку. Ми уточнимо, як оформити документи, і після підтвердження підстав виставимо рахунок без ПДВ. Сума замовлення залишається тією самою.",
    ],
    recipient: "Назва кінцевого отримувача *",
    contact: "Контакт для зв’язку *",
    error: "Заповніть це поле.",
    sent: "Запит на рахунок без ПДВ передано на перевірку.",
  },
  submit: "Залишити заявку",
  sending: "Надсилаємо…",
  error: "Не вдалося підтвердити замовлення. Спробуйте ще раз.",
  changes: {
    title: "Перевірте зміни в замовленні",
    unavailable: "Цей товар більше недоступний для замовлення. Його потрібно прибрати з кошика.",
    price: "Ціна змінилася:",
    text: "Якщо зміни вам підходять, підтвердьте їх і продовжіть оформлення. Контактні дані та коментар збережено.",
    confirmPrice: "Підтвердити нову ціну",
    confirmRemoval: "Прибрати недоступне та підтвердити зміни",
    checking: "Перевіряємо актуальну ціну та доступність…",
    failed: "Не вдалося перевірити кошик. Спробуйте ще раз.",
    updatedPrice: "Ціни оновлено.",
    updatedCart: "Кошик оновлено.",
    next: "Тепер натисніть «Залишити заявку», щоб завершити замовлення.",
    nowEmpty: "Кошик порожній. Оберіть інший товар у каталозі.",
  },
  summary: { title: "Разом", total: "Загальна сума" },
  success: {
    title: ["Дякуємо за", "замовлення!"],
    text: "Вашу заявку отримано. Представник D·Vision SDR зв’яжеться з вами у WhatsApp, щоб підтвердити деталі замовлення.",
    ok: "Зрозуміло",
    close: "Закрити",
  },
  // Separate page (/questionnaire), opened when the "order sent" pop-up is closed.
  survey: {
    breadcrumb: "Опитування",
    title: "Допоможіть нам краще розуміти нашу аудиторію",
    question: "Звідки ви дізналися про D·Vision SDR?",
    recommendation: "Рекомендація побратимів або суміжників",
    socialTitle: "З соцмереж",
    social: ["Instagram", "Facebook", "TikTok"],
    google: "З пошуку в Google",
    other: "Інше",
    otherPlaceholder: "Напишіть, звідки саме",
    submit: "Надіслати",
    sending: "Надсилаємо…",
    error: "Не вдалося надіслати відповідь. Спробуйте ще раз.",
    thanks: "Дякуємо за відповідь!",
  },
};

export const checkoutContent = { uk, en: mergeCopy(uk, checkoutEn) };
