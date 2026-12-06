import type { PriceStatus } from './types';

const rub = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
export const money = (n: number) => `${rub.format(Math.round(n))} ₽`;
export function price(n: number | null, status: PriceStatus = 'exact') {
  if (n == null || status === 'none') return '—';
  if (status === 'partial') return `от ${money(n)}`;
  if (status === 'approx' || status === 'estimate') return `≈ ${money(n)}`;
  return money(n);
}
export function duration(min: number) {
  const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  return [d && `${d} д`, h && `${h} ч`, !d && m && `${m} мин`].filter(Boolean).join(' ') || '0 мин';
}
// Время в ISO уже местное для станции: берём часы и дату из строки, без пересчёта в часовой пояс браузера
export const clock = (iso: string) => iso.slice(11, 16);
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
export const shortDate = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
export const plural = (n: number, one: string, few: string, many: string) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const dayPart = (iso: string) => {
  const h = Number(iso.slice(11, 13));
  return h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'day' : 'evening';
};
