import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { ColourFlowController } from './components/ColourFlowController';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BotanicalDivider } from './components/BotanicalBorder';
import { WorkSection } from './components/WorkSection';
import { AchievementsSection } from './components/AchievementsSection';
import { AboutSkillsSection } from './components/AboutSkillsSection';
import { ContactSection } from './components/ContactSection';
import { GalleryTourRail } from './components/GalleryTourRail';
import { ArtDecoCursor } from './components/ArtDecoCursor';

const SECTION_ORDER = ['hero', 'work', 'about', 'skills', 'achievements', 'contact'] as const;

export function App() {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const getElements = () =>
      SECTION_ORDER.map((id) => document.getElementById(id)).filter((el): el is HTMLElement =>
        Boolean(el)
      );

    const updateActiveSection = () => {
      const elements = getElements();
      if (elements.length === 0) return;

      const vh = window.innerHeight || 1;
      const probeY = vh * 0.42;

      let currentId = elements[0].id;
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          currentId = el.id;
        }
      }
      setActiveSection(currentId);
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let lenisRafId = 0;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', updateActiveSection);

      const raf = (time: number) => {
        lenis?.raf(time);
        lenisRafId = requestAnimationFrame(raf);
      };
      lenisRafId = requestAnimationFrame(raf);
    }

    let scrollRafId = 0;
    const onScrollOrResize = () => {
      if (scrollRafId) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = 0;
        updateActiveSection();
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      if (lenisRafId) cancelAnimationFrame(lenisRafId);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;

    setActiveSection(sectionId);

    const focusHeading = () => {
      if (sectionId === 'contact') {
        document.getElementById('contact-heading')?.focus({ preventScroll: true });
      }
    };

    if (lenisRef.current) {
      const topDelta = Math.abs(target.getBoundingClientRect().top);
      if (topDelta < 2) {
        focusHeading();
        return;
      }
      lenisRef.current.scrollTo(target, {
        offset: 0,
        onComplete: focusHeading,
      });
    } else {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      focusHeading();
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-wall text-ivory">
        <ArtDecoCursor />
        <ColourFlowController />

        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:bg-wall focus:border focus:border-gold focus:px-4 focus:py-2 focus:text-[12px] focus:uppercase focus:tracking-[0.15em] focus:text-ivory"
        >
          Skip to content
        </a>

        <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

        <GalleryTourRail activeSection={activeSection} onNavigate={handleNavigate} />

        <main>
          <HeroSection onNavigate={handleNavigate} />

          <BotanicalDivider />

          <WorkSection />

          <BotanicalDivider />

          <AboutSkillsSection />

          <BotanicalDivider />

          <AchievementsSection />
        </main>

        <ContactSection />
      </div>
    </MotionConfig>
  );
}

export default App;
