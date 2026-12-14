import { useMemo, useState } from 'react';
import { AlertCircle, Car, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { Mode, Route, SearchQuery, SearchResult } from '../../lib/types';
import { dayPart, duration, money, plural } from '../../lib/format';
import { MODE, RouteCard, type Badge } from './RouteCard';

type Sort = 'optimal' | 'fastest' | 'cheapest';
type Part = 'morning' | 'day' | 'evening' | 'night';
const PARTS: [Part, string][] = [['morning', 'Утро'], ['day', 'День'], ['evening', 'Вечер'], ['night', 'Ночь']];

const cost = (r: Route) => r.price ?? Infinity;
function sorted(list: Route[], by: Sort) {
  if (!list.length) return list;
  const prices = list.map((r) => r.price).filter((p): p is number => p != null);
  const minD = Math.min(...list.map((r) => r.duration));
  const minP = prices.length ? Math.min(...prices) : 1;
  const maxP = prices.length ? Math.max(...prices) : 1;
  // баланс времени и цены, небольшой штраф за каждую пересадку
  const score = (r: Route) => 0.55 * (r.duration / minD) + 0.45 * ((r.price ?? maxP) / minP) + 0.06 * r.transfers;
  const cmp: Record<Sort, (a: Route, b: Route) => number> = {
    fastest: (a, b) => a.duration - b.duration || cost(a) - cost(b),
    cheapest: (a, b) => cost(a) - cost(b) || a.duration - b.duration,
    optimal: (a, b) => score(a) - score(b),
  };
  return [...list].sort(cmp[by]);
}

type Filters = { modes: Record<Mode, boolean>; maxPrice: number; maxDuration: number; direct: boolean; parts: Record<Part, boolean> };

export function Results({ data, search }: { data: SearchResult; search: SearchQuery }) {
  const routes = data.routes;
  const limits = useMemo(() => {
    const p = routes.map((r) => r.price).filter((x): x is number => x != null);
    return { price: p.length ? Math.ceil(Math.max(...p) / 500) * 500 : 0, dur: routes.length ? Math.max(...routes.map((r) => r.duration)) : 0 };
  }, [routes]);
  const fresh = (): Filters => ({
    modes: { air: true, train: true, bus: true }, maxPrice: limits.price, maxDuration: limits.dur, direct: false,
    parts: { morning: true, day: true, evening: true, night: true },
  });
  const [f, setF] = useState<Filters>(fresh);
  const [sort, setSort] = useState<Sort>('optimal');
  const [showFilters, setShowFilters] = useState(false);
  const present = useMemo(() => (['air', 'train', 'bus'] as Mode[]).filter((m) => routes.some((r) => r.modes.includes(m))), [routes]);

  const visible = useMemo(
    () => sorted(routes.filter((r) =>
      r.modes.every((m) => f.modes[m]) && (r.price == null || r.price <= f.maxPrice) && r.duration <= f.maxDuration &&
      (!f.direct || r.transfers === 0) && f.parts[dayPart(r.departure) as Part]), sort),
    [routes, f, sort],
  );
  const badges = useMemo(() => {
    const b = new Map<string, Badge[]>();
    const add = (r: Route | undefined, x: Badge) => r && b.set(r.id, [...(b.get(r.id) ?? []), x]);
    add(sorted(routes, 'optimal')[0], 'optimal');
    add(sorted(routes, 'fastest')[0], 'fastest');
    const c = sorted(routes, 'cheapest')[0];
    if (c?.price != null) add(c, 'cheapest');
    return b;
  }, [routes]);
  const changed = JSON.stringify(f) !== JSON.stringify(fresh());

  const filterPanel = (
    <div className="space-y-6">
      <fieldset>
        <legend className="label">Транспорт</legend>
        <div className="flex flex-wrap gap-1.5">
          {present.map((m) => {
            const { Icon, label } = MODE[m];
            const on = f.modes[m];
            return (
              <button key={m} type="button" aria-pressed={on} onClick={() => setF({ ...f, modes: { ...f.modes, [m]: !on } })}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold ring-1 transition ${on ? 'bg-night text-paper ring-night' : 'bg-card text-dim ring-rule'}`}>
                <Icon size={14} />{label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="flex items-center gap-2.5 text-[14px] font-medium text-night">
        <input type="checkbox" checked={f.direct} onChange={(e) => setF({ ...f, direct: e.target.checked })} className="h-[18px] w-[18px] accent-sky" />
        Без пересадок
      </label>
      {limits.price > 0 && (
        <div>
          <label htmlFor="f-price" className="label flex justify-between">Цена до <span className="num font-normal text-dim">{money(f.maxPrice)}</span></label>
          <input id="f-price" type="range" min={0} max={limits.price} step={500} value={f.maxPrice} onChange={(e) => setF({ ...f, maxPrice: +e.target.value })} className="w-full accent-sky" />
        </div>
      )}
      {limits.dur > 0 && (
        <div>
          <label htmlFor="f-dur" className="label flex justify-between">В пути до <span className="num font-normal text-dim">{duration(f.maxDuration)}</span></label>
          <input id="f-dur" type="range" min={60} max={limits.dur} step={30} value={f.maxDuration} onChange={(e) => setF({ ...f, maxDuration: +e.target.value })} className="w-full accent-sky" />
        </div>
      )}
      <fieldset>
        <legend className="label">Отправление</legend>
        <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-2">
          {PARTS.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={f.parts[k]} onClick={() => setF({ ...f, parts: { ...f.parts, [k]: !f.parts[k] } })}
              className={`h-9 rounded-xl text-[13px] font-semibold ring-1 ${f.parts[k] ? 'bg-sky-soft text-sky ring-sky/30' : 'bg-card text-dim ring-rule'}`}>{label}</button>
          ))}
        </div>
      </fieldset>
      <p className="text-[12px] leading-relaxed text-dim">Маршруты без известной цены фильтр цены не скрывает. Переезды между вокзалами учитываются всегда.</p>
      {changed && <button type="button" onClick={() => setF(fresh())} className="btn-line h-9 px-4 text-[13px]"><RotateCcw size={14} />Сбросить фильтры</button>}
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="card sticky top-24 p-5">{filterPanel}</div>
      </aside>
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-head text-[24px] font-extrabold tracking-[-0.02em] text-night">{data.meta.from.title} → {data.meta.to.title}</h2>
            <p className="text-[13.5px] text-dim">
              {visible.length} из {routes.length} {plural(routes.length, 'варианта', 'вариантов', 'вариантов')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div role="radiogroup" aria-label="Сортировка" className="flex rounded-full bg-card p-1 ring-1 ring-rule">
              {(['optimal', 'fastest', 'cheapest'] as Sort[]).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={sort === s} onClick={() => setSort(s)}
                  className={`h-8 rounded-full px-3 text-[13px] font-semibold ${sort === s ? 'bg-night text-paper' : 'text-text'}`}>
                  {{ optimal: 'Оптимально', fastest: 'Быстрее', cheapest: 'Дешевле' }[s]}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters} aria-label="Фильтры"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-card ring-1 ring-rule lg:hidden"><SlidersHorizontal size={17} /></button>
          </div>
        </div>
        {showFilters && <div className="card mb-4 p-5 lg:hidden">{filterPanel}</div>}
        {routes.length > 0 && (
          <div className="mb-4 space-y-2">
            <p className="text-sm text-text">
              {data.meta.calculatedAt && <>Расчёт от {new Date(data.meta.calculatedAt).toLocaleString('ru-RU')}. </>}
              Расписание может устареть. Цены ориентировочные.
              Проверьте стоимость, пересадки и наличие мест у продавца.
            </p>
            <p>Данные предоставлены сервисом <a className="underline" href="https://rasp.yandex.ru/" rel="noreferrer" target="_blank">Яндекс.Расписания</a></p>
            {data.meta.banner && <iframe title="Яндекс Расписания" src={data.meta.banner} referrerPolicy="no-referrer"
              sandbox="allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
              className="hidden h-[51px] w-[740px] min-[1100px]:block" />}
          </div>
        )}
        {data.meta.notice && (
          <p className="mb-4 flex gap-2 rounded-xl2 bg-warn-soft px-4 py-3 text-[14px] text-warn"><AlertCircle size={17} className="mt-0.5 shrink-0" />{data.meta.notice}</p>
        )}
        {data.meta.blablacarUrl && (
          <a href={data.meta.blablacarUrl} target="_blank" rel="noopener noreferrer"
            className="card mb-4 flex items-center gap-3 px-4 py-3 transition hover:shadow-float">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint/40 text-go"><Car size={18} /></span>
            <span className="text-[14px]"><b className="text-night">Попутчики BlaBlaCar</b> <span className="text-dim">· поездки {data.meta.from.title} → {data.meta.to.title} на сайте BlaBlaCar</span></span>
          </a>
        )}
        {routes.length === 0 ? (
          <Empty title="Маршрутов не нашлось" text="На эту дату нет подходящих стыковок. Попробуйте соседнюю дату." />
        ) : visible.length === 0 ? (
          <Empty title="Под фильтры ничего не подошло" text="Разрешите больше видов транспорта, поднимите лимит цены или времени в пути." action={<button type="button" onClick={() => setF(fresh())} className="btn-dark mt-4 h-10 px-5 text-[14px]">Сбросить фильтры</button>} />
        ) : (
          <div className="space-y-3">
            {visible.slice(0, 40).map((r, i) => <RouteCard key={r.id} r={r} badges={badges.get(r.id) ?? []} search={search} delay={Math.min(i, 8) * 0.04} />)}
          </div>
        )}
      </div>
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="card px-6 py-12 text-center">
      <p className="font-head text-[20px] font-bold text-night">{title}</p>
      <p className="mx-auto mt-2 max-w-[420px] text-[14.5px] text-dim">{text}</p>
      {action}
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Ищем маршруты">
      <p className="text-[14px] font-medium text-text">Комбинируем самолёты, поезда и автобусы…</p>
      {[0, 1, 2].map((i) => <div key={i} className="skeleton h-[148px] rounded-box" />)}
    </div>
  );
}
