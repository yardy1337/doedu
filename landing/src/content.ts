// Все тексты и данные лендинга «Доеду» — в одном месте. Компоненты только раскладывают их по странице.
// Цифры в панелях и примерах маршрутов — иллюстрации интерфейса, а не обещания: цены и время зависят от даты.

export const BRAND = 'Доеду';
export const BRAND_SLUG = 'doedu';
export const PRODUCT = 'поиск гибридных маршрутов: самолёт, поезд, автобус и попутка в одной поездке';
export const AUDIENCE = 'путешественников по России';
/** Почта для вопросов. Пусто — ссылка на почту не показывается. */
export const CONTACT_EMAIL = '';
/** Куда ведут кнопки «Найти маршрут»: главная с поиском. */
export const SEARCH_URL = '/';

export type Status = 'positive' | 'iris' | 'caution' | 'negative' | 'muted';
export type Avatar = { initials: string; from: string; to: string };

const G = { apricot: '#FF9E7A', butter: '#FFE08A', lilac: '#B39DFF', glacier: '#8FD3FF', seafoam: '#9EECD0' };
export const AV: Record<string, Avatar> = {
  train: { initials: 'ЖД', from: G.apricot, to: G.butter },
  plane: { initials: 'АВ', from: G.lilac, to: G.glacier },
  bus: { initials: 'АБ', from: G.glacier, to: G.seafoam },
  car: { initials: 'ПП', from: G.butter, to: G.apricot },
  you: { initials: 'ВЫ', from: G.seafoam, to: G.lilac },
};

export const header = {
  nav: [
    { label: 'Как это работает', href: '#product' },
    { label: 'Возможности', href: '#platform' },
    { label: 'Маршруты', href: '#stories' },
    { label: 'Тарифы', href: '#pricing' },
    { label: 'Вопросы', href: '#faq' },
  ],
  signIn: { label: 'Войти', href: SEARCH_URL },
  cta: { label: 'Найти маршрут', href: SEARCH_URL },
};

export const hero = {
  eyebrow: { badge: 'Новое', text: 'Избранное в личном кабинете', href: '#product' },
  titleA: 'Нет прямого рейса?',
  titleB: 'Доедете.',
  subline: `${BRAND} — ${PRODUCT} для ${AUDIENCE}. Сравниваем пересадки, время в пути и цены и показываем лучший путь из точки А в точку Б.`,
  primary: { label: 'Найти маршрут', href: SEARCH_URL },
  secondary: { label: 'Как это работает', href: '#product' },
  trust: ['Бесплатно', 'Без регистрации', 'Работает с VPN и без'],
  panelA: {
    title: 'Томск → Сочи',
    chip: 'Оптимальный',
    ring: 38,
    ringLabel: '−38%',
    lead: '12 480 ₽ вместо 20 100 ₽',
    leadSub: 'Дешевле прямого перелёта',
    rows: [
      { icon: 'done', text: 'Поезд · Томск → Новосибирск', right: '06:10', av: AV.train },
      { icon: 'done', text: 'Самолёт · Новосибирск → Краснодар', right: '13:45', av: AV.plane },
      { icon: 'review', text: 'Автобус · Краснодар → Сочи', right: 'Мало мест', av: AV.bus },
      { icon: 'todo', text: 'Попутка до отеля', right: 'По желанию', av: AV.car },
    ] as { icon: 'done' | 'review' | 'todo'; text: string; right: string; av: Avatar }[],
  },
  panelB: {
    label: 'Цена маршрута',
    value: '12 480 ₽',
    delta: '−18%',
    points: [15.3, 15.1, 15.4, 14.9, 14.6, 14.8, 14.2, 13.9, 13.6, 13.4, 12.9, 12.48],
    domain: [12, 16] as [number, number],
    from: 'Окт',
    to: 'Ноя',
  },
  panelC: { title: 'Найдено 47 маршрутов', sub: 'Поезд + самолёт, автобус + попутка · только что', action: 'Открыть' },
};

