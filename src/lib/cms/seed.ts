import hero from "@/assets/hero.jpg";
import korea from "@/assets/country-korea.jpg";
import china from "@/assets/country-china.jpg";
import usa from "@/assets/country-usa.jpg";
import santafe from "@/assets/car-santafe.jpg";
import zeekr from "@/assets/car-zeekr.jpg";
import tesla from "@/assets/car-tesla.jpg";
import sorento from "@/assets/car-sorento.jpg";
import liauto from "@/assets/car-liauto.jpg";
import bmw from "@/assets/car-bmw.jpg";
import { CMS_SCHEMA_VERSION, type CmsContent } from "./types";

export const createSeedContent = (): CmsContent => ({
  schemaVersion: CMS_SCHEMA_VERSION,
  updatedAt: new Date().toISOString(),
  siteSettings: {
    brandName: "PKMotors",
    brandTagline: "Korea • China • USA",
    phone: "+7 700 000 00 00",
    phoneHref: "tel:+77000000000",
    email: "info@pkmotors.com",
    telegram: "@pkmotors",
    telegramHref: "",
    whatsappLabel: "+7 700 000 00 00",
    whatsappHref: "https://wa.me/77000000000",
    address: "Алматы, ул. Назарбаева 100",
    footerIntro: "Импорт автомобилей под ключ из Кореи, Китая и США. Прозрачные цены, проверенные авто, поддержка на каждом этапе.",
    footerColumns: [],
    legalLinks: [
      { id: "legal-privacy", label: "Политика конфиденциальности", href: "#", visible: true, sortOrder: 1 },
      { id: "legal-terms", label: "Условия работы", href: "#", visible: true, sortOrder: 2 },
      { id: "legal-user", label: "Пользовательское соглашение", href: "#", visible: true, sortOrder: 3 },
    ],
  },
  navigation: [
    { id: "home", label: "Главная", href: "/", visible: false, sortOrder: 1 },
    { id: "korea", label: "Корея", href: "/korea", visible: true, sortOrder: 2 },
    { id: "china", label: "Китай", href: "/china", visible: true, sortOrder: 3 },
    { id: "usa", label: "США", href: "/usa", visible: true, sortOrder: 4 },
    { id: "calculator", label: "Калькулятор", href: "/calculator", visible: true, sortOrder: 5 },
    { id: "cars", label: "Примеры авто", href: "/cars", visible: true, sortOrder: 6 },
    { id: "how", label: "Как мы работаем", href: "#how", visible: true, sortOrder: 7 },
    { id: "contacts", label: "Контакты", href: "#contacts", visible: true, sortOrder: 8 },
  ],
  mobileStickyCta: { label: "Рассчитать авто", href: "/calculator" },
  hero: {
    image: hero,
    imageAlt: "Премиальные автомобили из Кореи, Китая и США",
    eyebrow: "Авто из Кореи, Китая и США",
    headline: "Привезем автомобиль с понятной ценой до выкупа",
    subhead: "Подберем 3-5 вариантов под бюджет, проверим историю и покажем расходы до оплаты.",
    primaryCta: { label: "Посчитать мой авто", href: "/calculator" },
    secondaryCta: { label: "Написать менеджеру", href: "#contacts" },
  },
  sectionHeadings: {
    cars: { kicker: "Каталог", heading: "Примеры авто, которые мы привозим" },
  },
  contacts: {
    kicker: "Контакты",
    heading: "Готовы обсудить ваш будущий автомобиль?",
    intro: "Оставьте заявку — менеджер свяжется в течение 15 минут и предложит варианты под ваш бюджет.",
    infoPhoneTitle: "Телефон",
    infoWhatsappTitle: "WhatsApp",
    infoTelegramTitle: "Telegram",
    infoEmailTitle: "Email",
    officeLabel: "Офис",
    office: "Алматы, ул. Назарбаева 100, офис 25",
    hoursLabel: "Часы работы",
    hours: "Пн-Сб: 09:00-20:00",
    countryLabel: "Страна авто",
    countryPlaceholder: "Выберите страну",
    budgetLabel: "Бюджет, USD",
    budgetPlaceholder: "например, 25000",
    commentLabel: "Комментарий",
    submitLabel: "Получить консультацию",
    successTitle: "Заявка отправлена",
    successText: "Менеджер свяжется с вами в течение 15 минут.",
  },
  calculator: {
    customsRatePercent: 18,
    customsFixedUsd: 600,
    preferentialCustomsLabel: "Льготная растаможка (−50% к сумме таможенных платежей)",
    preferentialCustomsMultiplier: 0.5,
    destinations: [
      { id: "kz", label: "Казахстан", deliveryUsd: 2200, sortOrder: 1, preferentialCustoms: false },
      { id: "by", label: "Беларусь", deliveryUsd: 1950, sortOrder: 2, preferentialCustoms: true },
      { id: "ru", label: "Россия", deliveryUsd: 2800, sortOrder: 3, preferentialCustoms: false },
    ],
  },
  countries: [
    {
      id: "korea",
      flag: "🇰🇷",
      name: "Авто из Кореи",
      image: korea,
      description: "Свежие автомобили с понятной историей и быстрым выкупом.",
      benefitsIntro: "Корея уместна, когда важны предсказуемая история машины и понятный расчет до выкупа.",
      benefits: [
        { title: "История и пробег", text: "Сервисные записи и ДТП часто видны до ставки: меньше сюрпризов после приезда." },
        { title: "Комплектации", text: "Типичный парк богаче базовых версий: климат, безопасность, электроника без доплат сверх разумного." },
        { title: "Сроки цепочки", text: "Выкуп и логистика отработаны годами: вы заранее знаете этапы и что нужно от вас." },
      ],
      brands: ["Hyundai", "Kia", "Genesis"],
      primaryCta: { label: "Смотреть", href: "/korea" },
      secondaryCta: { label: "Рассчитать", href: "/calculator" },
      published: true,
      sortOrder: 1,
    },
    {
      id: "china",
      flag: "🇨🇳",
      name: "Авто из Китая",
      image: china,
      description: "Электро и гибриды с богатой комплектацией.",
      benefitsIntro: "Китай выигрывает там, где нужны экономия на топливе и максимум комфорта за те же деньги.",
      benefits: [
        { title: "Цена за оснащение", text: "За тот же бюджет чаще получаете ассистенты, подогревы, большие экраны и продуманный климат." },
        { title: "Электро и гибриды", text: "Линейки обновляются быстро: больше выбора по пробегу на одном заряде и по типам кузова." },
        { title: "Сервис в регионе", text: "У массовых моделей проще найти расходники и инструкции — это снижает стоимость владения." },
      ],
      brands: ["Zeekr", "BYD", "Li Auto"],
      primaryCta: { label: "Смотреть", href: "/china" },
      secondaryCta: { label: "Рассчитать", href: "/calculator" },
      published: true,
      sortOrder: 2,
    },
    {
      id: "usa",
      flag: "🇺🇸",
      name: "Авто из США",
      image: usa,
      description: "Авто с аукционов с проверкой рисков до выкупа.",
      benefitsIntro: "США подходят для редких комплектаций и моторов, когда готовы действовать через лот и отчеты.",
      benefits: [
        { title: "Выбор лотов", text: "Аукционы и дилеры дают комплектации и двигатели, которые редко попадают в Корею или Китай." },
        { title: "Фото и отчеты", text: "До ставки смотрим объявление и карфакс: обозначаем риски заранее, без «потом разберемся»." },
        { title: "Премиум и крупный класс", text: "Отдельный сегмент, где по цене и пробегу США часто дают лучший вход, чем розница в других странах." },
      ],
      brands: ["Tesla", "BMW", "Ford"],
      primaryCta: { label: "Смотреть", href: "/usa" },
      secondaryCta: { label: "Рассчитать", href: "/calculator" },
      published: true,
      sortOrder: 3,
    },
  ],
  cars: [
    { id: "1", title: "Hyundai Santa Fe", year: 2021, country: "Корея", flag: "🇰🇷", priceAbroad: 19500, turnkey: 27900, mileage: 62000, engine: "Дизель", image: santafe, delivery: "30-45 дней", published: true, featured: true, sortOrder: 1 },
    { id: "2", title: "Zeekr 001", year: 2023, country: "Китай", flag: "🇨🇳", priceAbroad: 31000, turnkey: 38500, mileage: 12000, engine: "Электро", image: zeekr, delivery: "25-40 дней", published: true, featured: true, sortOrder: 2 },
    { id: "3", title: "Tesla Model Y", year: 2022, country: "США", flag: "🇺🇸", priceAbroad: 29000, turnkey: 36900, mileage: 28000, engine: "Электро", image: tesla, delivery: "40-60 дней", published: true, featured: true, sortOrder: 3 },
    { id: "4", title: "Kia Sorento", year: 2020, country: "Корея", flag: "🇰🇷", priceAbroad: 18000, turnkey: 25700, mileage: 74000, engine: "Дизель", image: sorento, delivery: "30-45 дней", published: true, featured: false, sortOrder: 4 },
    { id: "5", title: "Li Auto L7", year: 2023, country: "Китай", flag: "🇨🇳", priceAbroad: 34000, turnkey: 42000, mileage: 10000, engine: "Гибрид", image: liauto, delivery: "25-40 дней", published: true, featured: false, sortOrder: 5 },
    { id: "6", title: "BMW X5", year: 2021, country: "США", flag: "🇺🇸", priceAbroad: 39000, turnkey: 49500, mileage: 45000, engine: "Бензин", image: bmw, delivery: "40-60 дней", published: true, featured: false, sortOrder: 6 },
  ],
});

export const seedContent = createSeedContent();
