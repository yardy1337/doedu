import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { pricing } from '../content';
import { EASE_IN, EASE_SWAP, Eyebrow, H2, Reveal } from '../lib/ui';

export function Pricing({ reduced }: { reduced: boolean }) {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="pricing" className="py-[88px] md:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <Reveal reduced={reduced} className="mx-auto max-w-[720px] text-center">
          <Eyebrow>{pricing.eyebrow}</Eyebrow>
          <H2 className="mt-4">{pricing.title}</H2>
          <p className="mt-5 text-[18px] text-ink-soft">{pricing.sub}</p>
        </Reveal>
        <div className="mt-8 flex justify-center">
          <div role="radiogroup" aria-label="Период оплаты" className="flex h-11 items-center rounded-full bg-surface p-1 ring-1 ring-line">
            {[false, true].map((y) => (
              <button key={String(y)} type="button" role="radio" aria-checked={yearly === y} onClick={() => setYearly(y)}
                className={`relative flex h-9 items-center gap-2 rounded-full px-4 text-[14.5px] font-semibold ${yearly === y ? 'text-white' : 'text-ink-soft'}`}>
                {yearly === y && <motion.span layoutId="bill-thumb" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{y ? pricing.yearly : pricing.monthly}</span>
                {y && <span className="relative rounded-full bg-[#DDF7EC] px-2 py-0.5 text-[12px] text-[#0E7A50]">{pricing.save}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-12 grid max-w-[480px] grid-cols-1 items-stretch gap-6 lg:max-w-none lg:grid-cols-3">
          {pricing.plans.map((p, i) => {
            const price = yearly ? p.yearly : p.monthly;
            const featured = 'featured' in p && p.featured;
            return (
              <motion.div key={p.name}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: reduced ? 0.2 : 0.7, ease: EASE_IN, delay: reduced ? 0 : i * 0.08 }}
                className={`relative flex flex-col rounded-frame p-6 transition-[transform,box-shadow] duration-[250ms] hover:-translate-y-1 md:p-8 ${
                  featured ? 'grad-border shadow-lift lg:-translate-y-3 lg:hover:-translate-y-4' : 'bg-surface shadow-card ring-1 ring-line hover:shadow-lift'}`}>
                {featured && (
                  <span className="absolute right-6 top-6 inline-flex h-[26px] items-center rounded-full px-3 text-[12px] font-semibold text-ink"
                    style={{ background: 'linear-gradient(135deg,#FF9E7A,#B39DFF,#8FD3FF)' }}>{featured}</span>
                )}
                <h3 className="font-display text-[22px] font-semibold text-ink">{p.name}</h3>
                <p className="mt-1 min-h-[48px] text-[15px] text-ink-soft">{p.desc}</p>
                <div className="mt-7 h-[86px] overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={price.price + price.sub} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25, ease: EASE_SWAP }}>
                      <p className="tnum font-display text-[clamp(40px,4vw,52px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
                        {price.price}{p.perMonth && <span className="font-sans text-[16px] font-medium tracking-normal text-muted"> /мес</span>}
                      </p>
                      <p className="mt-1 text-[13.5px] text-muted">{price.sub}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <a href={p.cta.href} className={`mt-6 inline-flex h-12 w-full items-center justify-center rounded-full text-[15.5px] font-semibold transition ${
                  featured ? 'bg-ink text-white hover:bg-[#1F2940]' : i === 0 ? 'bg-ink text-white hover:bg-[#1F2940]' : 'border border-line text-ink hover:border-ink'}`}>
                  {p.cta.label}
                </a>
                <div className="my-7 h-px bg-line" />
                <ul className="flex-1 space-y-3.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[15px] text-ink-soft"><Check size={16} className="mt-1 shrink-0 text-iris" />{f}</li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
        <p className="mt-10 text-center text-[14px] text-muted">{pricing.footnote}</p>
      </div>
    </section>
  );
}
