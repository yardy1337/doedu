// ═════════════════════════════════════════════════════════════════════════════
// Поиск по Яндекс Расписаниям. Дополнительные стыковки и оценки рассчитывает Доеду.

import stationsData from '../../data/stations.json';
import { minConnection, pickHubs } from './hubs';
import type { Fare } from './tutu';

interface Env {
  YANDEX_KEY: string;
  TP_TOKEN?: string;
  TP_MARKER?: string;
  /** Общий секрет с функцией Yandex Cloud: ключи API берутся из кабинета основателя. */
  INTERNAL_SECRET?: string;
  /** Ключ Расписаний не работает — сообщить основателю. */
  onRaspError?: (text: string) => Promise<void>;
}

// Код станции Яндекса → [город, IATA аэропорта, IATA города, широта, долгота]
const STATIONS = stationsData as Record<string, [string, string | null, string | null, number | null, number | null]>;

const ALLOWED_ORIGINS = ['https://yardyproject.ru', 'https://doedu-russia.ru', 'https://www.doedu-russia.ru', 'http://localhost:5173', 'http://localhost:4173'];
const CACHE_TTL_MS = 30 * 60 * 1000;
const BOT_UA = /bot|crawl|spider|slurp|yandex(?!browser)|google(?!.*chrome)|bingpreview|headless|lighthouse|facebookexternalhit/i;
const cache = new Map<string, { exp: number; body: string }>();

// ─── Типы ответа (зеркало src/types.ts на фронтенде) ─────────────────────────

type TransportType = 'air' | 'train' | 'bus';

interface Station {
  code: string;
  title: string;
  city: string;
}

interface TripLeg {
  kind: 'trip';
  id: string;
  from: Station;
  to: Station;
  departure: string; // ISO со смещением местного времени
  arrival: string;
  duration: number; // минуты
  transportType: TransportType;
  operator: string;
  service: string;
  vehicle?: string;
  price: number | null;
  priceApprox: boolean;
  /** Цены нет ни у перевозчика, ни у партнёров — это оценка по расстоянию и средним тарифам. */
  priceEstimated?: boolean;
  buyUrl: string;
  /** Цены по классам вагонов (поезда, Туту.ру). */
  fares?: Fare[];
  /** Маркировка рекламы для партнёрской ссылки. */
  adLabel?: string;
  buyLabel?: string;
}

interface TransitLeg {
  kind: 'transit';
  id: string;
  city: string;
  from: Station;
  to: Station;
  /** Ориентировочная стоимость переезда городским транспортом. */
  price?: number;
  priceEstimated?: boolean;
}

type Leg = TripLeg | TransitLeg;

interface Route {
  id: string;
  legs: Leg[];
  departure: string;
  arrival: string;
  duration: number;
  price: number | null;
  priceStatus: 'exact' | 'approx' | 'estimate' | 'partial' | 'none';
  transfers: number;
  modes: TransportType[];
}

// ─── Яндекс Расписания (минимальные типы ответа) ─────────────────────────────

interface YStation {
  code: string;
  title: string;
  type?: string;
}
interface YThread {
  uid: string;
  number: string;
  title: string;
  transport_type: string;
  vehicle?: string | null;
  carrier?: { title: string; codes?: { iata?: string | null } } | null;
  transport_subtype?: { title?: string | null };
}
interface YLeg {
  thread: YThread;
  from: YStation;
  to: YStation;
  departure: string;
  arrival: string;
  duration: number;
  tickets_info?: { places?: { price?: { whole: number; cents: number }; currency?: string }[] } | null;
}
interface YTransfer {
  is_transfer: true;
  transfer_point?: YStation;
  transfer_from: YStation;
  transfer_to: YStation;
}
interface YSegment extends Partial<YLeg> {
  has_transfers?: boolean;
  departure_from?: YStation;
  arrival_to?: YStation;
  details?: (YLeg | YTransfer)[];
}
interface YResponse {
  search?: { from: YStation; to: YStation };
  segments?: YSegment[];
  pagination?: { total: number; limit: number; offset: number };
  error?: { text: string };
}

// ─── Утилиты ─────────────────────────────────────────────────────────────────

