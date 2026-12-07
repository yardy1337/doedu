import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Activity, BarChart3, CheckCircle2, KeyRound, Megaphone, RefreshCw, Send, Users, XCircle } from 'lucide-react';
import { Header } from '../../components/Header';
import { useToast } from '../../components/Toast';
import { useAccount } from '../../lib/account';
import { ApiError, call, pingServers } from '../../lib/api';
import { href } from '../../lib/paths';
import type { Announcement } from '../../lib/types';

const err = (e: unknown) => (e instanceof ApiError ? e.message : 'Что-то пошло не так.');
const n = (x: number) => x.toLocaleString('ru-RU');

function Box({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-head text-[18px] font-bold text-night">{title}</h2>{right}</div>
      {children}
    </section>
  );
}
function useLoad<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { setError(''); fn().then(setData).catch((e) => setError(err(e))); }, [fn]);
  useEffect(load, [load]);
  return { data, error, load, setData };
}
const Err = ({ text }: { text: string }) => (text ? <p role="alert" className="rounded-xl bg-stop-soft px-3 py-2.5 text-[14px] text-[#9E1F25]">{text}</p> : null);

// ─── Обзор ──────────────────────────────────────────────────────────────────
type Stats = {
  users: { total: number; new7: number; today: number; blocked: number }; sessionsActive: number; favorites: { total: number };
  searches: { today: number; last7: number }; registrationsDaily: { day: string; n: number }[]; searchesDaily: { day: string; n: number }[];
  topSearches: { route: string; n: number }[]; topFavorites: { route: string; n: number }[];
};
function Bars({ data, label }: { data: { day: string; n: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const total = data.reduce((a, b) => a + b.n, 0);
  return (
    <figure>
      <figcaption className="mb-2 flex justify-between text-[13px] text-dim"><span className="font-semibold text-night">{label}</span><span className="num">{n(total)} за 30 дней</span></figcaption>
      <div className="flex h-28 items-end gap-[3px]" role="img" aria-label={`${label}: ${n(total)} за 30 дней`}>
        {data.map((d) => (
          <div key={d.day} title={`${d.day}: ${d.n}`} className="group relative flex-1 rounded-t-[4px] bg-sky/80 transition hover:bg-night" style={{ height: `${Math.max(2, (d.n / max) * 100)}%` }}>
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-night px-1.5 py-0.5 text-[11px] text-white group-hover:block">{d.day.slice(5)} · {d.n}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
function Overview() {
  const { data, error, load } = useLoad(useCallback(() => call<Stats>('GET', '/api/admin/stats'), []));
  const tiles = data ? [
    ['Пользователи', data.users.total, `+${data.users.new7} за 7 дней`], ['Сегодня', data.users.today, 'новых регистраций'],
    ['Активные входы', data.sessionsActive, 'сейчас в аккаунтах'], ['Поиски сегодня', data.searches.today, `${n(data.searches.last7)} за 7 дней`],
    ['В избранном', data.favorites.total, 'маршрутов'], ['Заблокировано', data.users.blocked, 'аккаунтов'],
  ] as const : [];
  const Top = ({ title, rows, empty }: { title: string; rows: { route: string; n: number }[]; empty: string }) => (
    <Box title={title}>
      {rows.length ? <ol className="space-y-1.5">{rows.map((r) => <li key={r.route} className="flex justify-between gap-3 text-[14px]"><span className="text-night">{r.route}</span><span className="num text-dim">{r.n}</span></li>)}</ol> : <p className="text-[14px] text-dim">{empty}</p>}
    </Box>
  );
  return (
    <div className="space-y-4">
      <Err text={error} />
      <div className="flex justify-end"><button type="button" onClick={load} className="btn-line h-9 px-3.5 text-[13px]"><RefreshCw size={14} />Обновить</button></div>
      {!data && !error && <div className="skeleton h-40 rounded-box" />}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {tiles.map(([t, v, s]) => (
              <div key={t} className="card p-5"><p className="text-[13px] text-dim">{t}</p><p className="num mt-1 font-head text-[30px] font-extrabold text-night">{n(v)}</p><p className="text-[12.5px] text-dim">{s}</p></div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Box title="Регистрации по дням"><Bars data={data.registrationsDaily} label="Регистрации" /></Box>
            <Box title="Поиски по дням"><Bars data={data.searchesDaily} label="Поиски" /></Box>
            <Top title="Популярные направления · 7 дней" rows={data.topSearches} empty="Поисков пока не было." />
            <Top title="Чаще всего в избранном" rows={data.topFavorites} empty="Пока никто ничего не сохранил." />
          </div>
          <p className="text-[12.5px] text-dim">Поиски считаются анонимно — только направление, без данных о человеке. Роботы не учитываются.</p>
        </>
      )}
    </div>
  );
}

// ─── Пользователи ───────────────────────────────────────────────────────────
type U = { id: string; email: string; name: string; created: string; blocked: boolean; me: boolean };
function UsersTab() {
  const toast = useToast();
  const [list, setList] = useState<U[]>([]);
  const [more, setMore] = useState(false);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const page = useCallback(async (offset: number, replace = false) => {
    try {
      const r = await call<{ users: U[]; more?: boolean }>('GET', '/api/admin/users', undefined, { offset: String(offset) });
      setList((l) => (replace ? r.users : [...l, ...r.users]));
      setMore(!!r.more);
    } catch (e) { setError(err(e)); }
  }, []);
  useEffect(() => { void page(0, true); }, [page]);
  const find = async () => {
    if (!q.trim()) return page(0, true);
    try {
      const r = await call<{ users: U[] }>('GET', '/api/admin/users', undefined, { email: q.trim() });
      setList(r.users);
      setMore(false);
      if (!r.users.length) toast('Пользователь с такой почтой не найден.');
    } catch (e) { setError(err(e)); }
  };
  const CONFIRM: Record<string, string> = {
    block: 'Заблокировать? Человек выйдет со всех устройств и не сможет войти, пока вы не разблокируете.', unblock: 'Разблокировать аккаунт?',
    logout: 'Завершить все входы этого пользователя?', delete: 'Удалить аккаунт и всё его избранное навсегда? Отменить нельзя.',
  };
  const action = async (u: U, a: string) => {
    if (!confirm(CONFIRM[a])) return;
    try {
      await call('POST', '/api/admin/users', { id: u.id, action: a });
      toast({ block: 'Аккаунт заблокирован.', unblock: 'Аккаунт разблокирован.', logout: 'Все входы завершены.', delete: 'Аккаунт удалён.' }[a]!);
      setList((l) => (a === 'delete' ? l.filter((x) => x.id !== u.id) : l.map((x) => (x.id === u.id ? { ...x, blocked: a === 'block' ? true : a === 'unblock' ? false : x.blocked } : x))));
    } catch (e) { toast(err(e)); }
  };
  return (
    <Box title="Пользователи">
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void find(); }}>
        <input className="field max-w-[340px]" type="email" placeholder="Точная почта" aria-label="Точная почта" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-dark h-12 px-5 text-[14px]">Найти</button>
      </form>
      <p className="mt-2 text-[12.5px] text-dim">Почты зашифрованы и показаны частично (i•••@mail.ru). Найти человека можно по точной почте.</p>
      <Err text={error} />
      <ul className="mt-4 divide-y divide-rule">
        {list.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-semibold text-night">{u.name || 'Без имени'} {u.me && <span className="text-dim">· это вы</span>} {u.blocked && <span className="ml-1 rounded-full bg-stop-soft px-2 py-0.5 text-[11.5px] text-stop">заблокирован</span>}</p>
              <p className="text-[13px] text-dim">{u.email} · с {new Date(u.created).toLocaleDateString('ru-RU')}</p>
            </div>
            {!u.me && (
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => action(u, u.blocked ? 'unblock' : 'block')} className="btn-line h-8 px-3 text-[12.5px]">{u.blocked ? 'Разблокировать' : 'Заблокировать'}</button>
                <button type="button" onClick={() => action(u, 'logout')} className="btn-line h-8 px-3 text-[12.5px]">Завершить входы</button>
                <button type="button" onClick={() => action(u, 'delete')} className="btn h-8 border border-stop/40 px-3 text-[12.5px] text-stop hover:bg-stop hover:text-white">Удалить</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {!list.length && !error && <p className="text-[14px] text-dim">Пока никто не зарегистрировался.</p>}
      {more && <button type="button" onClick={() => page(list.length)} className="btn-line mt-3 h-9 px-4 text-[13px]">Показать ещё</button>}
    </Box>
  );
}

// ─── Объявление ─────────────────────────────────────────────────────────────
function AnnouncementTab() {
  const toast = useToast();
  const { data, setData } = useLoad(useCallback(() => call<{ announcement: Announcement | null }>('GET', '/api/admin/announcement'), []));
  const [text, setText] = useState('');
  const [level, setLevel] = useState<'info' | 'warning'>('info');
  useEffect(() => { if (data?.announcement) { setText(data.announcement.text); setLevel(data.announcement.level); } }, [data]);
  const save = async (t: string) => {
    try {
      const r = await call<{ announcement: Announcement | null }>('POST', '/api/admin/announcement', { text: t, level });
      setData(r);
      if (!t) setText('');
      toast(t ? 'Объявление опубликовано.' : 'Объявление снято.');
    } catch (e) { toast(err(e)); }
  };
  return (
    <Box title="Объявление на сайте">
      <p className="text-[14px] text-text">Плашка внизу сайта у всех посетителей: например, «Поиск временно работает с перебоями».</p>
      <textarea className="field mt-3 h-28 py-3" maxLength={280} value={text} onChange={(e) => setText(e.target.value)} aria-label="Текст объявления" placeholder="Например: теперь ищем и автобусы по всей России" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(['info', 'warning'] as const).map((l) => (
          <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className={`h-9 rounded-full px-3.5 text-[13px] font-semibold ring-1 ${level === l ? 'bg-night text-white ring-night' : 'ring-rule'}`}>{l === 'info' ? 'Обычное' : 'Важное / сбой'}</button>
        ))}
        <span className="flex-1" />
        {data?.announcement && <button type="button" onClick={() => save('')} className="btn-line h-10 px-4 text-[14px]">Снять</button>}
        <button type="button" disabled={!text.trim()} onClick={() => save(text.trim())} className="btn-dark h-10 px-5 text-[14px]">Опубликовать</button>
      </div>
      {data?.announcement && <p className="mt-3 text-[12.5px] text-dim">Сейчас на сайте с {new Date(data.announcement.updated).toLocaleString('ru-RU')}</p>}
    </Box>
  );
}

// ─── Ключи и Telegram ───────────────────────────────────────────────────────
type Key = { name: string; source: 'cabinet' | 'env' | 'none'; preview: string | null; updated: string | null; hint: string };
const KEY_INFO: Record<string, [string, string]> = {
  YANDEX_KEY: ['Яндекс Расписания', 'Расписания поездов, самолётов и автобусов. 500 бесплатных запросов в сутки; проверка тратит один.'],
  TP_TOKEN: ['Aviasales (Travelpayouts) — токен', 'Цены на авиабилеты.'],
  TP_MARKER: ['Партнёрский маркер Travelpayouts', 'По нему засчитываются покупки билетов по ссылкам с сайта.'],
  TG_BOT_TOKEN: ['Telegram: токен бота', 'Создайте бота у @BotFather и вставьте токен.'],
  TG_CHAT_ID: ['Telegram: ваш chat id', 'Напишите боту /start и нажмите «Найти мой chat id».'],
  INTERNAL_SECRET: ['Связь с Cloudflare', 'Общий секрет: сервер Cloudflare берёт ключи отсюда. Создаётся кнопкой, затем вставляется в Cloudflare → Settings → Variables (INTERNAL_SECRET).'],
};
function KeyRow({ k, onSaved }: { k: Key; onSaved: (keys: Key[]) => void }) {
  const toast = useToast();
  const [val, setVal] = useState('');
  const [res, setRes] = useState<{ ok: boolean; message: string } | null>(null);
  const [secret, setSecret] = useState('');
  const [chats, setChats] = useState<{ id: string; name: string }[] | null>(null);
  const [info, desc] = KEY_INFO[k.name] ?? [k.name, ''];
  const save = async (value: string) => {
    if (!value && !confirm('Удалить значение из кабинета? Будет работать значение из настроек функции, если оно есть.')) return;
    try {
      const r = await call<{ keys: Key[] }>('POST', '/api/admin/keys', { name: k.name, value });
      onSaved(r.keys); setVal('');
      toast(value ? 'Сохранено. Заработает в течение минуты.' : 'Сброшено.');
    } catch (e) { toast(err(e)); }
  };
  const test = async () => {
    setRes(null);
    try { setRes(await call('POST', '/api/admin/keys/test', { name: k.name })); } catch (e) { setRes({ ok: false, message: err(e) }); }
  };
  const generate = async () => {
    if (k.source !== 'none' && !confirm('Создать новый секрет? Старый перестанет работать, пока вы не вставите новый в Cloudflare.')) return;
    try { const r = await call<{ value: string; keys: Key[] }>('POST', '/api/admin/keys/generate'); setSecret(r.value); onSaved(r.keys); } catch (e) { toast(err(e)); }
  };
  const findChats = async () => {
    try { setChats((await call<{ chats: { id: string; name: string }[] }>('POST', '/api/admin/telegram/chats')).chats); } catch (e) { toast(err(e)); }
  };
  const status = { cabinet: ['задан в кабинете', 'bg-go-soft text-go'], env: ['из настроек функции', 'bg-sky-soft text-sky'], none: ['не задан', 'bg-stop-soft text-stop'] }[k.source];
  const testable = ['YANDEX_KEY', 'TP_TOKEN', 'TG_BOT_TOKEN', 'TG_CHAT_ID', 'INTERNAL_SECRET'].includes(k.name);
  return (
    <li className="border-t border-rule py-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-semibold text-night">{info}</p>
        <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${status[1]}`}>{status[0]}</span>
        {k.preview && <code className="text-[12.5px] text-dim">{k.preview}</code>}
      </div>
      <p className="mt-1 text-[13px] text-dim">{desc}</p>
      {k.name === 'INTERNAL_SECRET' ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={generate} className="btn-dark h-10 px-4 text-[13.5px]">{k.source === 'none' ? 'Сгенерировать секрет' : 'Создать новый секрет'}</button>
          <button type="button" onClick={test} className="btn-line h-10 px-4 text-[13.5px]">Проверить связь</button>
        </div>
      ) : (
        <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (val.trim()) void save(val.trim()); }}>
          <input className="field h-10 max-w-[360px] text-[14px]" value={val} onChange={(e) => setVal(e.target.value)} placeholder={`Новое значение: ${k.hint}`} aria-label={`${info}: новое значение`} autoComplete="off" spellCheck={false} />
          <button className="btn-dark h-10 px-4 text-[13.5px]" disabled={!val.trim()}>Сохранить</button>
          {testable && <button type="button" onClick={test} className="btn-line h-10 px-4 text-[13.5px]">{k.name === 'TG_CHAT_ID' ? <><Send size={14} />Отправить тест</> : 'Проверить'}</button>}
          {k.name === 'TG_CHAT_ID' && <button type="button" onClick={findChats} className="btn-line h-10 px-4 text-[13.5px]">Найти мой chat id</button>}
          {k.source === 'cabinet' && <button type="button" onClick={() => save('')} className="h-10 px-2 text-[13px] text-dim hover:text-stop">Сбросить</button>}
        </form>
      )}
      {secret && (
        <div className="mt-3 rounded-xl2 bg-warn-soft p-4 text-[13.5px] text-[#6B4400]">
          <p>Секрет показывается один раз — сразу вставьте его в Cloudflare: Workers → doedu-api → Settings → Variables and Secrets → Add, тип Secret, Key: <b>INTERNAL_SECRET</b>.</p>
          <code className="mt-2 block break-all rounded-lg bg-card p-2 text-[12.5px] text-night">{secret}</code>
          <button type="button" onClick={() => setSecret('')} className="mt-2 font-semibold underline">Я вставил — скрыть</button>
        </div>
      )}
      {chats && (
        <div className="mt-3 text-[13.5px]">
          {chats.length === 0 ? <p className="text-dim">Боту ещё никто не писал. Откройте бота, нажмите «Старт» и попробуйте снова.</p> : chats.map((c) => (
            <button key={c.id} type="button" onClick={() => save(c.id)} className="btn-line mr-2 mt-1 h-9 px-3 text-[13px]">Это я: {c.name} ({c.id})</button>
          ))}
        </div>
      )}
      {res && <p role="status" className={`mt-2 flex items-center gap-1.5 text-[13.5px] ${res.ok ? 'text-go' : 'text-stop'}`}>{res.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}{res.message}</p>}
    </li>
  );
}
function KeysTab() {
  const toast = useToast();
  const { data, error, setData } = useLoad(useCallback(() => call<{ keys: Key[]; notify: { register: boolean; rasp: boolean } }>('GET', '/api/admin/keys'), []));
  const setNotify = async (k: 'register' | 'rasp', v: boolean) => {
    if (!data) return;
    try {
      const r = await call<{ notify: { register: boolean; rasp: boolean } }>('POST', '/api/admin/notify', { ...data.notify, [k]: v });
      setData({ ...data, notify: r.notify });
    } catch (e) { toast(err(e)); }
  };
  return (
    <div className="space-y-4">
      <Err text={error} />
      <Box title="Ключи API и Telegram">
        <p className="mb-5 text-[13.5px] text-dim">Ключи хранятся в базе зашифрованными; видны только последние 4 символа. Новый ключ начинает работать в течение минуты (у посетителей с VPN — до 5 минут).</p>
        {data ? <ul>{data.keys.map((k) => <KeyRow key={k.name} k={k} onSaved={(keys) => setData({ ...data, keys })} />)}</ul> : !error && <div className="skeleton h-60 rounded-xl2" />}
      </Box>
      {data && (
        <Box title="О чём сообщать в Telegram">
          {([['register', 'Новая регистрация (без почты и имени — только общее число)'], ['rasp', 'Ключ Яндекс Расписаний перестал работать (не чаще раза в 6 часов)']] as const).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2.5 py-1.5 text-[14px] text-night">
              <input type="checkbox" checked={data.notify[k]} onChange={(e) => setNotify(k, e.target.checked)} className="h-[18px] w-[18px] accent-[#0F5C4E]" />{label}
            </label>
          ))}
        </Box>
      )}
    </div>
  );
}

// ─── Система ────────────────────────────────────────────────────────────────
type Health = { db: { ok: boolean; ms: number }; env: { YANDEX_KEY: boolean; TP_TOKEN: boolean; AUTH_SECRET: boolean; ADMIN_EMAILS: number; DEBUG_ERRORS: boolean } };
const Row = ({ ok, label, detail }: { ok: boolean | null; label: string; detail?: string }) => (
  <li className="flex items-center gap-2.5 py-2 text-[14px]">
    {ok === null ? <RefreshCw size={16} className="animate-[spin_1s_linear_infinite] text-dim" /> : ok ? <CheckCircle2 size={16} className="text-go" /> : <XCircle size={16} className="text-stop" />}
    <span className="flex-1 text-night">{label}</span>{detail && <span className="num text-[13px] text-dim">{detail}</span>}
  </li>
);
function SystemTab() {
  const [pings, setPings] = useState<{ name: string; ok: boolean; ms: number }[] | null>(null);
  const [h, setH] = useState<Health | null>(null);
  const [hErr, setHErr] = useState('');
  const [rasp, setRasp] = useState<{ ok: boolean; message: string } | null | 'busy'>(null);
  const load = useCallback(() => {
    setPings(null); setH(null); setHErr('');
    pingServers().then(setPings);
    call<Health>('GET', '/api/admin/health').then(setH).catch((e) => setHErr(err(e)));
  }, []);
  useEffect(load, [load]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Box title="Серверы поиска (из вашего браузера)" right={<button type="button" onClick={load} className="btn-line h-8 px-3 text-[12.5px]"><RefreshCw size={13} />Проверить</button>}>
        <ul>{(pings ?? [{ name: 'Проверяю…', ok: false, ms: 0 }]).map((p) => <Row key={p.name} ok={pings ? p.ok : null} label={p.name} detail={pings ? (p.ok ? `${p.ms} мс` : 'нет ответа') : ''} />)}</ul>
      </Box>
      <Box title="Функция Yandex Cloud">
        <Err text={hErr} />
        {h && (
          <ul>
            <Row ok={h.db.ok} label="База данных YDB" detail={`${h.db.ms} мс`} />
            <Row ok={h.env.YANDEX_KEY} label="Ключ Яндекс Расписаний" />
            <Row ok={h.env.TP_TOKEN} label="Токен Aviasales для цен" />
            <Row ok={h.env.AUTH_SECRET} label="Секрет шифрования аккаунтов" />
            <Row ok={h.env.ADMIN_EMAILS > 0} label="Почта основателя" detail={String(h.env.ADMIN_EMAILS)} />
            <Row ok={!h.env.DEBUG_ERRORS} label={h.env.DEBUG_ERRORS ? 'Режим отладки включён — выключите' : 'Режим отладки выключен'} />
          </ul>
        )}
        <button type="button" disabled={rasp === 'busy'} onClick={async () => { setRasp('busy'); try { setRasp(await call('POST', '/api/admin/check-rasp')); } catch (e) { setRasp({ ok: false, message: err(e) }); } }}
          className="btn-line mt-3 h-9 px-4 text-[13px]">{rasp === 'busy' ? 'Проверяю…' : 'Проверить ключ Расписаний'}</button>
        {rasp && rasp !== 'busy' && <p className={`mt-2 text-[13.5px] ${rasp.ok ? 'text-go' : 'text-stop'}`}>{rasp.message}</p>}
        <p className="mt-2 text-[12px] text-dim">Проверка тратит 1 из 500 бесплатных запросов в сутки.</p>
      </Box>
      <Box title="Быстрые ссылки">
        <ul className="space-y-2 text-[14px]">
          {[['Яндекс Вебмастер', 'https://webmaster.yandex.ru/'], ['Яндекс Метрика', 'https://metrika.yandex.ru/'], ['Кабинет API Расписаний', 'https://developer.tech.yandex.ru/'], ['GitHub — сайт', 'https://github.com/yardy1337/doedu']].map(([l, u]) => (
            <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky hover:underline">{l} ↗</a></li>
          ))}
        </ul>
      </Box>
    </div>
  );
}

const TABS = [
  { key: 'stats', label: 'Обзор', Icon: BarChart3, C: Overview },
  { key: 'users', label: 'Пользователи', Icon: Users, C: UsersTab },
  { key: 'news', label: 'Объявление', Icon: Megaphone, C: AnnouncementTab },
  { key: 'keys', label: 'Ключи и Telegram', Icon: KeyRound, C: KeysTab },
  { key: 'system', label: 'Система', Icon: Activity, C: SystemTab },
];

export default function App() {
  const { user } = useAccount();
  const [tab, setTab] = useState(() => TABS.find((t) => `#${t.key}` === location.hash)?.key ?? 'stats');
  const Active = TABS.find((t) => t.key === tab)!.C;
  let body: ReactNode;
  if (user === undefined) body = <div className="skeleton h-64 rounded-box" />;
  else if (!user) body = <div className="card p-8 text-center"><p className="font-head text-[20px] font-bold text-night">Войдите в аккаунт основателя</p><a href={href('account/')} className="btn-dark mt-4 h-11 px-5 text-[14.5px]">Войти</a></div>;
  else if (!user.admin) body = <div className="card p-8 text-center"><p className="font-head text-[20px] font-bold text-night">Нет доступа</p><p className="mt-2 text-text">Этот аккаунт не является аккаунтом основателя.</p><a href={href('')} className="btn-line mt-4 h-11 px-5 text-[14.5px]">На сайт</a></div>;
  else body = (
    <>
      <div role="tablist" aria-label="Разделы кабинета" className="-mx-5 mb-5 flex gap-1.5 overflow-x-auto px-5 pb-1">
        {TABS.map((t) => (
          <button key={t.key} role="tab" type="button" aria-selected={tab === t.key} onClick={() => { setTab(t.key); history.replaceState(null, '', `#${t.key}`); }}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold ring-1 ${tab === t.key ? 'bg-night text-white ring-night' : 'bg-card text-text ring-rule'}`}>
            <t.Icon size={16} />{t.label}
          </button>
        ))}
      </div>
      <Active />
    </>
  );
  return (
    <>
      <Header solid />
      <main className="mx-auto min-h-screen max-w-page px-5 pb-20 pt-[104px]">
        <h1 className="mb-6 font-head text-[32px] font-extrabold tracking-[-0.03em] text-night">Кабинет основателя</h1>
        {body}
      </main>
    </>
  );
}
