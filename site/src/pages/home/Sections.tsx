import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Clock3, Globe2, Heart, Lock, Plus, Route as RouteIcon, ShieldCheck, Wallet } from 'lucide-react';
import { href } from '../../lib/paths';

const appear = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.6, ease: [0.2, 0.9, 0.3, 1] as const } };

const STEPS = [
  { n: '1', title: 'Скажите, откуда и куда', text: 'Любые города России — даже если между ними нет ни рейса, ни поезда.' },
  { n: '2', title: 'Сравните готовые варианты', text: 'Доеду соберёт путь из самолётов, поездов и автобусов, проверит пересадки и отметит лучший по цене, времени и балансу.' },
  { n: '3', title: 'Купите билеты у перевозчика', text: 'Кнопка у каждого участка ведёт к продавцу билетов. Поиск бесплатный, наценки нет.' },
];
export function How() {
  return (
    <section id="how" className="py-20 md:py-28">
      <div className="mx-auto max-w-page px-5">
        <motion.div {...appear} className="max-w-[640px]">
          <p className="kicker">Как это работает</p>
          <h2 className="h2 mt-3">Три шага вместо десятка вкладок.</h2>
        </motion.div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div key={s.n} {...appear} transition={{ ...appear.transition, delay: i * 0.08 }} className="card relative overflow-hidden p-7">
              <span className="font-head text-[64px] font-extrabold leading-none text-transparent [-webkit-text-stroke:1.5px_#D6CBB3]">{s.n}</span>
              <h3 className="mt-4 font-head text-[20px] font-bold text-night">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-text">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const PERKS = [
  { Icon: RouteIcon, title: 'Пересадки, на которые успеваете', text: 'Если прямого пути нет, маршрут строится через крупные города с запасом времени на каждую стыковку и переезд между вокзалами.', wide: true, tone: 'from-peach/40 to-rose/30' },
  { Icon: Wallet, title: 'Цены без наценки', text: 'Цены перевозчиков и партнёров. Где точной цены нет — честно пишем «≈» или «оценка».', tone: 'from-sand/50 to-peach/30' },
  { Icon: Globe2, title: 'С VPN и без', text: 'Три сервера поиска: сайт сам выбирает тот, что быстрее отвечает именно вам.', tone: 'from-ice/50 to-lavender/30' },
  { Icon: Heart, title: 'Избранное везде', text: 'Сохраните маршрут — он откроется на телефоне и компьютере.', tone: 'from-rose/40 to-lavender/30' },
  { Icon: Clock3, title: 'Фильтры по делу', text: 'Без ночных отправлений, без пересадок, по цене и времени в пути.', tone: 'from-mint/50 to-ice/30' },
];
export function Perks() {
  return (
    <section className="pb-20 md:pb-28">
      <div className="mx-auto max-w-page px-5">
        <motion.div {...appear} className="max-w-[640px]">
          <p className="kicker">Почему Доеду</p>
          <h2 className="h2 mt-3">Путь целиком, а не билет до полпути.</h2>
        </motion.div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {PERKS.map((p, i) => (
            <motion.div key={p.title} {...appear} transition={{ ...appear.transition, delay: i * 0.06 }}
              className={`card bg-gradient-to-br p-7 ${p.tone} ${p.wide ? 'md:col-span-2' : ''}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card text-night shadow-soft"><p.Icon size={20} /></span>
              <h3 className="mt-5 font-head text-[20px] font-bold text-night">{p.title}</h3>
              <p className="mt-2 max-w-[520px] text-[15px] leading-relaxed text-text">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export type Direction = { slug: string; from: string; to: string };
export function Directions({ items }: { items: Direction[] }) {
  return (
    <section id="directions" className="bg-paper/45 py-20 md:py-28">
      <div className="mx-auto max-w-page px-5">
        <motion.div {...appear} className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[640px]">
            <p className="kicker">Направления</p>
            <h2 className="h2 mt-3">Популярные маршруты по России.</h2>
          </div>
          <a href={href('routes/')} className="btn-line h-11 px-5 text-[14.5px]">Все направления <ArrowRight size={16} /></a>
        </motion.div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((d) => (
            <a key={d.slug} href={href(`routes/${d.slug}/`)} className="group card flex items-center justify-between gap-3 px-5 py-4 transition hover:-translate-y-0.5 hover:shadow-float">
              <span className="font-head text-[16.5px] font-bold text-night">{d.from} <span className="text-dim">→</span> {d.to}</span>
              <ArrowRight size={17} className="shrink-0 text-dim transition group-hover:translate-x-1 group-hover:text-night" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Trust() {
  const chips = ['Почта зашифрована (AES-256)', 'Пароль хранится только хешем', 'Данные аккаунтов в России', 'Защита от подбора пароля', 'Искать можно без регистрации'];
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto grid max-w-page items-center gap-10 px-5 md:grid-cols-2">
        <motion.div {...appear}>
          <p className="kicker">Безопасность</p>
          <h2 className="h2 mt-3">Аккаунт под защитой. А можно и без него.</h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-text">Регистрация нужна только для избранного. Аккаунт удаляется в один клик вместе со всеми данными.</p>
        </motion.div>
        <motion.ul {...appear} className="grid gap-2.5 sm:grid-cols-2">
          {chips.map((c) => (
            <li key={c} className="card flex items-center gap-2.5 px-4 py-3 text-[14.5px] font-medium text-night">
              {c.startsWith('Искать') ? <Lock size={17} className="shrink-0 text-sky" /> : <ShieldCheck size={17} className="shrink-0 text-go" />}{c}
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

const QA = [
  ['Сколько стоит поиск?', 'Нисколько. Билеты вы покупаете у перевозчика или продавца билетов по ссылке из маршрута — Доеду ничего не добавляет к цене.'],
  ['Откуда расписания и цены?', 'Расписания поездов, самолётов и автобусов — из Яндекс Расписаний, цены авиабилетов — от партнёров Travelpayouts, цены поездов — от Туту.ру. Перед покупкой сверьте время и наличие мест у продавца.'],
  ['А попутки?', 'Для попуток показываем ссылку на поездки BlaBlaCar по вашему направлению — договариваетесь с водителем напрямую.'],
  ['Работает ли сайт с VPN?', 'Да. Поиск идёт через три сервера, и сайт сам выбирает самый быстрый для вас — с VPN и без.'],
  ['Зачем регистрироваться?', 'Только чтобы сохранять маршруты в избранное и открывать их с любого устройства. Искать можно без аккаунта.'],
];
export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="pb-20 md:pb-28">
      <div className="mx-auto grid max-w-page gap-10 px-5 md:grid-cols-[1fr_1.6fr]">
        <motion.div {...appear}>
          <p className="kicker">Вопросы</p>
          <h2 className="h2 mt-3">Коротко о главном.</h2>
          <p className="mt-4 text-[15.5px] text-text">Подробнее о данных — в <a href={href('privacy/')} className="font-semibold text-sky hover:underline">политике конфиденциальности</a>.</p>
        </motion.div>
        <div className="divide-y divide-rule border-y border-rule">
          {QA.map(([q, a], i) => (
            <div key={q}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`qa-${i}`} onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left font-head text-[18px] font-bold text-night">
                  {q}<Plus size={20} className={`shrink-0 text-dim transition-transform ${open === i ? 'rotate-45' : ''}`} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div id={`qa-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <p className="max-w-[620px] pb-5 text-[15.5px] leading-relaxed text-text">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="px-5 pb-20">
      <motion.div {...appear} data-galaxy="calm" className="relative mx-auto flex min-h-[380px] max-w-page items-center justify-center overflow-hidden rounded-big bg-[#061210] text-center">
        <div className="relative z-[2] px-6 py-14">
          <h2 className="mx-auto max-w-[680px] font-head text-[clamp(32px,4.4vw,56px)] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#FFF7EA] [text-shadow:0_2px_24px_rgba(6,18,16,.8)]">Куда поедем в этот раз?</h2>
          <p className="mx-auto mt-4 max-w-[460px] text-[16.5px] text-[#D9D2C3] [text-shadow:0_1px_14px_rgba(6,18,16,.95)]">Маршрут из всех видов транспорта — за пару секунд.</p>
          <a href="#search" className="btn mt-7 h-12 bg-paper px-6 text-[15.5px] text-night hover:bg-white">Найти маршрут <ArrowRight size={17} /></a>
        </div>
      </motion.div>
    </section>
  );
}