function json(body: unknown, status: number, origin: string | null, extra: Record<string, string> = {}): Response {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(origin), ...extra },
  });
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    return { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
  }
  return {};
}

const TRANSPORT: Record<string, TransportType | undefined> = { plane: 'air', train: 'train', suburban: 'train', bus: 'bus' };

function station(s: YStation | undefined, fallbackCity: string): Station {
  if (!s) return { code: '', title: fallbackCity, city: fallbackCity };
  const known = STATIONS[s.code];
  return { code: s.code, title: s.title, city: known?.[0] ?? (s.type === 'settlement' ? s.title : fallbackCity) };
}

const minutesBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 60000);

// ─── Сборка маршрутов ────────────────────────────────────────────────────────

function tripLeg(l: YLeg, from: Station, to: Station, searchDate: string, id: string): TripLeg | null {
  const transportType = TRANSPORT[l.thread.transport_type];
  if (!transportType) return null; // водный транспорт и вертолёты пока не показываем
  const places = l.tickets_info?.places ?? [];
  const rub = places.filter((p) => p.price && (!p.currency || p.currency === 'RUB')).map((p) => p.price!.whole + p.price!.cents / 100);
  const subtype = l.thread.transport_subtype?.title?.replace(/[«»]/g, '');
  const date = l.departure.slice(0, 10) || searchDate;
  return {
    kind: 'trip',
    id,
    from,
    to,
    departure: l.departure,
    arrival: l.arrival,
    duration: Math.round(l.duration / 60),
    transportType,
    operator: l.thread.carrier?.title ?? (transportType === 'bus' ? 'Автобус' : 'Перевозчик'),
    service: [l.thread.number, subtype].filter(Boolean).join(' · '),
    vehicle: l.thread.vehicle ?? undefined,
    price: rub.length ? Math.min(...rub) : null,
    priceApprox: true,
    // У автобусов от партнёров Яндекса страницы рейса часто нет (uid «empty_…») — ведём на поиск по участку
    buyUrl:
      transportType === 'bus' || l.thread.uid.startsWith('empty')
        ? `https://rasp.yandex.ru/search/${transportType === 'air' ? 'plane' : transportType}/?fromId=${from.code}&toId=${to.code}&when=${date}`
        : `https://rasp.yandex.ru/thread/${encodeURIComponent(l.thread.uid)}/?departure=${date}`,
  };
}

function buildRoutes(y: YResponse, date: string): Route[] {
  const fromCity = y.search?.from.title ?? '';
  const toCity = y.search?.to.title ?? '';
  const routes: Route[] = [];

  for (const seg of y.segments ?? []) {
    const legs: Leg[] = [];
    if (!seg.has_transfers && seg.thread) {
      const leg = tripLeg(seg as YLeg, station(seg.from, fromCity), station(seg.to, toCity), date, seg.thread.uid);
      if (leg) legs.push(leg);
    } else if (seg.details) {
      // В деталях стыковки у сегментов только города; станции берём из соседних пересадок
      let current = station(seg.departure_from, fromCity);
      let ok = true;
      seg.details.forEach((d, i) => {
        if ('is_transfer' in d) {
          const city = d.transfer_point?.title ?? STATIONS[d.transfer_from.code]?.[0] ?? '';
          const a = station(d.transfer_from, city);
          const b = station(d.transfer_to, city);
          if (a.code !== b.code) legs.push({ kind: 'transit', id: `t${i}-${a.code}-${b.code}`, city, from: a, to: b });
          current = b;
          return;
        }
        const next = seg.details!.slice(i + 1).find((x): x is YTransfer => 'is_transfer' in x);
        const to = next ? station(next.transfer_from, next.transfer_point?.title ?? '') : station(seg.arrival_to, toCity);
        const leg = tripLeg(d, current, to, date, `${d.thread.uid}-${i}`);
        if (!leg) ok = false;
        else legs.push(leg);
      });
      if (!ok) continue;
    }
    const trips = legs.filter((l): l is TripLeg => l.kind === 'trip');
    if (!trips.length) continue;
    routes.push({
      id: trips.map((t) => t.id).join('__'),
      legs,
      departure: trips[0].departure,
      arrival: trips[trips.length - 1].arrival,
      duration: minutesBetween(trips[0].departure, trips[trips.length - 1].arrival),
      price: null,
      priceStatus: 'none',
      transfers: trips.length - 1,
      modes: [...new Set(trips.map((t) => t.transportType))],
    });
  }
  return routes;
}

