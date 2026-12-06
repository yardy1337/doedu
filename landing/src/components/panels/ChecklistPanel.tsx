import { motion } from 'motion/react';
import { features } from '../../content';
import { Avatar, StatusChip } from '../../lib/ui';

const L = features.checklist;
export function ChecklistPanel() {
  return (
    <div>
      <div className="space-y-3">
        {L.groups.map((g) => (
          <div key={g.label} className="flex items-center gap-3 text-[13.5px]">
            <span className="w-16 font-semibold text-ink">{g.label}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEEAF6]">
              <span className="block h-full rounded-full" style={{ width: `${(g.done / g.total) * 100}%`, background: 'linear-gradient(90deg,#FF9E7A,#B39DFF)' }} />
            </span>
            <span className="tnum w-8 text-right font-mono text-[12px] text-muted">{g.done}/{g.total}</span>
          </div>
        ))}
      </div>
      <ul className="mt-4">
        {L.rows.map((r, i) => (
          <motion.li key={r.name} className="flex min-h-[44px] items-center gap-3 border-t border-line py-1.5 text-[13.5px]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
            <Avatar av={r.av} size={24} />
            <span className="min-w-0 flex-1 truncate text-ink">{r.name}</span>
            <span className="rounded-md bg-mist px-1.5 py-0.5 font-mono text-[11.5px] text-muted">{r.day}</span>
            <span className="flex flex-col items-end gap-0.5">
              <StatusChip tone={r.tone}>{r.state}</StatusChip>
              {r.note && <span className="text-[11px] text-[#B4252A]">{r.note}</span>}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
