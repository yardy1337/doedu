import { motion } from 'motion/react';
import { CircleCheck, Sparkles } from 'lucide-react';
import { finalCta } from '../content';
import { MeshGradient } from '../components/MeshGradient';
import { EASE_IN, PrimaryPill } from '../lib/ui';

export function FinalCta({ reduced }: { reduced: boolean }) {
  const chip = 'glass absolute hidden h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-ink md:flex';
  return (
    <section id="start" className="mx-auto max-w-container px-5 py-24 sm:px-6">
      <motion.div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-cta ring-1 ring-[rgba(14,21,37,0.06)] md:min-h-[440px]"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduced ? 0.2 : 0.8, ease: EASE_IN }}>
        <MeshGradient seed={7} reduced={reduced} />
        <div className={`${chip} right-10 top-8`} style={reduced ? undefined : { animation: 'bob 6s ease-in-out infinite' }}>
          <Sparkles size={14} className="text-iris" />{finalCta.chipA}
        </div>
        <div className={`${chip} bottom-8 left-10`} style={reduced ? undefined : { animation: 'bob 7s ease-in-out infinite' }}>
          <CircleCheck size={14} className="text-positive" />{finalCta.chipB}
        </div>
        <div className="relative z-10 px-6 py-16 text-center">
          <h2 className="mx-auto max-w-[760px] font-display text-[clamp(36px,4.6vw,64px)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">{finalCta.title}</h2>
          <p className="mx-auto mt-5 max-w-[520px] text-[18px] text-ink-soft">{finalCta.sub}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <PrimaryPill href={finalCta.primary.href} big>{finalCta.primary.label}</PrimaryPill>
            <a href={finalCta.secondary.href} className="inline-flex h-12 items-center justify-center rounded-full border border-white/80 bg-white/60 px-[22px] text-[15.5px] font-semibold text-ink backdrop-blur-md">
              {finalCta.secondary.label}
            </a>
          </div>
          <p className="mt-4 text-[13.5px] font-medium text-ink-soft">{finalCta.small}</p>
        </div>
      </motion.div>
    </section>
  );
}