// ─── Оценка цены, когда данных нет ни у перевозчика, ни у партнёров ─────────
// Средние тарифы по России (2025–2026): ориентир, чтобы в выдаче не было пропусков.
// Такая цена помечается на сайте знаком «≈».

function km(a?: Station, b?: Station): number | null {
  const A = a && STATIONS[a.code];
  const B = b && STATIONS[b.code];
  if (!A?.[3] || !B?.[3]) return null;
  const p = Math.PI / 180;
  const [lat1, lon1, lat2, lon2] = [A[3]!, A[4]!, B[3]!, B[4]!];
  const h = 0.5 - Math.cos((lat2 - lat1) * p) / 2 + (Math.cos(lat1 * p) * Math.cos(lat2 * p) * (1 - Math.cos((lon2 - lon1) * p))) / 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const round = (v: number, step: number) => Math.max(step, Math.round(v / step) * step);

function estimateLeg(leg: TripLeg): number {
  const direct = km(leg.from, leg.to);
  const hours = leg.duration / 60;
  const suburban = /пригородн|экспресс|ласточка/i.test(leg.service) && leg.transportType === 'train' && hours < 4;
  switch (leg.transportType) {
    case 'air':
      // Эконом по России: ~2 500 ₽ + ~4 ₽ за км
      return round(2500 + 4 * (direct ?? hours * 650), 100);
    case 'bus':
      return round(2.6 * (direct ? direct * 1.25 : hours * 55), 10);
    default:
      if (suburban) return round(Math.max(60, 3 * (direct ? direct * 1.2 : hours * 45)), 10);
      // Плацкарт: ~1.7 ₽ за км пути по железной дороге
      return round(Math.max(300, 1.7 * (direct ? direct * 1.3 : hours * 60)), 10);
  }
}

function estimateTransit(t: TransitLeg): number {
  const air = (c: string) => STATIONS[c]?.[1] != null;
  const capital = /Москва|Санкт-Петербург/.test(t.city);
  if (air(t.from.code) || air(t.to.code)) return capital ? 550 : 250; // аэроэкспресс / автобус в аэропорт
  return capital ? 70 : 50; // метро или городской автобус
}

// Только тариф из расписания этого рейса или явно обозначенная оценка.
function attachPrices(routes: Route[]) {
  const allLegs = routes.flatMap((r) => r.legs);
  // ── Всё, что осталось без цены, — оценка ──
  for (const l of allLegs) {
    if (l.kind === 'trip' && l.price == null) {
      l.price = estimateLeg(l);
      l.priceApprox = true;
      l.priceEstimated = true;
    } else if (l.kind === 'transit' && l.price == null) {
      l.price = estimateTransit(l);
      l.priceEstimated = true;
    }
  }

  for (const r of routes) {
    const t = r.legs.filter((l): l is TripLeg => l.kind === 'trip');
    r.price = Math.round(r.legs.reduce((s, l) => s + (l.price ?? 0), 0));
    r.priceStatus = r.legs.some((l) => l.priceEstimated) ? 'estimate' : t.some((l) => l.priceApprox) ? 'approx' : 'exact';
  }
}

// Лимит ключа Яндекс Расписаний — 500 запросов в сутки, поэтому ответы кэшируем надолго
// и в общем кэше Cloudflare (Cache API), а не только в памяти одного экземпляра воркера.
const Y_CACHE_TTL_S = 12 * 3600;
const sharedCache = (): Cache | null => (typeof caches !== 'undefined' ? (caches as unknown as { default: Cache }).default : null);

async function yandexSearch(env: Env, from: string, to: string, date: string, transfers = true, maxPages = 2): Promise<YResponse> {
  const key = `y:${from}:${to}:${date}:${transfers}`;
  const hit = cache.get(key);
  if (hit && hit.exp > Date.now()) return JSON.parse(hit.body);
  const cacheReq = new Request(`https://cache.doedu.internal/${key}`);
  const shared = sharedCache();
  const sharedHit = shared ? await shared.match(cacheReq).catch(() => undefined) : undefined;
  if (sharedHit) {
    const body = await sharedHit.text();
    cache.set(key, { exp: Date.now() + Y_CACHE_TTL_S * 1000, body });
    return JSON.parse(body);
  }
  const all: YSegment[] = [];
  let first: YResponse | null = null;
  for (let offset = 0, page = 0; page < maxPages; page++, offset += 100) {
    const url = new URL('https://api.rasp.yandex.net/v3.0/search/');
    url.search = new URLSearchParams({
      apikey: env.YANDEX_KEY,
      format: 'json',
      lang: 'ru_RU',
      from,
      to,
      date,
      transfers: String(transfers),
      limit: '100',
      offset: String(offset),
    }).toString();
    const res = await fetch(url);
    const data = (await res.json()) as YResponse;
    if (data.error) {
      if (page === 0) return data;
      break;
    }
    first ??= data;
    all.push(...(data.segments ?? []));
    const total = data.pagination?.total ?? 0;
    if (offset + 100 >= total) break;
  }
  const result = { ...(first ?? {}), segments: all };
  const body = JSON.stringify(result);
  cache.set(key, { exp: Date.now() + Y_CACHE_TTL_S * 1000, body });
  if (shared) {
    await shared
      .put(cacheReq, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${Y_CACHE_TTL_S}` } }))
      .catch(() => undefined);
  }
  return result;
}

/** Склеивает прямые рейсы А → узел и узел → Б в маршруты с пересадкой. */
async function hubRoutes(env: Env, from: string, to: string, date: string): Promise<Route[]> {
  // 2 узла × 2 запроса по одной странице — экономим лимит ключа (500 запросов в сутки)
  const hubs = pickHubs(from, to, 2);
  const out: Route[] = [];
  await Promise.all(
    hubs.map(async (hub) => {
      const [first, second] = await Promise.all([
        yandexSearch(env, from, hub, date, false, 1),
        yandexSearch(env, hub, to, date, false, 1),
      ]);
      if (first.error || second.error) return;
      const legs1 = buildRoutes(first, date).filter((r) => r.legs.length === 1).map((r) => r.legs[0] as TripLeg);
      const legs2 = buildRoutes(second, date)
        .filter((r) => r.legs.length === 1)
        .map((r) => r.legs[0] as TripLeg)
        .sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure));
      for (const a of legs1) {
        const arr = Date.parse(a.arrival);
        const perType = new Map<string, number>();
        for (const b of legs2) {
          const same = a.to.code === b.from.code;
          const gap = (Date.parse(b.departure) - arr) / 60000;
          if (gap < minConnection(a.transportType === 'air', b.transportType === 'air', same) || gap > 16 * 60) continue;
          // Ближайшие 2 стыковки каждого вида транспорта: более поздние почти никогда не лучше
          const n = perType.get(b.transportType) ?? 0;
          if (n >= 2) continue;
          perType.set(b.transportType, n + 1);
          const legs: Leg[] = [a];
          if (!same) legs.push({ kind: 'transit', id: `t-${a.to.code}-${b.from.code}`, city: b.from.city, from: a.to, to: b.from });
          legs.push(b);
          out.push({
            id: `${a.id}__${b.id}`,
            legs,
            departure: a.departure,
            arrival: b.arrival,
            duration: minutesBetween(a.departure, b.arrival),
            price: null,
            priceStatus: 'none',
            transfers: 1,
            modes: [...new Set([a.transportType, b.transportType])],
          });
        }
      }
    }),
  );
  return out;
}

/** Убирает повторы и стыковки, которые хуже других по времени при том же наборе транспорта и времени выезда. */
function mergeRoutes(base: Route[], extra: Route[]): Route[] {
  const sig = (r: Route) =>
    r.legs
      .filter((l): l is TripLeg => l.kind === 'trip')
      .map((t) => t.service.split(' · ')[0] + t.departure)
      .join('|');
  const seen = new Set(base.map(sig));
  const best = new Map<string, Route>();
  for (const r of extra) {
    if (seen.has(sig(r))) continue;
    // Группа: набор транспорта + 3-часовое окно отправления — внутри оставляем самый быстрый маршрут
    const key = [...r.modes].sort().join('+') + '@' + Math.floor(Number(r.departure.slice(11, 13)) / 3);
    const cur = best.get(key);
    if (!cur || r.duration < cur.duration) best.set(key, r);
  }
  return [...base, ...[...best.values()].sort((a, b) => a.duration - b.duration).slice(0, 40)];
}

async function copyrightBanner(env: Env): Promise<string | undefined> {
  const key = 'rasp-copyright';
  const hit = cache.get(key);
  if (hit && hit.exp > Date.now()) return hit.body;
  try {
    const response = await fetch('https://api.rasp.yandex-net.ru/v3.0/copyright/?format=json', {
      headers: { Authorization: env.YANDEX_KEY },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return;
    const data = await response.json() as { copyright?: { logo_hm?: string } };
    const src = data.copyright?.logo_hm?.match(/src=["']([^"']+)["']/i)?.[1];
    if (!src) return;
    const url = new URL(src, 'https://rasp.yandex.ru/');
    if (url.protocol !== 'https:' || !/(^|\.)yandex\.(ru|st|net)$/.test(url.hostname)) return;
    cache.set(key, { body: url.href, exp: Date.now() + 3600000 });
    return url.href;
  } catch {
    return;
  }
}

async function handleSearch(url: URL, env: Env): Promise<{ status: number; body: unknown }> {
  const from = url.searchParams.get('from') ?? '';
  const to = url.searchParams.get('to') ?? '';
  const date = url.searchParams.get('date') ?? '';
  if (!/^[cs]\d+$/.test(from) || !/^[cs]\d+$/.test(to)) return { status: 400, body: { error: 'Укажите города отправления и назначения.' } };
  if (from === to) return { status: 400, body: { error: 'Пункты отправления и назначения совпадают.' } };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { status: 400, body: { error: 'Некорректная дата.' } };

  const y = await yandexSearch(env, from, to, date);
  if (y.error) {
    // «Ничего не нашли» — не ошибка сервиса, а пустая выдача
    if (/не найден|not found/i.test(y.error.text)) return { status: 200, body: { routes: [], meta: { from: { code: from, title: '' }, to: { code: to, title: '' }, date } } };
    // Текст ошибки Яндекса не отдаём посетителю: в нём бывает ключ API. Подробности — в логах сервера.
    console.error('Yandex Rasp error:', y.error.text?.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<ключ>'));
    await env.onRaspError?.(y.error.text ?? '').catch(() => undefined);
    return { status: 502, body: { error: 'Сервис расписаний временно недоступен. Попробуйте позже.' } };
  }
  const direct = buildRoutes(y, date);
  // Свои пересадки через крупные города — только если Яндекс сам нашёл мало вариантов
  const extra = direct.length < 5 ? await hubRoutes(env, from, to, date).catch(() => [] as Route[]) : [];
  const routes = mergeRoutes(direct, extra);
  attachPrices(routes);
  const fromTitle = y.search?.from.title ?? '';
  const toTitle = y.search?.to.title ?? '';
  return {
    status: 200,
    body: {
      routes,
      meta: {
        from: { code: from, title: fromTitle },
        to: { code: to, title: toTitle },
        date,
        source: 'yandex-rasp',
        calculatedAt: new Date().toISOString(),
        banner: routes.length ? await copyrightBanner(env) : undefined,
        blablacarUrl: `https://www.blablacar.ru/search?fn=${encodeURIComponent(fromTitle)}&tn=${encodeURIComponent(toTitle)}&db=${date}`,
      },
    },
  };
}

