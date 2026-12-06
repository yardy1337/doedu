import { useCallback, useEffect, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { stories } from '../content';
import { Avatar, EASE_SWAP, Eyebrow, H2, Reveal } from '../lib/ui';

const N = stories.slides.length;
export function Testimonials({ reduced }: { reduced: boolean }) {
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const [hold, setHold] = useState(false);
  const go = useCallback((d: number) => set(([cur]) => [(cur + d + N) % N, d]), []);
  useEffect(() => {
    if (reduced || hold) return;
    const t = setTimeout(() => go(1), 9000);
    return () => clearTimeout(t);
  }, [i, hold, reduced, go]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };
  const s = stories.slides[i];
  const off = reduced ? 0 : 80;
  return (
    <section id="stories" className="bg-mist py-[88px] md:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <Reveal reduced={reduced} className="text-center">
          <Eyebrow>{stories.eyebrow}</Eyebrow>
          <H2 className="mt-4">{stories.title}</H2>
          <p className="mt-4 text-[14px] text-muted">{stories.note}</p>
        </Reveal>
        <Reveal reduced={reduced} className="mx-auto mt-14 max-w-[880px]">
          <div tabIndex={0} role="region" aria-roledescription="carousel" aria-label={stories.title} onKeyDown={onKey}
            onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}
            className="overflow-hidden rounded-xl">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.figure key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} из ${N}`} custom={dir}
                initial={{ opacity: 0, x: dir * off }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -dir * off }}
                transition={{ duration: 0.55, ease: EASE_SWAP }}
                drag={reduced ? false : 'x'} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.18}
                onDragStart={() => setHold(true)}
                onDragEnd={(_, info) => {
                  setHold(false);
                  if (info.offset.x < -80 || info.velocity.x < -400) go(1);
                  else if (info.offset.x > 80 || info.velocity.x > 400) go(-1);
                }}
                className="cursor-grab select-none active:cursor-grabbing">
                <div className="flex gap-1.5" aria-hidden>
                  {[0, 1].map((k) => <span key={k} className="h-6 w-[18px] rounded-[6px_6px_6px_12px]" style={{ background: 'linear-gradient(135deg,#FF9E7A,#B39DFF)' }} />)}
                </div>
                <blockquote className="mt-6 font-display text-[22px] font-medium leading-[1.3] tracking-[-0.02em] text-ink md:text-[clamp(24px,2.8vw,36px)]">
                  {s.quote}
                </blockquote>
                <figcaption className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar av={s.av} size={48} />
                    <div>
                      <p className="text-[16px] font-semibold text-ink">{s.name}</p>
                      <p className="text-[14px] text-muted">{s.role}</p>
                    </div>
                  </div>
                  <span className="grad-border tnum inline-flex h-9 w-fit items-center rounded-full px-4 text-[13.5px] font-semibold text-ink">{s.chip}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="mt-12 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {stories.slides.map((sl, k) => (
                  <button key={sl.name} type="button" aria-label={`Пример ${k + 1}`} aria-current={k === i} onClick={() => set([k, k > i ? 1 : -1])}
                    className="h-2 rounded-full transition-all duration-300"
                    style={{ width: k === i ? 24 : 8, background: k === i ? 'linear-gradient(90deg,#FF9E7A,#B39DFF)' : '#D9D5CE' }} />
                ))}
              </div>
              <span className="tnum font-mono text-[13px] text-muted">{String(i + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
            </div>
            <div className="flex gap-2">
              {[[-1, ArrowLeft, 'Предыдущий'], [1, ArrowRight, 'Следующий']].map(([d, Icon, label]) => {
                const I = Icon as typeof ArrowLeft;
                return (
                  <button key={label as string} type="button" aria-label={label as string} onClick={() => go(d as number)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink ring-1 ring-line transition-colors hover:bg-ink hover:text-white">
                    <I size={18} />
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