export type Wordmark = { name: string; glyph: 'chevrons' | 'orbit' | 'peak' | 'crescent' | 'diamond' | 'stack' | 'wave' | 'kettle'; style: string };
export const logos = {
  caption: 'Все виды транспорта и все направления — в одном поиске',
  items: [
    { name: 'Самолёты', glyph: 'chevrons', style: 'font-display font-semibold text-[19px] tracking-[-0.01em]' },
    { name: 'поезда', glyph: 'orbit', style: 'font-sans font-bold text-[20px] tracking-[-0.03em]' },
    { name: 'Автобусы', glyph: 'peak', style: 'font-display font-medium text-[18px]' },
    { name: 'ПОПУТКИ', glyph: 'crescent', style: 'font-sans font-bold text-[15px] uppercase tracking-[0.12em]' },
    { name: 'Электрички', glyph: 'diamond', style: 'font-mono font-semibold text-[16px]' },
    { name: 'Пересадки', glyph: 'stack', style: 'font-display font-semibold text-[18px]' },
    { name: 'регионы', glyph: 'wave', style: 'font-sans font-medium text-[19px]' },
    { name: 'ГОРОДА РОССИИ', glyph: 'kettle', style: 'font-display font-semibold text-[15px] uppercase tracking-[0.06em]' },
  ] as Wordmark[],
};

export const metrics = [
  { value: 4, decimals: 0, suffix: ' вида', label: 'Транспорта в одном маршруте', note: 'Самолёт, поезд, автобус и попутка' },
  { value: 154, decimals: 0, suffix: '', label: 'Готовых направления', note: 'Страницы популярных маршрутов по России' },
  { value: 3, decimals: 0, suffix: ' сервера', label: 'Поиска на выбор', note: 'Сайт сам берёт самый быстрый — с VPN и без' },
  { value: 0, decimals: 0, suffix: ' ₽', label: 'Стоимость поиска', note: 'Билеты покупаете у перевозчика, без наценки' },
];

