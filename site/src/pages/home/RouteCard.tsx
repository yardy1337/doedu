import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Bus, ChevronDown, Footprints, Heart, Plane, TrainFront } from 'lucide-react';
import type { Mode, Route, SearchQuery, TripLeg, TransitLeg } from '../../lib/types';
import { clock, duration, money, plural, price, shortDate } from '../../lib/format';
import { favId, useAccount } from '../../lib/account';
import { useToast } from '../../components/Toast';
import { href } from '../../lib/paths';

export const MODE: Record<Mode, { label: string; Icon: typeof Plane; tint: string }> = {
  air: { label: 'Самолёт', Icon: Plane, tint: 'bg-sky-soft text-sky' },
  train: { label: 'Поезд', Icon: TrainFront, tint: 'bg-clay-soft text-clay' },
  bus: { label: 'Автобус', Icon: Bus, tint: 'bg-[#E4ECEF] text-[#2F5F73] dark:bg-ice/15 dark:text-ice' },
};
export type Badge = 'optimal' | 'fastest' | 'cheapest';
const BADGE: Record<Badge, string> = { optimal: 'Оптимальный', fastest: 'Самый быстрый', cheapest: 'Самый дешёвый' };

function Trip({ l }: { l: TripLeg }) {
  const m = MODE[l.transportType];
  return (
    <li className="relative grid grid-cols-[56px_1fr] gap-3 py-3">
      <div className="text-right">
        <p className="num font-head text-[16px] font-bold text-night">{clock(l.departure)}</p>
        <p className="text-[11.5px] text-dim">{shortDate(l.departure)}</p>
      </div>
      <div className="min-w-0 rounded-xl2 bg-haze/70 p-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-bold ${m.tint}`}><m.Icon size={13} />{m.label}</span>
          {l.service && <span className="font-semibold text-night">{l.service}</span>}
          {l.operator && <span className="text-dim">{l.operator}</span>}
          <span className="text-dim">· {duration(l.duration)} в пути</span>
        </div>
        <p className="mt-1.5 text-[14px] text-night">
          {l.from.title} <span className="text-dim">→</span> {l.to.title}
          <span className="num ml-2 text-dim">прибытие {clock(l.arrival)}, {shortDate(l.arrival)}</span>
        </p>
        {l.fares && l.fares.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {l.fares.map((f) => (
              <span key={f.type} className="num rounded-md bg-card px-2 py-0.5 text-[12px] text-text ring-1 ring-rule">{f.type} <b className="text-night">от {money(f.price)}</b></span>
            ))}
          </div>
        )}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="num text-[14px] font-bold text-night">
            {l.price != null ? `${l.priceApprox || l.priceEstimated ? '≈ ' : ''}${money(l.price)}` : 'Цена у перевозчика'}
            {l.priceEstimated && <span className="ml-1 text-[11.5px] font-normal text-dim">оценка</span>}
          </span>
          <a href={l.buyUrl} target="_blank" rel="noopener noreferrer sponsored" onClick={(e) => e.stopPropagation()}
            className="btn h-9 bg-card px-3.5 text-[13px] text-night ring-1 ring-rule hover:bg-night hover:text-paper">
            {l.buyLabel ?? (l.transportType === 'air' ? 'Купить на Aviasales' : 'Билеты и расписание')}<ArrowUpRight size={14} />
          </a>
        </div>
        {l.adLabel && <p className="mt-1.5 text-right text-[10.5px] text-dim">{l.adLabel}</p>}
      </div>
    </li>
  );
}

function Transit({ l }: { l: TransitLeg }) {
  return (
    <li className="grid grid-cols-[56px_1fr] gap-3 py-1">
      <div className="flex justify-end"><span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-dim/50 text-dim"><Footprints size={13} /></span></div>
      <p className="self-center text-[12.5px] text-dim">
        <span className="font-semibold text-text">{l.operator ?? 'Переезд по городу'}</span> · {l.from.title} → {l.to.title}
        {(l.duration != null || l.price != null) && (
          <span className="num"> · {[l.duration != null && duration(l.duration), l.price != null && `${l.priceEstimated ? '≈ ' : ''}${money(l.price)}`].filter(Boolean).join(' · ')}</span>
        )}
      </p>
    </li>
  );
}

