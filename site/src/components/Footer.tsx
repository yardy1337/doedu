import { Logo } from './Logo';
import { href } from '../lib/paths';

const COLS = [
  { title: 'Сервис', links: [['Поиск маршрутов', '#search'], ['Как это работает', '#how'], ['Вопросы и ответы', '#faq'], ['Личный кабинет', 'account/']] },
  { title: 'Направления', links: [['Все направления', 'routes/'], ['Москва — Санкт-Петербург', 'routes/moskva-sankt-peterburg/'], ['Москва — Казань', 'routes/moskva-kazan/'], ['Новосибирск — Москва', 'routes/novosibirsk-moskva/']] },
  { title: 'Документы', links: [['Политика конфиденциальности', 'privacy/'], ['Условия использования', 'terms/']] },
];

export function Footer() {
  const to = (p: string) => (p.startsWith('#') ? href('') + p : href(p));
  return (
    <footer className="border-t border-rule bg-paper/80 backdrop-blur-md pb-10 pt-16">
      <div className="mx-auto max-w-page px-5">
        <div className="grid gap-10 md:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div className="max-w-[320px]">
            <Logo />
            <p className="mt-4 text-[14.5px] leading-relaxed text-text">
              Поиск маршрутов по России: самолёты, поезда, автобусы и попутки в одной поездке — с пересадками, если прямого рейса нет.
            </p>
            <p className="mt-4">Данные предоставлены сервисом <a className="underline" href="https://rasp.yandex.ru/" rel="noreferrer">Яндекс.Расписания</a></p>
          </div>
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-night">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([label, p]) => (
                  <li key={label}><a href={to(p)} className="text-[14.5px] text-text transition-colors hover:text-night">{label}</a></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 border-t border-rule pt-6 text-[13px] text-dim">© {new Date().getFullYear()} Доеду</div>
      </div>
    </footer>
  );
}
