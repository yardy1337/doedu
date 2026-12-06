import { Circle, CircleCheck, CircleDot } from 'lucide-react';
import { hero } from '../../content';
import { Avatar } from '../../lib/ui';

const A = hero.panelA;
export function HeroClosePanel() {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="w-[440px] max-w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-positive" />
          <span className="text-[15px] font-semibold text-ink">{A.title}</span>
        </div>
        <span className="rounded-full bg-iris-tint px-2.5 py-1 text-[12px] font-semibold text-iris">{A.chip}</span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0">
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden>
            <defs>
              <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FF9E7A" />
                <stop offset="1" stopColor="#B39DFF" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r={r} stroke="#EEEAF6" strokeWidth="6" fill="none" />
            <circle cx="32" cy="32" r={r} stroke="url(#ring-g)" strokeWidth="6" fill="none" strokeLinecap="round"
              strokeDasharray={c} strokeDashoffset={c * (1 - A.ring / 100)} transform="rotate(-90 32 32)" />
          </svg>
          <span className="tnum absolute inset-0 flex items-center justify-center font-display text-[15px] font-semibold text-ink">{A.ringLabel}</span>
        </div>
        <div>
          <p className="tnum text-[15px] font-semibold text-ink">{A.lead}</p>
          <p className="text-[13px] text-muted">{A.leadSub}</p>
        </div>
      </div>
      <div className="my-3 h-px bg-line" />
      <ul>
        {A.rows.map((row) => (
          <li key={row.text} className="flex h-10 items-center gap-2.5 text-[13.5px] text-ink">
            {row.icon === 'done' && <CircleCheck size={16} className="shrink-0 text-positive" />}
            {row.icon === 'review' && <CircleDot size={16} className="shrink-0 text-caution" />}
            {row.icon === 'todo' && <Circle size={16} className="shrink-0 text-muted" />}
            <span className="min-w-0 flex-1 truncate">{row.text}</span>
            <span className="tnum font-mono text-[12px] text-muted">{row.right}</span>
            <Avatar av={row.av} />
          </li>
        ))}
      </ul>
    </div>
  );
}
