import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { metrics } from '../content';

function Counter({ value, decimals, run, delay }: { value: number; decimals: number; run: boolean; delay: number }) {
  const [v, setV] = useState(run ? 0 : value);
  useEffect(() => {
    if (!run) { setV(value); return; }
    let raf = 0;
    const t0 = performance.now() + delay * 1000;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 1400));
      setV(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value, delay]);
  return <>{v.toFixed(decimals)}</>;
}

export function Metrics({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  return (
    <section id="metrics" className="mx-auto max-w-container px-5 sm:px-6">
      <div ref={ref} className="grid grid-cols-2 gap-y-8 border-y border-line py-14 md:grid-cols-4 md:gap-y-0">
        {metrics.map((m, i) => (
          <div key={m.label} className={`px-4 md:px-8 ${i === 0 ? 'md:pl-0' : ''} ${i % 2 === 1 ? 'border-l border-line' : ''} ${i === 2 ? 'md:border-l md:border-line' : ''} ${i >= 2 ? 'border-t border-line pt-8 md:border-t-0 md:pt-0' : ''} ${i % 2 === 0 ? 'pl-0' : ''}`}>
            <p className="tnum font-display text-[clamp(40px,4.4vw,60px)] font-semibold leading-none tracking-[-0.03em] text-ink">
              {inView || reduced ? <Counter value={m.value} decimals={m.decimals} run={!reduced} delay={i * 0.1} /> : '0'}
              <span className="text-[0.6em] text-muted">{m.suffix}</span>
            </p>
            <p className="mt-2 text-[16px] font-medium text-ink">{m.label}</p>
            <p className="mt-1 max-w-[220px] text-[13.5px] text-muted">{m.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
