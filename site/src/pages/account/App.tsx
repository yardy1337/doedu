import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Heart, KeyRound, LogOut, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useToast } from '../../components/Toast';
import { useAccount } from '../../lib/account';
import * as api from '../../lib/api';
import { clock, duration, price, shortDate } from '../../lib/format';
import { href, searchHref } from '../../lib/paths';
import type { Favorite, User } from '../../lib/types';

const errText = (e: unknown) => (e instanceof api.ApiError ? e.message : 'Что-то пошло не так. Попробуйте позже.');

function Auth({ onDone }: { onDone: (u: User) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [remember, setRemember] = useState(true);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'register' && !consent) return setError('Отметьте согласие на обработку персональных данных.');
    setBusy(true);
    try {
      const u = mode === 'login' ? await api.login(email, password, remember) : await api.register(email, password, name, remember, consent);
      onDone((await api.me()) ?? u);
    } catch (er) {
      setError(errText(er));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-[440px]">
      <h1 className="font-head text-[34px] font-extrabold tracking-[-0.03em] text-night">{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
      <p className="mt-2 text-[15px] text-text">Сохраняйте маршруты в избранное и возвращайтесь к ним с любого устройства.</p>
      <div role="tablist" className="mt-6 grid grid-cols-2 rounded-full bg-haze p-1">
        {(['login', 'register'] as const).map((m) => (
          <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setError(''); }}
            className={`h-10 rounded-full text-[14.5px] font-semibold ${mode === m ? 'bg-card text-night shadow-soft' : 'text-dim'}`}>
            {m === 'login' ? 'Вход' : 'Новый аккаунт'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="card mt-4 space-y-4 p-6">
        {mode === 'register' && (
          <div><label className="label" htmlFor="name">Как к вам обращаться</label><input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} /></div>
        )}
        <div><label className="label" htmlFor="email">Почта</label><input id="email" type="email" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
        <div>
          <label className="label" htmlFor="pw">Пароль</label>
          <input id="pw" type="password" required minLength={mode === 'register' ? 10 : 1} className="field" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'register' ? 'Минимум 10 символов' : ''} />
        </div>
        <label className="flex items-center gap-2.5 text-[14px] text-text"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-[18px] w-[18px] accent-[#4C5BF0]" />Запомнить меня на этом устройстве</label>
        {mode === 'register' && (
          <label className="flex items-start gap-2.5 text-[14px] text-text">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[#4C5BF0]" />
            <span>Согласен на обработку персональных данных по <a href={href('privacy/')} target="_blank" className="font-semibold text-sky hover:underline">политике конфиденциальности</a></span>
          </label>
        )}
        {error && <p role="alert" className="rounded-xl bg-stop-soft px-3 py-2.5 text-[14px] text-[#9E1F25]">{error}</p>}
        <button type="submit" disabled={busy} className="btn-dark h-12 w-full text-[15.5px]">{busy ? 'Секунду…' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}</button>
      </form>
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="flex items-center gap-2 font-head text-[19px] font-bold text-night">{icon}{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function FavItem({ f, onRemove }: { f: Favorite; onRemove: () => void }) {
  const r = f.route, s = f.search;
  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-rule py-4 first:border-t-0 first:pt-0">
      <div className="min-w-0 flex-1">
        <p className="font-head text-[16.5px] font-bold text-night">{s ? `${s.from} → ${s.to}` : 'Маршрут'}</p>
        {r && (
          <p className="num text-[13.5px] text-dim">
            {shortDate(r.departure)}, {clock(r.departure)} → {clock(r.arrival)} · {duration(r.duration)} · {price(r.price, r.priceStatus)}
          </p>
        )}
      </div>
      {s && <a href={searchHref(s.from, s.to, s.date)} className="btn-line h-9 px-3.5 text-[13px]">Открыть поиск <ArrowRight size={14} /></a>}
      <button type="button" onClick={onRemove} aria-label="Убрать из избранного" className="flex h-9 w-9 items-center justify-center rounded-full text-dim ring-1 ring-rule hover:text-stop"><Trash2 size={15} /></button>
    </li>
  );
}

function Profile({ user }: { user: User }) {
  const { favorites, refresh, setUser } = useAccount();
  const toast = useToast();
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [delPw, setDelPw] = useState('');
  const [msg, setMsg] = useState<{ k: string; text: string; ok: boolean } | null>(null);
  const act = async (k: string, fn: () => Promise<unknown>, ok: string) => {
    setMsg(null);
    try {
      await fn();
      setMsg({ k, text: ok, ok: true });
      return true;
    } catch (e) {
      setMsg({ k, text: errText(e), ok: false });
      return false;
    }
  };
  const note = (k: string) => msg?.k === k && <p role="status" className={`mt-3 text-[14px] ${msg.ok ? 'text-go' : 'text-stop'}`}>{msg.text}</p>;
  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-head text-[34px] font-extrabold tracking-[-0.03em] text-night">{user.name ? `Здравствуйте, ${user.name}` : 'Личный кабинет'}</h1>
          <p className="mt-1 text-[14.5px] text-dim">{user.email} · аккаунт с {new Date(user.created).toLocaleDateString('ru-RU')}</p>
        </div>
        <div className="flex gap-2">
          {user.admin && <a href={href('admin/')} className="btn-line h-10 px-4 text-[14px]"><ShieldCheck size={16} />Кабинет основателя</a>}
          <button type="button" onClick={async () => { await api.logout(); setUser(null); toast('Вы вышли из аккаунта'); }} className="btn-line h-10 px-4 text-[14px]"><LogOut size={16} />Выйти</button>
        </div>
      </div>

      <Panel title={`Избранные маршруты · ${favorites.length}`} icon={<Heart size={18} className="text-[#C2185B]" />}>
        {favorites.length === 0 ? (
          <p className="text-[14.5px] text-text">Пока пусто. Нажмите ♡ на карточке маршрута в <a href={href('')} className="font-semibold text-sky hover:underline">поиске</a>, чтобы сохранить его здесь.</p>
        ) : (
          <ul>{favorites.map((f) => <FavItem key={f.id} f={f} onRemove={async () => { try { await api.removeFavorite(f.id); await refresh(); } catch (e) { toast(errText(e)); } }} />)}</ul>
        )}
      </Panel>

      <Panel title="Сменить пароль" icon={<KeyRound size={18} className="text-sky" />}>
        <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); if (await act('pw', () => api.changePassword(cur, pw), 'Пароль изменён. На других устройствах нужно войти заново.')) { setCur(''); setPw(''); } }}>
          <input type="password" required className="field" placeholder="Текущий пароль" aria-label="Текущий пароль" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />
          <input type="password" required minLength={10} className="field" placeholder="Новый, от 10 символов" aria-label="Новый пароль" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button className="btn-dark h-12 px-5 text-[14.5px]">Сохранить</button>
        </form>
        {note('pw')}
        <button type="button" onClick={() => act('all', api.logoutAll, 'Вы вышли на всех других устройствах.')} className="mt-4 text-[14px] font-semibold text-sky hover:underline">Выйти на всех других устройствах</button>
        {note('all')}
      </Panel>

      <Panel title="Удалить аккаунт" icon={<ShieldAlert size={18} className="text-stop" />}>
        <p className="text-[14.5px] text-text">Аккаунт и всё избранное удалятся без возможности восстановления. Для подтверждения введите пароль.</p>
        <form className="mt-3 flex flex-wrap gap-3" onSubmit={async (e) => { e.preventDefault(); if (confirm('Удалить аккаунт навсегда?') && (await act('del', () => api.deleteAccount(delPw), 'Аккаунт удалён.'))) setUser(null); }}>
          <input type="password" required className="field max-w-[280px]" placeholder="Пароль" aria-label="Пароль для удаления" autoComplete="current-password" value={delPw} onChange={(e) => setDelPw(e.target.value)} />
          <button className="btn h-12 bg-stop px-5 text-[14.5px] text-white hover:bg-[#B92A31]">Удалить навсегда</button>
        </form>
        {note('del')}
      </Panel>
    </div>
  );
}

export default function App() {
  const { user, setUser, refresh } = useAccount();
  return (
    <>
      <Header solid />
      <main className="min-h-[70vh] bg-[radial-gradient(60%_40%_at_80%_0%,rgba(169,162,255,0.25),transparent),radial-gradient(50%_40%_at_10%_10%,rgba(255,176,143,0.22),transparent)] px-5 pb-20 pt-[116px]">
        {user === undefined ? (
          <div className="mx-auto max-w-[440px] space-y-3"><div className="skeleton h-10 w-48 rounded-xl" /><div className="skeleton h-72 rounded-box" /></div>
        ) : user ? (
          <Profile user={user} />
        ) : (
          <Auth onDone={(u) => { setUser(u); void refresh(); }} />
        )}
      </main>
      <Footer />
    </>
  );
}
