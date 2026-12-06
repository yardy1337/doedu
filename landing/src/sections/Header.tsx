import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { header } from '../content';
import { Logo } from '../components/Logo';
import { EASE_SWAP, PrimaryPill } from '../lib/ui';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = '';
    };
  }, [open]);
  const solid = scrolled || open;
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300"
      style={{
        backgroundColor: solid ? 'rgba(251,250,248,0.78)' : 'transparent',
        borderColor: solid ? 'rgba(14,21,37,0.06)' : 'transparent',
        backdropFilter: solid ? 'blur(14px) saturate(140%)' : 'none',
        WebkitBackdropFilter: solid ? 'blur(14px) saturate(140%)' : 'none',
      }}
    >
      <div className="mx-auto flex h-[72px] max-w-container items-center justify-between px-5 sm:px-6">
        <Logo />
        <nav aria-label="Основная навигация" className="hidden gap-8 lg:flex">
          {header.nav.map((l) => (
            <a key={l.href} href={l.href} className="text-[15px] font-medium text-ink-soft transition-colors hover:text-ink">{l.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <a href={header.signIn.href} className="hidden text-[15px] font-medium text-ink-soft hover:text-ink lg:inline">{header.signIn.label}</a>
          <PrimaryPill href={header.cta.href} className="hidden sm:inline-flex">{header.cta.label}</PrimaryPill>
          <button type="button" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} aria-controls="mobile-sheet"
            onClick={() => setOpen((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/70 text-ink lg:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-sheet" className="overflow-hidden lg:hidden" style={{ background: 'rgba(251,250,248,0.96)', backdropFilter: 'blur(14px)' }}
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_SWAP }}>
            <div className="flex flex-col gap-5 p-6">
              {[...header.nav, header.signIn].map((l, i) => (
                <motion.a key={l.label} href={l.href} onClick={() => setOpen(false)} className="font-display text-[24px] font-semibold text-ink"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  {l.label}
                </motion.a>
              ))}
              <PrimaryPill href={header.cta.href} big className="mt-2 w-full">{header.cta.label}</PrimaryPill>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
