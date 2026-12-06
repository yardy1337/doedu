import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { features } from '../../content';
import { Avatar } from '../../lib/ui';

const T = features.timeline;
export function AuditPanel() {
  return (
    <div>
      <ol className="relative">
        <span className="absolute bottom-3 left-[59px] top-3 w-px bg-line" aria-hidden />
        {T.rows.map((r, i) => (
          <motion.li key={r.time} className="relative flex items-center gap-3 py-2.5 text-[13.5px]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
            <span className="tnum w-11 font-mono text-[12px] text-muted">{r.time}</span>
            <span className="relative z-10 h-2 w-2 shrink-0 rounded-full bg-iris" />
            <Avatar av={r.av} size={22} />
            <span className="min-w-0 text-ink-soft">{r.text}</span>
          </motion.li>
        ))}
      </ol>
      <a href="/" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink">
        <Heart size={16} />{T.action}
      </a>
    </div>
  );
}
