import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { Announcement } from '../../components/Announcement';
import { SearchForm, type FormValue } from './SearchForm';
import { Empty, Loading, Results } from './Results';
import { Closing, Directions, Faq, How, Perks, Trust } from './Sections';
import { ApiError, countSearch, searchRoutes } from '../../lib/api';
import { loadCities, resolveCity } from '../../lib/cities';
import { today } from '../../lib/format';
import type { SearchQuery, SearchResult } from '../../lib/types';
import all from '../../directions.json';

const TOP = ['moskva-sankt-peterburg', 'moskva-kazan', 'novosibirsk-moskva', 'moskva-sochi', 'ekaterinburg-moskva', 'moskva-kaliningrad', 'sankt-peterburg-moskva', 'moskva-mineralnye-vody', 'krasnoyarsk-moskva'];
const featured = [...TOP.map((s) => all.find((d) => d.slug === s)).filter(Boolean), ...all].filter((d, i, a) => a.indexOf(d) === i).slice(0, 9) as typeof all;

type State = { kind: 'idle' } | { kind: 'loading' } | { kind: 'ok'; data: SearchResult; q: SearchQuery } | { kind: 'error'; message: string };

export default function App() {
  const reduced = !!useReducedMotion();
  const p = new URLSearchParams(location.search);
  const [form, setForm] = useState<FormValue>({ from: p.get('from') ?? '', to: p.get('to') ?? '', date: p.get('date') && p.get('date')! >= today() ? p.get('date')! : today() });
  const [state, setState] = useState<State>({ kind: 'idle' });
  const ctl = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const run = useCallback(async (v: FormValue & { fromCode: string; toCode: string }) => {
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    setState({ kind: 'loading' });
    const url = new URL(location.href);
    url.search = new URLSearchParams({ from: v.from, to: v.to, date: v.date }).toString();
    url.hash = 'results';
    history.replaceState(null, '', url);
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }));
    try {
      const data = await searchRoutes(v.fromCode, v.toCode, v.date, c.signal);
      data.meta.from.title ||= v.from;
      data.meta.to.title ||= v.to;
      if (c.signal.aborted) return;
      setState({ kind: 'ok', data, q: { from: v.from, to: v.to, date: v.date } });
      countSearch(data.meta.from.title, data.meta.to.title);
    } catch (e) {
      if (c.signal.aborted) return;
      setState({ kind: 'error', message: e instanceof ApiError ? e.message : 'Что-то пошло не так. Попробуйте ещё раз.' });
    }
  }, [reduced]);

  // Ссылка вида ?from=Томск&to=Сочи&date=… сразу открывает поиск
  useEffect(() => {
    if (!form.from || !form.to) return;
    loadCities().then(() => {
      const f = resolveCity(form.from), t = resolveCity(form.to);
      if (f && t && f.code !== t.code) void run({ ...form, from: f.name, to: t.name, fromCode: f.code, toCode: t.code });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const show = state.kind !== 'idle';
  return (
    <>
      <Header onHome />
      <main>
        <section id="search" data-galaxy className="relative overflow-hidden bg-[#061210] pb-24 pt-[112px] md:pb-32 md:pt-[148px]">
          <svg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[56px] w-full md:h-[110px]" viewBox="0 0 1440 110" preserveAspectRatio="none"><path d="M0 110 L0 70 Q 720 -20 1440 70 L1440 110 Z" fill="#F6F0E4" /></svg>
          <div className="relative z-[2] mx-auto max-w-page px-5">
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold text-[#F6F0E4] ring-1 ring-white/15 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-go" />Самолёт · поезд · автобус · попутка
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08 }}
              className="mt-5 max-w-[860px] font-head [text-shadow:0_2px_24px_rgba(6,18,16,.7)] lg:max-w-[640px] text-[clamp(40px,6.4vw,82px)] font-extrabold leading-[1.0] tracking-[-0.04em] text-[#FFF7EA]">
              Доедем туда, куда <span className="text-[#EE9A66]">не летают напрямую.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.16 }}
              className="mt-5 max-w-[580px] text-[18px] leading-relaxed text-[#D9D2C3] [text-shadow:0_1px_14px_rgba(6,18,16,.9)]">
              Собираем путь между городами России из самолётов, поездов, автобусов и попуток — с пересадками, если прямого рейса нет. Бесплатно и без регистрации.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.24 }} className="mt-9">
              <SearchForm value={form} onChange={setForm} onSubmit={run} busy={state.kind === 'loading'} />
            </motion.div>
          </div>
        </section>

        <div id="results" ref={resultsRef} className={show ? 'mx-auto max-w-page px-5 pb-16 pt-6' : 'hidden'}>
          {state.kind === 'loading' && <Loading />}
          {state.kind === 'error' && (
            <Empty title="Не удалось найти маршруты" text={state.message}
              action={<button type="button" className="btn-dark mt-4 h-10 px-5 text-[14px]" onClick={() => document.querySelector<HTMLButtonElement>('form[aria-label="Поиск маршрута"] button[type=submit]')?.click()}><RotateCcw size={15} />Повторить</button>} />
          )}
          {state.kind === 'ok' && <Results key={state.data.meta.from.code + state.data.meta.to.code + state.q.date} data={state.data} search={state.q} />}
        </div>

        <How />
        <Perks />
        <Directions items={featured} />
        <Trust />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <Announcement />
    </>
  );
}
