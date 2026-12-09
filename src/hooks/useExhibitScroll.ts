import { useEffect, RefObject } from 'react';

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const FRAME_RATIO = 1.5; // Unified 3:2 landscape silhouette across all exhibit plates

/**
 * Combined sticky exhibit choreography driven by scroll progress `p` (0 -> 1):
 * - 0.00 - 0.15: framed 3:2 painting fades in centered at `min(86vw, 80vh * ratio)`
 * - 0.15 - 0.30: holds big centered
 * - 0.30 - 0.55: settles cleanly to `min(46vw, 50vh * ratio)` gliding 24vw to side (mobile: `min(88vw, 30vh * ratio)` moving -26vh up)
 * - 0.52 - 0.82: only after plate settles, info fades in & gold/silver wave sweeps top-to-bottom uniformly across lines
 * - 0.78 - 0.92: metadata details fade up (`16px -> 0`)
 * - 0.92 - 1.00: holds calmly before next exhibit
 */
export function useExhibitScroll(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const exhibits = Array.from(root.querySelectorAll<HTMLElement>('.exhibit')).map((ex) => {
      const side = ex.dataset.side || 'left';
      return {
        ex,
        plate: ex.querySelector<HTMLElement>('.exhibit-plate'),
        info: ex.querySelector<HTMLElement>('.exhibit-info'),
        titleFlow: ex.querySelector<HTMLElement>('.plate-title'),
        statement: ex.querySelector<HTMLElement>('.exhibit-statement, .exhibit-statement--heroic'),
        reveals: Array.from(ex.querySelectorAll<HTMLElement>('[data-reveal]')),
        ratio: parseFloat(ex.dataset.ratio || String(FRAME_RATIO)) || FRAME_RATIO,
        side,
        dir: side === 'right' ? 1 : -1,
      };
    });

    if (exhibits.length === 0) return;

    const update = () => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const mobile = vw < 768;
      const navEl = document.querySelector('header');
      const navH = navEl ? navEl.offsetHeight : 64;

      for (const { ex, plate, info, titleFlow, statement, reveals, ratio, side, dir } of exhibits) {
        if (!plate) continue;
        const rect = ex.getBoundingClientRect();
        const scrollable = ex.offsetHeight - vh;
        const p = scrollable > 0 ? clamp(-rect.top / scrollable) : 0;

        const isCenteredAbove = mobile || side === 'center';
        const captionH = mobile ? 32 : 36;
        const safeTop = navH + (mobile ? 20 : 32);
        const safeBottom = mobile ? 24 : 36;
        const maxBigH = Math.max(220, Math.min(vh * 0.7, vh - safeTop - safeBottom - captionH));
        const big = Math.min(vw * 0.84, maxBigH * ratio);
        const small = mobile
          ? Math.min(vw * 0.88, vh * 0.3 * ratio)
          : side === 'center'
            ? Math.min(vw * 0.44, vh * 0.31 * ratio)
            : Math.min(vw * 0.46, vh * 0.5 * ratio);

        const appear = easeOutCubic(clamp(p / 0.15));
        const settle = easeInOutCubic(clamp((p - 0.3) / 0.25));

        const initialOffsetY = (safeTop - safeBottom) / 2;
        const xVw = isCenteredAbove ? 0 : dir * lerp(0, 24, settle);
        const settledPlateH = small / ratio + (mobile ? 56 : 70);
        const minCenterOffsetY = -0.5 * vh + settledPlateH / 2 + navH + (mobile ? 18 : 20);
        const targetYPx = Math.max(mobile ? -0.24 * vh : -0.205 * vh, minCenterOffsetY);
        const yPx = isCenteredAbove
          ? lerp(initialOffsetY, targetYPx, settle)
          : lerp(initialOffsetY, initialOffsetY * 0.7, settle);

        plate.style.opacity = String(appear);
        plate.style.setProperty('--w', `${lerp(big, small, settle).toFixed(2)}px`);
        plate.style.transform = `translate(calc(-50% + ${xVw}vw), calc(-50% + ${yPx.toFixed(1)}px))`;

        // Sweep gold/silver wave uniformly from top to bottom over the painting title
        if (titleFlow) {
          titleFlow.style.setProperty('--p', clamp(p / 0.25).toFixed(4));
        }

        // Keep typography hidden until painting finishes settling onto its side (p >= 0.52)
        const infoVisible = easeOutCubic(clamp((p - 0.52) / 0.08));
        if (info) {
          info.style.opacity = String(infoVisible);
          info.style.pointerEvents = p >= 0.54 ? 'auto' : 'none';
        }

        // Uniform top-to-bottom wave across whole statement lines
        if (statement) {
          const sp = clamp((p - 0.54) / 0.28);
          statement.style.setProperty('--p', sp.toFixed(4));
        }

        // Reveal details metadata block
        const dp = easeOutCubic(clamp((p - 0.78) / 0.14));
        reveals.forEach((el) => {
          el.style.opacity = String(dp);
          el.style.transform = `translateY(${(1 - dp) * 16}px)`;
          el.querySelectorAll<HTMLElement>('.flow-scrub').forEach((child) => {
            child.style.setProperty('--p', dp.toFixed(4));
          });
        });
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          update();
          ticking = false;
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, [containerRef]);
}