export const features = {
  eyebrow: 'Как это работает',
  title: 'Весь путь — от поиска до поездки — в одном окне.',
  sub: 'Четыре шага, на которые раньше уходил вечер и десяток вкладок.',
  tabs: [
    {
      key: 'search',
      label: 'Поиск',
      title: 'Найдём путь даже без прямого рейса.',
      desc: `${BRAND} собирает маршрут из самолётов, поездов, автобусов и попуток и проверяет, что вы успеваете на каждую пересадку.`,
      bullets: ['Пересадки через крупные города, если прямых рейсов мало', 'Запас времени на каждую пересадку', 'Попутки на участках без транспорта'],
      chip: 'Пересадка в Новосибирске: запас 1 ч 40 мин',
    },
    {
      key: 'compare',
      label: 'Сравнение',
      title: 'Сравните варианты за минуту.',
      desc: 'Сортировка по цене, времени и балансу, а фильтры отсекают ночные рейсы и лишние пересадки.',
      bullets: ['Оптимальный, быстрый и дешёвый — сразу наверху', 'Фильтры по транспорту, цене и времени суток', 'Без ночных пересадок, если не хочется'],
      chip: 'Фильтр: без ночных пересадок',
    },
    {
      key: 'prices',
      label: 'Цены',
      title: 'Видно, где пересадка экономит деньги.',
      desc: `${BRAND} сравнивает маршрут с пересадками и прямой рейс и показывает, где выгоднее ехать по частям, а где — напрямую.`,
      bullets: ['Цены на авиабилеты по датам', 'Сравнение с прямым рейсом', 'Подсказка, когда выгоднее другой день'],
      chip: 'Цены обновляются при каждом поиске',
    },
    {
      key: 'saved',
      label: 'Избранное',
      title: 'Сохраните маршрут и вернитесь к нему с любого устройства.',
      desc: 'Личный кабинет хранит избранные маршруты. Почта зашифрована, а пароль не хранится вовсе — только его хеш.',
      bullets: ['Вход по почте и паролю', 'Избранное на телефоне и компьютере', 'Ссылка на поиск, чтобы отправить попутчикам'],
      chip: 'Избранное на всех устройствах',
    },
  ],
  table: {
    title: 'Томск → Сочи, 20 декабря',
    chip: '47 маршрутов · 6 подходят',
    cols: ['Маршрут', 'Цена', 'В пути', 'Статус'],
    rows: [
      { name: 'Поезд + самолёт + автобус', price: '12 480 ₽', time: '1 д 7 ч', status: 'Лучший', tone: 'positive' },
      { name: 'Самолёт + самолёт', price: '18 900 ₽', time: '9 ч 20 мин', status: 'Быстрый', tone: 'iris' },
      { name: 'Поезд + поезд', price: '9 640 ₽', time: '2 д 14 ч', status: 'Дешёвый', tone: 'positive' },
      { name: 'Автобус + самолёт', price: '14 210 ₽', time: '1 д 2 ч', status: 'Мало мест', tone: 'caution' },
      { name: 'Поезд + попутка', price: '—', time: '2 д 20 ч', status: 'Цена у водителя', tone: 'caution' },
    ] as { name: string; price: string; time: string; status: string; tone: Status }[],
  },
  checklist: {
    groups: [
      { label: 'Утром', done: 4, total: 4 },
      { label: 'Днём', done: 3, total: 5 },
      { label: 'Ночью', done: 0, total: 4 },
    ],
    rows: [
      { name: 'Поезд + самолёт + автобус', av: AV.train, day: 'Пт', state: 'Подходит', tone: 'positive' },
      { name: 'Самолёт + самолёт', av: AV.plane, day: 'Пт', state: 'Ночная пересадка', tone: 'caution' },
      { name: 'Автобус + поезд', av: AV.bus, day: 'Сб', state: 'Не успеть', tone: 'negative', note: 'Пересадка 15 минут' },
      { name: 'Поезд + попутка', av: AV.car, day: 'Сб', state: 'Проверить', tone: 'muted' },
      { name: 'Поезд + поезд', av: AV.train, day: 'Вс', state: 'Проверить', tone: 'muted' },
    ] as { name: string; av: Avatar; day: string; state: string; tone: Status; note?: string }[],
  },
  bars: {
    legendA: 'Прямой рейс',
    legendB: 'С пересадкой',
    note: 'Цена на 1 пассажира',
    rows: [
      { name: 'Томск → Сочи', a: 20.1, b: 12.48, delta: '−38%', flag: true },
      { name: 'Пермь → Калининград', a: 17.4, b: 15.9, delta: '−9%' },
      { name: 'Омск → Анапа', a: 22.0, b: 19.6, delta: '−11%', flag: true },
      { name: 'Казань → Мурманск', a: 14.2, b: 14.9, delta: '+5%' },
      { name: 'Иркутск → Минводы', a: 26.3, b: 25.8, delta: '−2%' },
    ] as { name: string; a: number; b: number; delta: string; flag?: boolean }[],
    overlay: {
      title: 'Томск → Сочи −38%',
      text: 'Поезд до Новосибирска и перелёт оттуда дешевле прямого рейса на 7 620 ₽. В пути на 9 часов дольше.',
      accept: 'Выбрать',
      edit: 'Сравнить',
    },
  },
  timeline: {
    rows: [
      { time: '09:14', av: AV.you, text: 'сохранили маршрут Томск → Сочи' },
      { time: '09:32', av: AV.you, text: 'сравнили три варианта по цене' },
      { time: '10:05', av: AV.you, text: 'включили фильтр без ночных пересадок' },
      { time: '11:47', av: AV.you, text: 'открыли избранное на телефоне' },
      { time: '13:20', av: AV.you, text: 'отправили ссылку на поиск попутчику' },
      { time: '14:02', av: AV.you, text: 'перешли к покупке билета на поезд' },
    ],
    action: 'Сохранить маршрут',
  },
};

