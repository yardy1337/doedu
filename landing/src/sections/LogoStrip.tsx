import { logos } from '../content';
import { WordmarkItem } from '../components/Wordmarks';

export function LogoStrip({ reduced }: { reduced: boolean }) {
  return (
    <section id="customers" className="relative pb-20 pt-4">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <p className="text-center text-[14px] font-medium text-muted">{logos.caption}</p>
        {reduced ? (
          <div className="mt-8 flex flex-wrap justify-center gap-x-14 gap-y-10">
            {logos.items.map((w) => <WordmarkItem key={w.name} w={w} />)}
          </div>
        ) : (
          <div className="group mt-8 flex h-14 items-center overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            <div className="flex w-max animate-[marquee_38s_linear_infinite] items-center group-hover:[animation-play-state:paused]">
              {[0, 1].map((k) => (
                <div key={k} aria-hidden={k === 1} className="flex shrink-0 origin-left scale-[0.85] items-center gap-12 pr-12 md:scale-100 md:gap-[72px] md:pr-[72px]">
                  {logos.items.map((w) => <WordmarkItem key={w.name} w={w} />)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
