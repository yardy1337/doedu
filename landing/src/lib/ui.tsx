import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Avatar as Av, Status } from '../content';

export const EASE_IN = [0.16, 1, 0.3, 1] as const;
export const EASE_SWAP = [0.22, 1, 0.36, 1] as const;

export function Avatar({ av, size = 22 }: { av: Av; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-sans font-semibold text-ink"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `linear-gradient(135deg, ${av.from}, ${av.to})` }}
    >
      {av.initials}
    </span>
  );
}

const TONE: Record<Status, string> = {
  positive: 'text-[#0E7A50] bg-positive-tint',
  iris: 'text-iris bg-iris-tint',
  caution: 'text-[#8A5800] bg-caution-tint',
  negative: 'text-[#B4252A] bg-negative-tint',
  muted: 'text-muted bg-mist',
};
export function StatusChip({ tone, children }: { tone: Status; children: ReactNode }) {
  return <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-md px-2 text-[12px] font-semibold ${TONE[tone]}`}>{children}</span>;
}

export function PrimaryPill({ href, children, className = '', big = false }: { href: string; children: ReactNode; className?: string; big?: boolean }) {
  return (
    <a
      href={href}
      className={`group inline-flex items-center justify-center gap-2 rounded-full bg-ink font-sans font-semibold text-white transition duration-200 hover:-translate-y-px hover:bg-[#1F2940] ${
        big ? 'h-12 px-[22px] text-[15.5px]' : 'h-10 px-[18px] text-[14.5px]'
      } ${className}`}
    >
      {children}
      <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-[3px]" />
    </a>
  );
}

export function TextLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={`group inline-flex items-center gap-1.5 font-semibold ${className}`}>
      {children}
      <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-[3px]" />
    </a>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-iris">{children}</p>;
}

export function H2({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-display text-[clamp(34px,4vw,56px)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink ${className}`}>{children}</h2>;
}

/** Появление блока при прокрутке: 0,7 с, когда 20% в зоне видимости. */
export function Reveal({ children, className = '', reduced, delay = 0 }: { children: ReactNode; className?: string; reduced: boolean; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduced ? { duration: 0.2 } : { duration: 0.7, ease: EASE_IN, delay }}
    >
      {children}
    </motion.div>
  );
}

export const Container = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-container px-5 sm:px-6 ${className}`}>{children}</div>
);
