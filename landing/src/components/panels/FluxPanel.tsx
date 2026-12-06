import { motion } from 'motion/react';
import { features } from '../../content';

const F = features.bars;
export function FluxPanel() {
  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-4 text-[12px] text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#D9D5CE]" />{F.legendA}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-iris" />{F.legendB}</span>
        <span className="ml-auto">{F.note}</span>
      </div>
      <ul className="mt-3 space-y-1">
        {F.rows.map((r, i) => {
          const max = Math.max(r.a, r.b);
          return (
            <motion.li key={r.name} className={`rounded-lg px-2 py-2 ${r.flag ? 'bg-caution-tint' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-ink">{r.name}</span>
                <span className={`tnum font-mono text-[12px] font-semibold ${r.delta.startsWith('+') ? 'text-negative' : 'text-[#0E7A50]'}`}>{r.delta}</span>
              </div>
              <div className="mt-1.5 grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1">
                <span className="h-2.5 rounded bg-[#D9D5CE]" style={{ width: `${(r.a / max) * 100}%` }} />
                <span className="tnum font-mono text-[11px] text-muted">{r.a.toFixed(1)}K</span>
                <span className="h-2.5 rounded bg-iris" style={{ width: `${(r.b / max) * 100}%` }} />
                <span className="tnum font-mono text-[11px] text-muted">{r.b.toFixed(1)}K</span>
              </div>
            </motion.li>
          );
        })}
      </ul>
      <div className="glass absolute -bottom-2 right-0 w-[280px] max-w-[90%] rounded-panel p-4 [transform:translateZ(60px)]">
        <p className="text-[14px] font-semibold text-ink">{F.overlay.title}</p>
        <p className="mt-1 text-[13px] text-ink-soft">{F.overlay.text}</p>
        <div className="mt-3 flex gap-2">
          <a href="/" className="inline-flex h-[30px] items-center rounded-full bg-ink px-3 text-[12.5px] font-semibold text-white">{F.overlay.accept}</a>
          <a href="#platform" className="inline-flex h-[30px] items-center rounded-full border border-line bg-white px-3 text-[12.5px] font-semibold text-ink">{F.overlay.edit}</a>
        </div>
      </div>
    </div>
  );
}