// ─── Пересылка в Telegram ────────────────────────────────────────────────────
function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function telegramRelay(request: Request, env: Env): Promise<Response> {
  const given = request.headers.get('X-Internal-Key') ?? '';
  if (!env.INTERNAL_SECRET || !sameSecret(given, env.INTERNAL_SECRET)) return new Response('Not found', { status: 404 });
  const { token, method, payload } = (await request.json().catch(() => ({}))) as { token?: string; method?: string; payload?: unknown };
  if (!token || !/^\d{5,15}:[A-Za-z0-9_-]{30,60}$/.test(token) || !['sendMessage', 'getUpdates'].includes(method ?? '')) {
    return new Response(JSON.stringify({ ok: false, description: 'bad relay request' }), { status: 400 });
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload ?? {}),
  });
  return new Response(await res.text(), { status: res.status, headers: { 'Content-Type': 'application/json' } });
}

// ─── Ключи из кабинета основателя ────────────────────────────────────────────
// Кабинет хранит ключи в Yandex Cloud; Worker забирает их раз в 5 минут по общему секрету.
// Не получилось — работаем на секретах самого Worker.
const KEYS_URL = 'https://functions.yandexcloud.net/d4ej6mfpkqf6kqleg5t2';
let remoteKeys: { exp: number; keys: Partial<Pick<Env, 'YANDEX_KEY' | 'TP_TOKEN' | 'TP_MARKER'>> } | null = null;

