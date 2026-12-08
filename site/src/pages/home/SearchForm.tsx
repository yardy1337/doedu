import { useState, type FormEvent } from 'react';
import { ArrowLeftRight, CalendarDays, LoaderCircle, Search } from 'lucide-react';
import { CityField } from './CityField';
import { loadCities, resolveCity } from '../../lib/cities';
import { today } from '../../lib/format';

export type FormValue = { from: string; to: string; date: string; fromCode?: string; toCode?: string };
export const POPULAR: [string, string][] = [
  ['Москва', 'Санкт-Петербург'], ['Москва', 'Казань'], ['Новосибирск', 'Москва'], ['Екатеринбург', 'Сочи'], ['Москва', 'Калининград'],
];

type Props = { value: FormValue; onChange: (v: FormValue) => void; onSubmit: (v: FormValue & { fromCode: string; toCode: string }) => void; busy: boolean };

export function SearchForm({ value: v, onChange, onSubmit, busy }: Props) {
  const [errs, setErrs] = useState<{ from?: string; to?: string; date?: string }>({});
  const submit = async (e?: FormEvent, next = v) => {
    e?.preventDefault();
    await loadCities();
    const f = next.fromCode ? { code: next.fromCode } : resolveCity(next.from);
    const t = next.toCode ? { code: next.toCode } : resolveCity(next.to);
    const er: typeof errs = {};
    if (!next.from.trim()) er.from = 'Укажите город';
    else if (!f) er.from = 'Не нашли такой город — выберите из списка';
    if (!next.to.trim()) er.to = 'Укажите город';
    else if (!t) er.to = 'Не нашли такой город — выберите из списка';
    else if (f && f.code === t.code) er.to = 'Совпадает с пунктом отправления';
    if (!next.date) er.date = 'Выберите дату';
    setErrs(er);
    if (Object.keys(er).length || !f || !t) return;
    onSubmit({ ...next, fromCode: f.code, toCode: t.code });
  };
  return (
    <form onSubmit={submit} noValidate aria-label="Поиск маршрута" className="glass rounded-big p-3 sm:p-4">
      <div className="grid gap-2.5 lg:grid-cols-[1fr_auto_1fr_200px_auto] lg:items-start">
        <CityField label="Откуда" value={v.from} error={errs.from} onChange={(from, fromCode) => onChange({ ...v, from, fromCode })} />
        <button type="button" aria-label="Поменять местами"
          onClick={() => onChange({ ...v, from: v.to, to: v.from, fromCode: v.toCode, toCode: v.fromCode })}
          className="mx-auto -my-4 z-10 flex h-10 w-10 rotate-90 items-center justify-center rounded-full bg-card text-night shadow-soft ring-1 ring-rule transition hover:bg-night hover:text-white lg:my-3 lg:rotate-0">
          <ArrowLeftRight size={17} />
        </button>
        <CityField label="Куда" value={v.to} error={errs.to} onChange={(to, toCode) => onChange({ ...v, to, toCode })} />
        <div className="relative min-w-0">
          <label htmlFor="date" className="absolute left-11 top-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-dim">Когда</label>
          <CalendarDays size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dim" />
          <input id="date" type="date" min={today()} value={v.date} onChange={(e) => onChange({ ...v, date: e.target.value })}
            className="date-input h-[64px] w-full rounded-xl2 border border-rule bg-card pl-11 pr-3 pt-4 text-[16px] font-semibold text-night outline-none focus:border-sky focus:ring-4 focus:ring-sky/15" />
          {errs.date && <p className="mt-1 text-[12.5px] font-medium text-stop">{errs.date}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-dark h-[64px] px-7 text-[16px]">
          {busy ? <LoaderCircle size={19} className="animate-[spin_1s_linear_infinite]" /> : <Search size={19} />}
          Найти
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 px-1">
        <span className="mr-1 text-[12.5px] font-medium text-dim">Часто ищут:</span>
        {POPULAR.map(([a, b]) => (
          <button key={a + b} type="button" onClick={() => { const n = { ...v, from: a, to: b, fromCode: undefined, toCode: undefined }; onChange(n); void submit(undefined, n); }}
            className="rounded-full bg-white/70 px-3 py-1.5 text-[12.5px] font-semibold text-text ring-1 ring-rule transition hover:text-night hover:ring-night/30">
            {a} → {b}
          </button>
        ))}
      </div>
    </form>
  );
}
