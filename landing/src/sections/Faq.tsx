import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { CONTACT_EMAIL, faq } from '../content';
import { EASE_SWAP, H2, Reveal } from '../lib/ui';

export function Faq({ reduced }: { reduced: boolean }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="py-[88px] md:py-32">
      <div className="mx-auto grid max-w-container grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-6">
        <Reveal reduced={reduced} className="lg:col-span-4">
          <div className="lg:sticky lg:top-[120px]">
            <H2>{faq.title}</H2>
            <p className="mt-5 text-[16px] text-ink-soft">
              {faq.text}{' '}
              {CONTACT_EMAIL
                ? <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-iris underline-offset-2 hover:underline">{CONTACT_EMAIL}</a>
                : <a href={faq.link.href} className="font-medium text-iris underline-offset-2 hover:underline">{faq.link.label}</a>}.
            </p>
          </div>
        </Reveal>
        <Reveal reduced={reduced} className="lg:col-span-7 lg:col-start-6">
          <div className="border-t border-line">
            {faq.items.map((it, i) => {
              const on = open === i;
              return (
                <div key={it.q} className="border-b border-line">
                  <h3>
                    <button type="button" id={`faq-q-${i}`} aria-expanded={on} aria-controls={`faq-a-${i}`} onClick={() => setOpen(on ? -1 : i)}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-[19px] font-semibold text-ink">
                      {it.q}
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line">
                        <Plus size={20} className="text-ink-soft transition-transform duration-[250ms]" style={{ transform: on ? 'rotate(45deg)' : 'none' }} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_SWAP }}>
                        <p className="max-w-[600px] pb-6 text-[16px] leading-[1.65] text-ink-soft">{it.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
