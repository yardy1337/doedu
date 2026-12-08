import { href } from '../lib/paths';

/** Знак «Доеду»: маршрут с пересадкой — от точки к точке через изгиб. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="dm-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--logo-a)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--logo-b)' }} />
          <stop offset="1" style={{ stopColor: 'var(--logo-c)' }} />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="16" style={{ fill: 'var(--logo-bg)' }} />
      <path d="M8.5 21.5 L13 13.5 L19 18.5 L23.5 10.5" stroke="url(#dm-g)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="8.5" cy="21.5" r="2.3" fill="#fff" />
      <circle cx="23.5" cy="10.5" r="2.3" style={{ fill: 'var(--logo-dot)' }} />
    </svg>
  );
}

export function Logo() {
  return (
    <a href={href('')} className="inline-flex items-center gap-2.5" aria-label="Доеду — на главную">
      <Mark />
      <span className="font-head text-[21px] font-extrabold tracking-[-0.03em] text-night">доеду</span>
    </a>
  );
}
