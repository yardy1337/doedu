import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { getAnnouncement } from '../lib/api';
import type { Announcement as A } from '../lib/types';

const SEEN = 'doedu.announcement.seen';
/** Объявление основателя — плашка внизу экрана, скрывается до следующего нового текста. */
export function Announcement() {
  const [a, setA] = useState<A | null>(null);
  useEffect(() => {
    getAnnouncement()
      .then((x) => {
        let seen: string | null = null;
        try { seen = localStorage.getItem(SEEN); } catch { /* приватный режим */ }
        if (x && x.text !== seen) setA(x);
      })
      .catch(() => {});
  }, []);
  if (!a) return null;
  const close = () => {
    try { localStorage.setItem(SEEN, a.text); } catch { /* приватный режим */ }
    setA(null);
  };
  return (
    <div role="status" className={`fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-[640px] items-start gap-3 rounded-xl2 px-4 py-3 text-[14px] shadow-float ring-1 sm:bottom-5 ${a.level === 'warning' ? 'bg-warn-soft text-[#6B4400] ring-[#F2D58F]' : 'glass text-night'}`}>
      <Megaphone size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1 whitespace-pre-line">{a.text}</p>
      <button type="button" onClick={close} aria-label="Скрыть объявление" className="rounded-full p-0.5 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
  );
}