export const platform = {
  eyebrow: 'Под капотом',
  title: 'Работает там, где вы.',
  sub: 'С VPN и без, на телефоне и на компьютере. Расписания и цены обновляются при каждом поиске.',
  transport: {
    title: '4 вида транспорта в одном поиске',
    text: 'Самолёты, поезда, автобусы и попутки. Если прямых вариантов мало, Доеду ищет пересадки через крупные города.',
    tiles: [
      ['Plane', 'Самолёты'],
      ['TrainFront', 'Поезда'],
      ['Bus', 'Автобусы'],
      ['Car', 'Попутки'],
      ['MapPin', 'Города'],
      ['Clock', 'Расписание'],
      ['Wallet', 'Цены'],
      ['Globe', 'Регионы'],
      ['Route', 'Пересадки'],
      ['Timer', 'Время'],
      ['Heart', 'Избранное'],
      ['Lock', 'Защита'],
    ] as [string, string][],
  },
  code: {
    title: 'Любой поиск — это ссылка',
    text: 'Отправьте её попутчикам или поставьте на свой сайт: откроется готовый поиск.',
    file: 'link.ts',
    // токены: c — комментарий, k — ключевое слово, s — строка, p — свойство/функция, n — число, t — текст
    lines: [
      [['c', '// Ссылка на готовый поиск маршрута']],
      [['k', 'const '], ['t', 'SITE = '], ['s', '"https://doedu-russia.ru/"'], ['t', ';']],
      [['k', 'const '], ['t', `${BRAND_SLUG} = `], ['k', 'new '], ['p', 'URL'], ['t', '(SITE);']],
      [],
      [['t', `${BRAND_SLUG}.`], ['p', 'searchParams'], ['t', '.'], ['p', 'set'], ['t', '('], ['s', '"from"'], ['t', ', '], ['s', '"Томск"'], ['t', ');']],
      [['t', `${BRAND_SLUG}.`], ['p', 'searchParams'], ['t', '.'], ['p', 'set'], ['t', '('], ['s', '"to"'], ['t', ', '], ['s', '"Сочи"'], ['t', ');']],
      [['t', `${BRAND_SLUG}.`], ['p', 'searchParams'], ['t', '.'], ['p', 'set'], ['t', '('], ['s', '"date"'], ['t', ', '], ['s', '"2026-12-20"'], ['t', ');']],
      [],
      [['p', 'share'], ['t', `(${BRAND_SLUG}.`], ['p', 'href'], ['t', '); '], ['c', '// на 20 декабря']],
    ] as [string, string][][],
    status: '3 сервера поиска: сайт сам выбирает самый быстрый',
  },
  security: {
    title: 'Аккаунт под защитой',
    text: 'Почта хранится зашифрованной, пароль — только в виде хеша, данные аккаунтов — на серверах в России.',
    chips: ['Шифрование AES-256', 'Пароли — только хеш', 'Данные в России', 'Защита от подбора', 'Вход по желанию', 'С VPN и без'],
  },
};

export const stories = {
  eyebrow: 'Маршруты',
  title: `Куда доезжают с ${BRAND}.`,
  note: 'Примеры маршрутов: время и цены зависят от даты поездки.',
  slides: [
    {
      quote: 'Прямого рейса нет. Утренний поезд до Новосибирска, дневной перелёт в Краснодар и автобус вдоль моря — и к вечеру следующего дня вы в Сочи.',
      av: { initials: 'ТС', from: G.apricot, to: G.butter },
      name: 'Томск → Сочи',
      role: 'Поезд + самолёт + автобус',
      chip: 'Дешевле прямого на 38%',
    },
    {
      quote: 'Два перелёта с пересадкой в Москве и запасом в два часа. Утром вылет, к обеду вы уже гуляете по Куршской косе.',
      av: { initials: 'ПК', from: G.lilac, to: G.glacier },
      name: 'Пермь → Калининград',
      role: 'Самолёт + самолёт',
      chip: 'В пути 7 ч 30 мин',
    },
    {
      quote: 'Для тех, кто не любит летать. Поезд до Краснодара, а оттуда автобус до моря — без аэропортов и досмотров.',
      av: { initials: 'ОА', from: G.seafoam, to: G.glacier },
      name: 'Омск → Анапа',
      role: 'Поезд + автобус',
      chip: 'Без перелётов',
    },
    {
      quote: 'Поезд до Петербурга, ночной поезд на север и попутка до Териберки. Последний участок, где автобусы ходят редко, закрывает водитель.',
      av: { initials: 'КМ', from: G.butter, to: G.lilac },
      name: 'Казань → Мурманск',
      role: 'Поезд + поезд + попутка',
      chip: 'Две пересадки',
    },
  ],
};

export const pricing = {
  eyebrow: 'Тарифы',
  title: 'Поиск бесплатный. Всегда.',
  sub: 'За билеты вы платите перевозчику. Дополнительные функции — по желанию.',
  monthly: 'Помесячно',
  yearly: 'На год',
  save: 'Экономия 20%',
  plans: [
    {
      name: 'Поиск',
      desc: 'Всё, чтобы найти маршрут и доехать.',
      monthly: { price: '0 ₽', sub: 'Бесплатно навсегда' },
      yearly: { price: '0 ₽', sub: 'Бесплатно навсегда' },
      perMonth: false,
      cta: { label: 'Найти маршрут', href: SEARCH_URL },
      features: ['Все 4 вида транспорта', 'Пересадки через крупные города', 'Сортировка и фильтры', 'Избранное в личном кабинете', 'Работает с VPN и без', 'Без регистрации'],
    },
    {
      name: 'Плюс',
      desc: 'Для тех, кто ездит часто и ловит цены.',
      monthly: { price: '199 ₽', sub: 'Списание раз в месяц' },
      yearly: { price: '159 ₽', sub: '1 908 ₽ за год' },
      perMonth: true,
      featured: 'Скоро',
      cta: { label: 'Узнать о запуске', href: '#faq' },
      features: ['Всё из тарифа «Поиск»', 'Слежение за ценой маршрута', 'Уведомления в Telegram', 'Поиск сразу на несколько дат', 'Без рекламы', 'Ранний доступ к новым функциям'],
    },
    {
      name: 'Для бизнеса',
      desc: 'Для турклубов, вузов и командировок.',
      monthly: { price: 'По запросу', sub: 'Договор на год' },
      yearly: { price: 'По запросу', sub: 'Договор на год' },
      perMonth: false,
      cta: { label: 'Обсудить', href: '#faq' },
      features: ['Виджет «Как добраться» для сайта', 'Маршруты для группы', 'Поиск для командировок', 'Выгрузка маршрутов', 'Свой поддомен', 'Персональная поддержка'],
    },
  ],
  footnote: 'Тарифы «Плюс» и «Для бизнеса» готовятся к запуску, цены предварительные.',
};

