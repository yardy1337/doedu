import { motion } from 'motion/react';
import { Bus, Car, Circle, Clock, Globe, Heart, Lock, MapPin, Plane, Route, ShieldCheck, Timer, TrainFront, Wallet, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = { Plane, TrainFront, Bus, Car, MapPin, Clock, Wallet, Globe, Route, Timer, Heart, Lock };
import { platform } from '../content';
import { CodeCard } from '../components/panels/CodeCard';
import { Eyebrow, H2, Reveal } from '../lib/ui';

const card = 'rounded-frame p-6 md:p-8 transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-1';
export function Platform({ reduced }: { reduced: boolean }) {
  return (
    <section id="platform" className="py-[88px] md:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <Reveal reduced={reduced} className="max-w-[640px]">
          <Eyebrow>{platform.eyebrow}</Eyebrow>
          <H2 className="mt-4">{platform.title}</H2>
          <p className="mt-5 text-[18px] text-ink-soft">{platform.sub}</p>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Reveal reduced={reduced} className={`${card} bg-surface shadow-card ring-1 ring-line hover:shadow-lift lg:col-span-7`}>
            <h3 className="font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">{platform.transport.title}</h3>
            <p className="mt-2 text-[16px] text-ink-soft">{platform.transport.text}</p>
            <div className="mt-7 grid grid-cols-4 gap-4 sm:grid-cols-6">
              {platform.transport.tiles.map(([icon, label], i) => {
                const Icon = ICONS[icon] ?? Circle;
                return (
                  <div key={label} className="flex flex-col items-center gap-1.5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface shadow-card ring-1 ring-line"
                      style={reduced ? undefined : { animation: `bob-sm 6s ease-in-out ${i * 0.35}s infinite` }}>
                      <Icon size={24} className="text-ink-soft" />
                    </div>
                    <span className="text-center text-[11.5px] text-muted">{label}</span>
                  </div>
                );
              })}
            </div>
          </Reveal>
          <Reveal reduced={reduced} className={`${card} bg-ink lg:col-span-5 lg:row-span-2`}>
            <h3 className="font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-white">{platform.code.title}</h3>
            <p className="mt-2 text-[16px] text-white/70">{platform.code.text}</p>
            <CodeCard reduced={reduced} />
            <p className="mt-5 flex items-center gap-2 text-[12.5px] text-white/60">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-positive" style={reduced ? undefined : { animation: 'pulse-dot 2s ease-out infinite' }} />
              {platform.code.status}
            </p>
          </Reveal>
          <Reveal reduced={reduced} className={`${card} grid gap-6 bg-surface shadow-card ring-1 ring-line hover:shadow-lift md:grid-cols-2 lg:col-span-7`}>
            <div>
              <h3 className="font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">{platform.security.title}</h3>
              <p className="mt-2 text-[16px] text-ink-soft">{platform.security.text}</p>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
              {platform.security.chips.map((c, i) => (
                <motion.li key={c} className="flex h-10 items-center gap-2 rounded-full bg-surface px-3.5 text-[14px] font-medium text-ink ring-1 ring-line"
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                  <ShieldCheck size={16} className="shrink-0 text-positive" />{c}
                </motion.li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
