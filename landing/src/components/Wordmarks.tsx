import type { Wordmark } from '../content';

const C = '#8A92A3';
function Glyph({ kind }: { kind: Wordmark['glyph'] }) {
  const p = { width: 22, height: 20, viewBox: '0 0 22 20', 'aria-hidden': true, fill: 'currentColor' } as const;
  switch (kind) {
    case 'chevrons':
      return <svg {...p}><path d="M3 9 11 3l8 6v3l-8-6-8 6z" /><path d="M3 15l8-6 8 6v3l-8-6-8 6z" /></svg>;
    case 'orbit':
      return <svg {...p} fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="10" r="5" fill="currentColor" stroke="none" /><ellipse cx="11" cy="10" rx="10" ry="4" transform="rotate(-25 11 10)" /></svg>;
    case 'peak':
      return <svg {...p}><path d="M11 2 19 15H3z" /><rect x="2" y="16.5" width="18" height="2.5" rx="1" /></svg>;
    case 'crescent':
      return <svg {...p}><path d="M13 2a8 8 0 1 0 6 13A7 7 0 0 1 13 2z" /></svg>;
    case 'diamond':
      return <svg {...p}><rect x="5" y="4" width="12" height="12" rx="1.5" transform="rotate(45 11 10)" /></svg>;
    case 'stack':
      return <svg {...p}><rect x="2" y="2" width="12" height="4" rx="1" /><rect x="5" y="8" width="12" height="4" rx="1" /><rect x="8" y="14" width="12" height="4" rx="1" /></svg>;
    case 'wave':
      return <svg {...p} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M2 13c3-7 6-7 9 0s6 7 9 0" /></svg>;
    case 'kettle':
      return <svg {...p}><path d="M2 16a8 8 0 0 1 16 0z" /><path d="M17 9a3 3 0 0 1 3 3" fill="none" stroke="currentColor" strokeWidth="1.8" /><rect x="1" y="16.5" width="18" height="2" rx="1" /></svg>;
  }
}

export function WordmarkItem({ w }: { w: Wordmark }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-colors duration-200 hover:!text-ink" style={{ color: C }}>
      <Glyph kind={w.glyph} />
      <span className={w.style}>{w.name}</span>
    </span>
  );
}
