import { useRef, type PointerEvent } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { hero } from '../content';
import { MeshGradient } from '../components/MeshGradient';
import { HeroClosePanel } from '../components/panels/HeroClosePanel';
import { CashPanel } from '../components/panels/CashPanel';
import { MatchToast } from '../components/panels/MatchToast';
import { EASE_IN, PrimaryPill, TextLink } from '../lib/ui';

export function Hero({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const ry = useSpring(-16, { stiffness: 90, damping: 18 });
  const rx = useSpring(10, { stiffness: 90, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yA = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const yB = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const yC = useTransform(scrollYProgress, [0, 1], [0, -220]);
  const extra = useTransform(scrollYProgress, [0, 1], [0, 8]);
  const rotX = useTransform([rx, extra] as const, ([a, b]: number[]) => a + b);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    ry.set(-16 + nx * 6);
    rx.set(10 - ny * 4);
  };

  const item = (d: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 20 },
    animate: reduced ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: reduced ? { duration: 0.2 } : { duration: 0.8, ease: EASE_IN, delay: d },
  });
  const panelIn = (d: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 80, scale: 0.96 },
    animate: reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 },
    transition: reduced ? { duration: 0.2 } : { duration: 1, ease: EASE_IN, delay: d },
  });
  const bob = (dur: number, delay: number) => (reduced ? undefined : { animation: `bob ${dur}s ease-in-out ${delay}s infinite` });

  return (
    <section id="top" ref={ref} onPointerMove={onMove} className="relative min-h-[760px] overflow-hidden pb-24 pt-[120px] lg:min-h-[880px] lg:pt-[152px]">
      <MeshGradient seed={0} reduced={reduced} />
      <svg className="absolute inset-x-0 bottom-0 z-[5] h-[72px] w-full md:h-[160px]" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden>
        <path d="M0 56 C 360 150, 1080 150, 1440 56 L1440 160 L0 160 Z" fill="#FBFAF8" />
      </svg>
      <div className="relative z-10 mx-auto grid max-w-container grid-cols-1 gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <motion.a {...item(0.05)} href={hero.eyebrow.href}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/80 bg-white/55 pl-1.5 pr-3.5 text-[13.5px] font-medium text-ink backdrop-blur-md">
            <span className="inline-flex h-5 items-center rounded-full bg-ink px-2 text-[11.5px] font-semibold text-white">{hero.eyebrow.badge}</span>
            <span className="truncate">{hero.eyebrow.text}</span>
            <ArrowRight size={14} className="shrink-0" />
          </motion.a>
          <motion.h1 {...item(0.12)} className="mt-6 max-w-[620px] font-display text-[clamp(44px,6vw,84px)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink">
            {hero.titleA}<br className="hidden md:block" /> {hero.titleB}
          </motion.h1>
          <motion.p {...item(0.24)} className="mt-6 max-w-[520px] text-[19px] leading-[1.6] text-ink-soft">{hero.subline}</motion.p>
          <motion.div {...item(0.32)} className="mt-8 flex flex-col items-stretch gap-5 sm:flex-row sm:items-center">
            <PrimaryPill href={hero.primary.href} big>{hero.primary.label}</PrimaryPill>
            <TextLink href={hero.secondary.href} className="justify-center text-[15.5px] text-ink">{hero.secondary.label}</TextLink>
          </motion.div>
          <motion.ul {...item(0.4)} className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] font-medium text-ink-soft">
            {hero.trust.map((t, i) => (
              <li key={t} className="flex items-center gap-2">
                {i > 0 && <span className="h-1 w-1 rounded-full bg-muted" aria-hidden />}{t}
              </li>
            ))}
          </motion.ul>
        </div>
        <div className="mx-auto w-full max-w-[420px] lg:col-span-6 lg:max-w-none">
          <div className="relative h-[440px] [perspective:1800px] lg:h-[540px]">
            <motion.div
              className="absolute inset-0 origin-top scale-[0.82] [transform-style:preserve-3d] lg:scale-100"
              style={reduced ? { rotateX: 6, rotateY: -8 } : { rotateX: rotX, rotateY: ry, rotateZ: 2 }}
            >
              <motion.div {...panelIn(0.2)} style={{ y: reduced ? 0 : yA, z: 0 }} className="absolute left-[6%] top-[96px]">
                <div style={bob(7, 0)}><div className="glass rounded-panel p-5"><HeroClosePanel /></div></div>
              </motion.div>
              <motion.div {...panelIn(0.45)} style={{ y: reduced ? 0 : yB, z: 70 }} className="absolute right-0 top-6">
                <div style={bob(6, 1.2)}><div className="glass rounded-panel p-5"><CashPanel /></div></div>
              </motion.div>
              <motion.div {...panelIn(0.65)} style={{ y: reduced ? 0 : yC, z: 130 }} className="absolute left-0 top-[392px]">
                <div style={bob(8, 2.4)}><div className="glass rounded-panel p-5"><MatchToast /></div></div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
