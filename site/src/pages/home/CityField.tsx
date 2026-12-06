import { useEffect, useId, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { loadCities, suggest, type City } from '../../lib/cities';

type Props = { label: string; value: string; onChange: (name: string, code?: string) => void; error?: string; autoFocus?: boolean };

/** Поле города с подсказками (combobox по WAI-ARIA). */
export function CityField({ label, value, onChange, error, autoFocus }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<City[]>([]);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    loadCities().then(() => alive && (setItems(suggest(value)), setActive(0)));
    return () => { alive = false; };
  }, [value, open]);
  useEffect(() => {
    const out = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    addEventListener('pointerdown', out);
    return () => removeEventListener('pointerdown', out);
  }, []);

  const pick = (c: City) => {
    onChange(c.name, c.code);
    setOpen(false);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && open && items[active]) { e.preventDefault(); pick(items[active]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div ref={wrap} className="relative">
      <label htmlFor={id} className="absolute left-11 top-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-dim">{label}</label>
      <MapPin size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dim" />
      <input
        id={id}
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={open && items[active] ? `${id}-${active}` : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => { setOpen(true); void loadCities(); }}
        onKeyDown={onKey}
        placeholder="Город"
        className={`h-[64px] w-full rounded-xl2 border bg-card pl-11 pr-4 pt-4 text-[17px] font-semibold text-night outline-none transition placeholder:font-normal placeholder:text-dim focus:border-sky focus:ring-4 focus:ring-sky/15 ${error ? 'border-stop' : 'border-rule'}`}
      />
      {error && <p id={`${id}-err`} className="mt-1 text-[12.5px] font-medium text-stop">{error}</p>}
      {open && items.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-[320px] overflow-auto rounded-xl2 bg-card py-1.5 shadow-float ring-1 ring-rule">
          {items.map((c, i) => (
            <li key={c.code} id={`${id}-${i}`} role="option" aria-selected={i === active}
              onPointerDown={(e) => { e.preventDefault(); pick(c); }} onPointerEnter={() => setActive(i)}
              className={`cursor-pointer px-4 py-2.5 ${i === active ? 'bg-sky-soft' : ''}`}>
              <span className="block text-[15px] font-semibold text-night">{c.name}</span>
              <span className="block text-[12.5px] text-dim">{c.region}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
