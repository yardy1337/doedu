import { TrendingDown } from 'lucide-react';
import { hero } from '../../content';

const B = hero.panelB;
/** Монотонная кривая (Fritsch–Carlson) через точки. */
function monotone(pts: [number, number][]) {
  const n = pts.length;
  const dx: number[] = [], m: number[] = [], t: number[] = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${pts[i][0] + h},${pts[i][1] + t[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - t[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

export function CashPanel() {
  const W = 218, H = 84, [lo, hi] = B.domain;
  const pts = B.points.map((v, i) => [4 + (i * (W - 8)) / (B.points.length - 1), 6 + (1 - (v - lo) / (hi - lo)) * (H - 12)] as [number, number]);
  const line = monotone(pts);
  const last = pts[pts.length - 1];
  return (
    <div className="w-[250px] max-w-full">
      <p className="text-[12.5px] text-muted">{B.label}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="tnum font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">{B.value}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-positive-tint px-2 py-0.5 text-[12px] font-semibold text-[#0E7A50]">
          <TrendingDown size={12} />{B.delta}
        </span>
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="mt-2 max-w-full" aria-hidden>
        <defs>
          <linearGradient id="area-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(179,157,255,0.35)" />
            <stop offset="1" stopColor="rgba(179,157,255,0)" />
          </linearGradient>
        </defs>
        <path d={`${line} L${last[0]},${H} L${pts[0][0]},${H} Z`} fill="url(#area-g)" />
        <path d={line} stroke="#5B4BFF" strokeWidth="2" fill="none" />
        <circle cx={last[0]} cy={last[1]} r="4" fill="#5B4BFF" stroke="#fff" strokeWidth="2" />
      </svg>
      <div className="flex justify-between text-[11px] text-muted"><span>{B.from}</span><span>{B.to}</span></div>
    </div>
  );
}
