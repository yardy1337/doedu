import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { Logo } from './Logo';
import { href } from '../lib/paths';
import { useAccount } from '../lib/account';

const NAV = [
  { label: 'Поиск', to: '#search' },
  { label: 'Как это работает', to: '#how' },
  { label: 'Направления', to: 'routes/' },
  { label: 'Вопросы', to: '#faq' },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Header({ onHome = false }: { onHome?: boolean; solid?: boolean }) {
  const { user } = useAccount();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', esc);
      document.body.style.overflow = '';
    };
  }, [open]);
  const link = (to: string) => (to.startsWith('#') ? (onHome ? to : href('') + to) : href(to));
  const accountLabel = user ? user.name || 'Кабинет' : 'Войти';
  return (
    <header className={`fixed inset-x-0 top-0 z-50 ${open ? 'bg-paper' : 'bg-gradient-to-b from-paper from-40% via-paper/75 to-transparent pb-3'}`}>
      <div className="mx-auto flex h-[68px] max-w-page items-center justify-between px-5">
        <Logo />
        <nav aria-label="Разделы" className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <a key={n.label} href={link(n.to)} className="text-[15px] font-medium text-text transition-colors hover:text-night">{n.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" data-theme-toggle aria-label="Сменить тему: светлая или тёмная" title="Светлая / тёмная тема"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-night ring-1 ring-rule transition hover:ring-night/40">
            <Moon size={17} className="dark:hidden" />
            <Sun size={17} className="hidden dark:block" />
          </button>
          <a href={href('account/')} className="btn-dark hidden h-10 max-w-[200px] px-4 text-[14px] sm:inline-flex">
            <UserRound size={16} className="shrink-0" />
            <span className="truncate">{accountLabel}</span>
          </a>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="m-menu" aria-label={open ? 'Закрыть меню' : 'Меню'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-night ring-1 ring-rule md:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="m-menu" aria-label="Меню" className="overflow-hidden border-t border-rule bg-paper/95 backdrop-blur-xl md:hidden"
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.28 }}>
            <div className="flex flex-col gap-1 px-5 py-4">
              {[...NAV, { label: accountLabel, to: 'account/' }].map((n) => (
                <a key={n.label} href={link(n.to)} onClick={() => setOpen(false)} className="rounded-xl px-2 py-3 font-head text-[22px] font-bold text-night">{n.label}</a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
