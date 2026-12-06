import type { Announcement, Favorite, Route, SearchQuery, SearchResult, User } from './types';

// ─── Серверы поиска ─────────────────────────────────────────────────────────
// Три одинаковых сервера: два у Cloudflare (быстрее с VPN) и один в Yandex Cloud (быстрее в России без VPN).
// Перед первым поиском скачиваем с каждого ~48 КБ и берём того, кто ответил первым.
export const YC = 'https://functions.yandexcloud.net/d4ej6mfpkqf6kqleg5t2';
type Server = { name: string; label: string; url: (path: string) => string };
const plain = (base: string, label: string): Server => ({ name: base, label, url: (p) => base + p });
const yc: Server = {
  name: YC,
  label: 'Yandex Cloud — Россия без VPN',
  url: (p) => {
    const [path, qs] = p.split('?');
    return `${YC}?path=${encodeURIComponent(path)}${qs ? `&${qs}` : ''}`;
  },
};
export const SERVERS: Server[] = [
  plain('https://doedu-api.doedu.workers.dev', 'Cloudflare (workers.dev) — для VPN'),
  plain('https://api.doedu-russia.ru', 'Cloudflare (api.doedu-russia.ru)'),
  yc,
];

async function probe(s: Server): Promise<Server> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const res = await fetch(s.url(`/api/health?pad=${Date.now()}`), { signal: ctl.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    await res.text();
    return s;
  } finally {
    clearTimeout(timer);
  }
}
function firstOk<T>(ps: Promise<T>[]): Promise<T> {
  return new Promise((ok, fail) => {
    let n = 0;
    ps.forEach((p) => p.then(ok, () => ++n === ps.length && fail(new Error('all failed'))));
  });
}
let order: Promise<Server[]> | null = null;
const ranked = () =>
  (order ??= firstOk(SERVERS.map(probe))
    .then((best) => [best, ...SERVERS.filter((s) => s !== best)])
    .catch(() => SERVERS));

async function searchFetch(path: string, signal?: AbortSignal): Promise<Response> {
  const list = await ranked();
  let last: unknown;
  for (const s of list) {
    try {
      const res = await fetch(s.url(path), { signal });
      if (s !== list[0]) order = Promise.resolve([s, ...list.filter((x) => x !== s)]);
      return res;
    } catch (e) {
      if (signal?.aborted) throw e;
      last = e;
    }
  }
  throw last;
}

/** Замер всех серверов из браузера (кабинет основателя). */
export const pingServers = () =>
  Promise.all(
    SERVERS.map(async (s) => {
      const t = performance.now();
      try {
        await probe(s);
        return { name: s.label, ok: true, ms: Math.round(performance.now() - t) };
      } catch {
        return { name: s.label, ok: false, ms: 0 };
      }
    }),
  );

export class ApiError extends Error {
  constructor(message: string, public status = 0) {
    super(message);
  }
}

export async function searchRoutes(fromCode: string, toCode: string, date: string, signal?: AbortSignal): Promise<SearchResult> {
  let res: Response;
  try {
    res = await searchFetch(`/api/search?from=${fromCode}&to=${toCode}&date=${date}`, signal);
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError('Нет связи с сервером расписаний. Проверьте интернет и попробуйте ещё раз.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? 'Сервис расписаний временно недоступен. Попробуйте позже.', res.status);
  return {
    routes: body.routes ?? [],
    meta: { date, ...body.meta, from: body.meta?.from ?? { code: fromCode, title: '' }, to: body.meta?.to ?? { code: toCode, title: '' } },
  };
}

// ─── Аккаунт (только Yandex Cloud: данные хранятся в России) ────────────────
const TOKEN = 'doedu.token'; // тот же ключ, что у старой версии: вход общий
const store = (kind: 'local' | 'session') => {
  try {
    return kind === 'local' ? localStorage : sessionStorage;
  } catch {
    return null;
  }
};
export const getToken = () => store('local')?.getItem(TOKEN) ?? store('session')?.getItem(TOKEN) ?? null;
export function setToken(token: string | null, remember = true) {
  store('local')?.removeItem(TOKEN);
  store('session')?.removeItem(TOKEN);
  if (token) store(remember ? 'local' : 'session')?.setItem(TOKEN, token);
}

export async function call<T = Record<string, unknown>>(method: string, path: string, body?: unknown, query?: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams({ path, ...(query ?? {}) }).toString();
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${YC}?${qs}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { 'X-Auth-Token': token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError('Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? `Что-то пошло не так. Попробуйте позже. (${res.status})`, res.status);
  return data as T;
}

type Session = { token: string; user: User };
export async function register(email: string, password: string, name: string, remember: boolean, consent: boolean) {
  setToken(null);
  const s = await call<Session>('POST', '/api/auth/register', { email, password, name, remember, consent });
  setToken(s.token, remember);
  return s.user;
}
export async function login(email: string, password: string, remember: boolean) {
  setToken(null);
  const s = await call<Session>('POST', '/api/auth/login', { email, password, remember });
  setToken(s.token, remember);
  return s.user;
}
export async function logout() {
  await call('POST', '/api/auth/logout').catch(() => {});
  setToken(null);
}
export async function me(): Promise<User | null> {
  if (!getToken()) return null;
  try {
    const r = await call<{ user: User; admin: boolean }>('GET', '/api/me');
    return { ...r.user, admin: r.admin };
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) {
      setToken(null);
      return null;
    }
    throw e;
  }
}
export const logoutAll = () => call('POST', '/api/auth/logout-all');
export const changePassword = (current: string, password: string) => call('POST', '/api/auth/password', { current, password });
export async function deleteAccount(password: string) {
  await call('POST', '/api/auth/delete', { password });
  setToken(null);
}
export const listFavorites = async () => (await call<{ favorites: Favorite[] }>('GET', '/api/favorites')).favorites;
export const addFavorite = (id: string, route: Route, search: SearchQuery) => call('POST', '/api/favorites', { id, route, search });
export const removeFavorite = (id: string) => call('DELETE', '/api/favorites', undefined, { id });
export const getAnnouncement = async () => (await call<{ announcement: Announcement | null }>('GET', '/api/announcement')).announcement;
export const countSearch = (from: string, to: string) => void call('POST', '/api/stats/search', { from, to }).catch(() => {});