export const faq = {
  title: 'Вопросы и ответы.',
  text: 'Не нашли ответ? Загляните в',
  link: { label: 'политику конфиденциальности', href: '/privacy/' },
  items: [
    {
      q: 'Сколько стоит поиск?',
      a: `Поиск бесплатный. Билеты вы покупаете у перевозчика или продавца билетов по ссылке из маршрута — ${BRAND} не добавляет наценку.`,
    },
    {
      q: 'Откуда берутся расписания и цены?',
      a: 'Расписания поездов, самолётов и автобусов — из Яндекс Расписаний, цены на авиабилеты — от партнёров по продаже билетов. Перед покупкой проверьте время и наличие мест у перевозчика.',
    },
    {
      q: 'Работает ли сайт с VPN?',
      a: `Да. У ${BRAND} три сервера поиска, и сайт сам выбирает тот, что быстрее отвечает именно вам, — с VPN и без.`,
    },
    {
      q: 'Зачем регистрироваться?',
      a: 'Искать можно без аккаунта. Регистрация нужна, чтобы сохранять маршруты в избранное и открывать их на любом устройстве.',
    },
    {
      q: 'Как защищены мои данные?',
      a: 'Почта хранится зашифрованной (AES-256), пароль — только в виде необратимого хеша, данные аккаунтов — на серверах в России. Аккаунт можно удалить в личном кабинете.',
    },
  ],
};

export const finalCta = {
  title: 'Следующая поездка — без десятка вкладок.',
  sub: `Укажите, откуда и куда, — ${BRAND} соберёт маршрут из всех видов транспорта за пару секунд.`,
  primary: { label: 'Найти маршрут', href: SEARCH_URL },
  secondary: { label: 'Вопросы', href: '#faq' },
  small: 'Бесплатно · Без регистрации · С VPN и без',
  chipA: 'Найдено 47 маршрутов',
  chipB: 'Томск → Сочи · 1 д 7 ч',
};

export const footer = {
  about: `${BRAND} — ${PRODUCT} для ${AUDIENCE}.`,
  status: 'Работает с VPN и без',
  address: 'doedu-russia.ru',
  columns: [
    {
      title: 'Продукт',
      links: [
        { label: 'Поиск маршрутов', href: SEARCH_URL },
        { label: 'Сравнение', href: '#product' },
        { label: 'Цены', href: '#product' },
        { label: 'Избранное', href: '#product' },
        { label: 'Транспорт', href: '#platform' },
        { label: 'Тарифы', href: '#pricing' },
      ],
    },
    {
      title: 'Проект',
      links: [
        { label: 'О Доеду', href: '#top' },
        { label: 'Примеры маршрутов', href: '#stories' },
        { label: 'Для бизнеса', href: '#pricing', chip: 'Скоро' },
        { label: 'Вопросы', href: '#faq' },
      ],
    },
    {
      title: 'Ресурсы',
      links: [
        { label: 'Популярные направления', href: '/routes/' },
        { label: 'Поиск по ссылке', href: '#platform' },
        { label: 'Личный кабинет', href: SEARCH_URL },
      ],
    },
    {
      title: 'Документы',
      links: [
        { label: 'Конфиденциальность', href: '/privacy/' },
        { label: 'Безопасность', href: '#platform' },
      ],
    },
  ] as { title: string; links: { label: string; href: string; chip?: string }[] }[],
  copyright: `© ${BRAND}. Все права защищены.`,
};
