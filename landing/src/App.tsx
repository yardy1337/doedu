import { useReducedMotion } from 'motion/react';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { LogoStrip } from './sections/LogoStrip';
import { Metrics } from './sections/Metrics';
import { FeatureTabs } from './sections/FeatureTabs';
import { Platform } from './sections/Platform';
import { Testimonials } from './sections/Testimonials';
import { Pricing } from './sections/Pricing';
import { Faq } from './sections/Faq';
import { FinalCta } from './sections/FinalCta';
import { Footer } from './sections/Footer';

export default function App() {
  const reduced = !!useReducedMotion();
  return (
    <>
      <a href="#product" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        К содержимому
      </a>
      <Header />
      <main>
        <Hero reduced={reduced} />
        <LogoStrip reduced={reduced} />
        <Metrics reduced={reduced} />
        <FeatureTabs reduced={reduced} />
        <Platform reduced={reduced} />
        <Testimonials reduced={reduced} />
        <Pricing reduced={reduced} />
        <Faq reduced={reduced} />
        <FinalCta reduced={reduced} />
      </main>
      <Footer reduced={reduced} />
    </>
  );
}