async function withCabinetKeys(env: Env): Promise<Env> {
  const secret = env.INTERNAL_SECRET;
  if (!secret || env.onRaspError) return env;
  if (!remoteKeys || remoteKeys.exp < Date.now()) {
    try {
      const res = await fetch(`${KEYS_URL}?path=/api/internal/keys`, { headers: { 'X-Internal-Key': secret }, signal: AbortSignal.timeout(3000) });
      remoteKeys = { exp: Date.now() + (res.ok ? 300_000 : 60_000), keys: res.ok ? await res.json() : {} };
    } catch {
      remoteKeys = { exp: Date.now() + 60_000, keys: remoteKeys?.keys ?? {} };
    }
  }
  const k = remoteKeys.keys;
  return {
    ...env,
    YANDEX_KEY: k.YANDEX_KEY || env.YANDEX_KEY,
    TP_TOKEN: k.TP_TOKEN || env.TP_TOKEN,
    TP_MARKER: k.TP_MARKER || env.TP_MARKER,
    onRaspError: async (text) => {
      await fetch(`${KEYS_URL}?path=/api/internal/alert`, {
        method: 'POST',
        headers: { 'X-Internal-Key': secret, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 300) }),
        signal: AbortSignal.timeout(3000),
      });
    },
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
    // Пересылка в Telegram для функции Yandex Cloud: оттуда api.telegram.org недоступен
    if (url.pathname === '/api/relay/telegram' && request.method === 'POST') return telegramRelay(request, env);
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405, origin);

    if (url.pathname === '/api/health') {
      // ?pad — ~48 КБ несжимаемых данных: сайт по скорости их загрузки выбирает адрес API,
      // который не замедляют (короткий ответ проходит даже через замедленный канал).
      if (!url.searchParams.has('pad')) return json({ ok: true, prices: false }, 200, origin);
      const bytes = new Uint8Array(36000);
      crypto.getRandomValues(bytes);
      let pad = '';
      for (let i = 0; i < bytes.length; i += 8192) pad += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return json({ ok: true, pad: btoa(pad) }, 200, origin, { 'Cache-Control': 'no-store' });
    }

    if (url.pathname === '/api/search') {
      // Поисковые роботы, рендерящие страницы, не тратят лимит ключа Яндекс Расписаний
      if (BOT_UA.test(request.headers.get('User-Agent') ?? '')) return json({ routes: [], meta: { bot: true } }, 200, origin);
      const key = url.pathname + url.search;
      const hit = cache.get(key);
      if (hit && hit.exp > Date.now()) return json(hit.body, 200, origin, { 'X-Cache': 'HIT' });
      try {
        const { status, body } = await handleSearch(url, await withCabinetKeys(env));
        const text = JSON.stringify(body);
        if (status === 200) {
          cache.set(key, { exp: Date.now() + CACHE_TTL_MS, body: text });
          if (cache.size > 300) cache.delete(cache.keys().next().value!);
        }
        return json(text, status, origin, { 'Cache-Control': 'public, max-age=600' });
      } catch (e) {
        return json({ error: 'Не удалось получить расписание. Попробуйте ещё раз.' }, 502, origin);
      }
    }
    return json({ error: 'Not found' }, 404, origin);
  },
};
