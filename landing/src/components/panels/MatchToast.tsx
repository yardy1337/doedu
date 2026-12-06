import { Check } from 'lucide-react';
import { hero } from '../../content';

const C = hero.panelC;
export function MatchToast() {
  return (
    <div className="flex w-[300px] max-w-full items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-positive-tint">
        <Check size={18} className="text-positive" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-ink">{C.title}</p>
        <p className="truncate text-[12.5px] text-muted">{C.sub}</p>
      </div>
      <a href="/" className="text-[13px] font-semibold text-iris">{C.action}</a>
    </div>
  );
}
