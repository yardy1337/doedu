import { footer } from '../content';
import { Logo } from '../components/Logo';

export function Footer({ reduced }: { reduced: boolean }) {
  return (
    <footer className="border-t border-line bg-canvas pb-10 pt-20">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="col-span-2 flex flex-col items-start gap-5 lg:col-span-4">
            <Logo />
            <p className="max-w-[300px] text-[15px] text-ink-soft">{footer.about}</p>
            <span className="inline-flex h-[30px] items-center gap-2 rounded-full bg-surface px-3 text-[13px] font-medium text-ink ring-1 ring-line">
              <span className="h-2 w-2 rounded-full bg-positive" style={reduced ? undefined : { animation: 'pulse-dot 2s ease-out infinite' }} />
              {footer.status}
            </span>
            <p className="text-[13px] text-muted">{footer.address}</p>
          </div>
          {footer.columns.map((c) => (
            <nav key={c.title} aria-label={c.title} className="lg:col-span-2">
              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-ink">{c.title}</p>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="inline-flex items-center gap-2 text-[14.5px] text-ink-soft transition-colors duration-150 hover:text-ink">
                      {l.label}
                      {l.chip && <span className="rounded-full bg-iris-tint px-2 py-0.5 text-[11px] font-semibold text-iris">{l.chip}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-16 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:justify-between">
          <p className="text-[13px] text-muted">{footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
