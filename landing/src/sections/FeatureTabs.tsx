import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { features } from '../content';
import { ReconcilePanel } from '../components/panels/ReconcilePanel';
import { ChecklistPanel } from '../components/panels/ChecklistPanel';
import { FluxPanel } from '../components/panels/FluxPanel';
import { AuditPanel } from '../components/panels/AuditPanel';
import { EASE_SWAP, Eyebrow, H2, Reveal } from '../lib/ui';

const PANELS = [ReconcilePanel, ChecklistPanel, FluxPanel, AuditPanel];
const STEP = 7000;

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

export function FeatureTabs({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hover, setHover] = useState(false);
  const pausedUntil = useRef(0);
  const wide = useWide();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = features.tabs.length;

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!hover && now > pausedUntil.current && !document.hidden) {
        acc += dt;
        if (acc >= STEP) {
          acc = 0;
          setActive((a) => (a + 1) % n);
        }
        setProgress(acc / STEP);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, hover, active, n]);

  const select = (i: number, focus = false) => {
    setActive(i);
    setProgress(0);
    pausedUntil.current = performance.now() + 15000;
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const next = wide ? ['ArrowDown'] : ['ArrowRight'];
    const prev = wide ? ['ArrowUp'] : ['ArrowLeft'];
    if (next.includes(e.key)) { e.preventDefault(); select((active + 1) % n, true); }
    if (prev.includes(e.key)) { e.preventDefault(); select((active - 1 + n) % n, true); }
  };

  const tab = features.tabs[active];
  const Panel = PANELS[active];
  const details = (t: typeof tab) => (
    <>
      <p className="mt-2 text-[16px] leading-[1.6] text-ink-soft">{t.desc}</p>
      <ul className="mt-4 space-y-2">
        {t.bullets.map((b) => (
          <li key={b} className="flex items-start gap-2 text-[15px] text-ink-soft"><Check size={16} className="mt-1 shrink-0 text-iris" />{b}</li>
        ))}
      </ul>
    </>
  );

  return (
    <section id="product" className="py-[88px] md:py-32" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <Reveal reduced={reduced} className="mx-auto max-w-[720px] text-center">
          <Eyebrow>{features.eyebrow}</Eyebrow>
          <H2 className="mt-4">{features.title}</H2>
          <p className="mt-5 text-[18px] text-ink-soft">{features.sub}</p>
        </Reveal>
        <Reveal reduced={reduced} className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div role="tablist" aria-label={features.eyebrow} aria-orientation={wide ? 'vertical' : 'horizontal'} onKeyDown={onKey}
            className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-1 lg:col-span-5 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            {features.tabs.map((t, i) => {
              const on = i === active;
              return wide ? (
                <button key={t.key} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`tab-${t.key}`} aria-selected={on} aria-controls="feature-panel"
                  tabIndex={on ? 0 : -1} onClick={() => select(i)}
                  className={`group relative w-full rounded-panel px-6 py-5 text-left transition-colors ${on ? 'bg-surface shadow-card ring-1 ring-line' : ''}`}>
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                    <span className={`font-display text-[20px] font-semibold ${on ? 'text-ink' : 'text-muted group-hover:text-ink-soft'}`}>{t.title}</span>
                  </span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE_SWAP }} className="overflow-hidden pl-[34px]">
                        {details(t)}
                        <div className="h-4" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {on && !reduced && (
                    <span className="absolute inset-x-6 bottom-3 h-0.5 overflow-hidden rounded-full bg-[#EEEAF6]">
                      <span className="block h-full" style={{ width: `${progress * 100}%`, background: 'linear-gradient(90deg,#FF9E7A,#B39DFF,#8FD3FF)' }} />
                    </span>
                  )}
                </button>
              ) : (
                <button key={t.key} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`tab-${t.key}`} aria-selected={on} aria-controls="feature-panel"
                  tabIndex={on ? 0 : -1} onClick={() => select(i)}
                  className={`h-10 shrink-0 snap-start rounded-full px-4 text-[14px] font-semibold ${on ? 'bg-ink text-white' : 'bg-surface text-ink-soft ring-1 ring-line'}`}>
                  {t.label}
                </button>
              );
            })}
          </div>
          {!wide && (
            <div>
              <h3 className="font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">{tab.title}</h3>
              {details(tab)}
            </div>
          )}
          <div role="tabpanel" id="feature-panel" aria-labelledby={`tab-${tab.key}`}
            className="relative h-[480px] overflow-hidden rounded-frame bg-mist [perspective:1600px] sm:h-[420px] lg:col-span-7 lg:h-[540px]"
            style={{ backgroundImage: 'radial-gradient(circle at 15% 10%, rgba(255,158,122,0.40), transparent 45%), radial-gradient(circle at 95% 40%, rgba(179,157,255,0.35), transparent 45%), radial-gradient(circle at 40% 100%, rgba(143,211,255,0.35), transparent 45%)' }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={tab.key} className="absolute inset-0 flex items-center justify-center"
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 32, rotateY: -14 }}
                animate={reduced || !wide ? { opacity: 1, x: 0, rotateY: 0 } : { opacity: 1, x: 0, rotateX: 4, rotateY: -6 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: 0.5, ease: EASE_SWAP }}>
                <div className="relative w-[94%] [transform-style:preserve-3d] lg:w-[88%]">
                  <div className="glass rounded-panel !bg-white/[0.82] p-5"><Panel /></div>
                  <div className="glass absolute -top-4 right-2 hidden h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-ink [transform:translateZ(60px)] sm:flex lg:-right-4"
                    style={reduced ? undefined : { animation: 'bob 6s ease-in-out infinite' }}>
                    <Sparkles size={14} className="text-iris" />{tab.chip}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