export function RouteCard({ r, badges, search, delay = 0 }: { r: Route; badges: Badge[]; search: SearchQuery; delay?: number }) {
  const [open, setOpen] = useState(false);
  const { user, isFavorite, toggleFavorite } = useAccount();
  const toast = useToast();
  const trips = r.legs.filter((l): l is TripLeg => l.kind === 'trip');
  const via = trips.slice(0, -1).map((l) => l.to.city || l.to.title);
  const fav = isFavorite(favId(r));
  const onFav = async () => {
    if (!user) {
      toast('Войдите, чтобы сохранять маршруты');
      setTimeout(() => (location.href = href('account/')), 900);
      return;
    }
    try {
      toast((await toggleFavorite(r, search)) === 'added' ? 'Маршрут добавлен в избранное' : 'Убрано из избранного');
    } catch {
      toast('Не получилось. Попробуйте ещё раз.');
    }
  };
  return (
    <motion.article layout="position" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay }}
      className={`card overflow-hidden transition-shadow hover:shadow-float ${badges.length ? 'ring-sky/30' : ''}`}>
      <div className="p-4 sm:p-5">
        {badges.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {badges.map((b) => <span key={b} className="rounded-full bg-sky-soft px-2.5 py-1 text-[12px] font-bold text-sky">{BADGE[b]}</span>)}
          </div>
        )}
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2.5">
              <span className="num font-head text-[24px] font-extrabold tracking-[-0.02em] text-night">{clock(r.departure)}</span>
              <span className="h-px w-8 bg-rule sm:w-14" aria-hidden />
              <span className="num font-head text-[24px] font-extrabold tracking-[-0.02em] text-night">{clock(r.arrival)}</span>
              {r.arrival.slice(0, 10) !== r.departure.slice(0, 10) && <span className="text-[12px] font-semibold text-dim">{shortDate(r.arrival)}</span>}
            </div>
            <p className="mt-1 text-[13.5px] text-dim">
              {duration(r.duration)} в пути · {r.transfers === 0 ? 'без пересадок' : `${r.transfers} ${plural(r.transfers, 'пересадка', 'пересадки', 'пересадок')}`}
              {via.length > 0 && ` через ${via.join(', ')}`}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {trips.map((l) => {
                const m = MODE[l.transportType];
                return <span key={l.id} title={m.label} className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-bold ${m.tint}`}><m.Icon size={13} />{m.label}</span>;
              })}
            </div>
          </div>
          <div className="text-right">
            <p className="num font-head text-[22px] font-extrabold text-night">{price(r.price, r.priceStatus)}</p>
            <p className="text-[11.5px] text-dim">{r.priceStatus === 'exact' ? 'за весь путь' : r.priceStatus === 'none' ? 'цена у перевозчиков' : 'ориентировочно'}</p>
            <button type="button" onClick={onFav} aria-pressed={fav} aria-label={fav ? 'Убрать из избранного' : 'Добавить в избранное'}
              className={`mt-2 inline-flex h-9 w-9 items-center justify-center rounded-full ring-1 transition ${fav ? 'bg-rose/25 text-clay ring-rose' : 'bg-card text-dim ring-rule hover:text-night'}`}>
              <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="flex w-full items-center justify-center gap-1.5 border-t border-rule bg-haze/40 py-2.5 text-[13px] font-semibold text-text hover:text-night">
        {open ? 'Свернуть' : 'Подробнее и билеты'}
        <ChevronDown size={15} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.28 }} className="overflow-hidden">
            <ol className="px-3 pb-3 sm:px-5">
              {r.legs.map((l) => (l.kind === 'trip' ? <Trip key={l.id} l={l} /> : <Transit key={l.id} l={l} />))}
            </ol>
            {trips.length > 1 && <p className="px-5 pb-4 text-[12.5px] text-dim">Билеты на каждый участок покупаются отдельно.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
