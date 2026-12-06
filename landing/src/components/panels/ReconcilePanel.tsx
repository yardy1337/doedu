import { motion } from 'motion/react';
import { features } from '../../content';
import { StatusChip } from '../../lib/ui';

const T = features.table;
export function ReconcilePanel() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[15px] font-semibold text-ink">{T.title}</span>
        <span className="rounded-full bg-iris-tint px-2.5 py-1 text-[12px] font-semibold text-iris">{T.chip}</span>
      </div>
      <table className="mt-4 w-full text-left text-[13.5px]">
        <thead>
          <tr className="text-[12px] uppercase tracking-[0.04em] text-muted">
            <th className="pb-2 font-medium">{T.cols[0]}</th>
            <th className="pb-2 text-right font-medium">{T.cols[1]}</th>
            <th className="hidden pb-2 pl-4 font-medium lg:table-cell">{T.cols[2]}</th>
            <th className="pb-2 pl-3 font-medium">{T.cols[3]}</th>
          </tr>
        </thead>
        <tbody>
          {T.rows.map((r, i) => (
            <motion.tr key={r.name} className="h-11 border-t border-line" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
              <td className="pr-2 text-ink">{r.name}</td>
              <td className="tnum whitespace-nowrap text-right font-mono text-[12.5px] text-ink">{r.price}</td>
              <td className="tnum hidden whitespace-nowrap pl-4 font-mono text-[12.5px] text-ink-soft lg:table-cell">{r.time}</td>
              <td className="pl-3"><StatusChip tone={r.tone}>{r.status}</StatusChip></td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
