import { useEffect } from 'react';

/**
 * Fallback scroll driver setting `--p` (0 -> 1) directly on every `.flow` element
 * for browsers without native CSS `animation-timeline: view()`.
 */
export const ColourFlowController: React.FC = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()')) return;

    const tick = () => {
      const vh = window.innerHeight || 1;
      const flowEls = document.querySelectorAll<HTMLElement>('.flow');
      for (const el of flowEls) {
        const rect = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.95 - rect.top) / (vh * 0.38)));
        el.style.setProperty('--p', p.toFixed(4));
      }
    };

    let rafPending = false;
    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(() => {
          tick();
          rafPending = false;
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', tick, { passive: true });
    tick();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', tick);
    };
  }, []);

  return null;
};
