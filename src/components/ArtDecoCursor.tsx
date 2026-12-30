import React, { useEffect, useRef } from 'react';

type CursorMode = 'default' | 'interactive' | 'grab' | 'painting';

interface TrailPt {
  x: number;
  y: number;
  t: number;
}

interface Pt {
  x: number;
  y: number;
}

const LIFE_MS = 450;
const MIN_STEP_PX = 3.5;
const MAX_POINTS = 56;

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]';

const OBSCURING_UI_SELECTOR =
  'header, nav, .card, .mobile-pass-pill, [role="dialog"], button, a:not(.hframe)';

const isPointInRoundedRect = (x: number, y: number, rect: DOMRect, radiusPx: number): boolean => {
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return false;
  if (radiusPx <= 0) return true;

  const r = Math.min(radiusPx, rect.width / 2, rect.height / 2);
  const dxLeft = rect.left + r - x;
  const dxRight = x - (rect.right - r);
  const dyTop = rect.top + r - y;
  const dyBottom = y - (rect.bottom - r);

  if (dxLeft > 0 && dyTop > 0) return dxLeft * dxLeft + dyTop * dyTop <= r * r;
  if (dxRight > 0 && dyTop > 0) return dxRight * dxRight + dyTop * dyTop <= r * r;
  if (dxLeft > 0 && dyBottom > 0) return dxLeft * dxLeft + dyBottom * dyBottom <= r * r;
  if (dxRight > 0 && dyBottom > 0) return dxRight * dxRight + dyBottom * dyBottom <= r * r;
  return true;
};

const isElementActuallyVisible = (el: HTMLElement): boolean => {
  let curr: HTMLElement | null = el;
  while (curr && curr !== document.body) {
    const style = window.getComputedStyle(curr);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.2) {
      return false;
    }
    curr = curr.parentElement;
  }
  return true;
};

const serializeClosedRibbon = (pts: Pt[]): string => {
  const n = pts.length;
  if (n < 3) return '';
  const mid = (a: Pt, b: Pt) => `${((a.x + b.x) * 0.5).toFixed(1)} ${((a.y + b.y) * 0.5).toFixed(1)}`;
  let d = `M ${mid(pts[n - 1], pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % n];
    d += ` Q ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${mid(p, next)}`;
  }
  return `${d} Z`;
};

const smoothSpinePass = (src: Pt[]): Pt[] =>
  src.map((p, i) => {
    if (i === 0 || i === src.length - 1) return p;
    return {
      x: src[i - 1].x * 0.25 + p.x * 0.5 + src[i + 1].x * 0.25,
      y: src[i - 1].y * 0.25 + p.y * 0.5 + src[i + 1].y * 0.25,
    };
  });

/**
 * Builds a silky, fast-fading calligraphic ribbon line trailing behind the cursor.
 */
const buildLineRibbonPath = (
  points: TrailPt[],
  now: number,
  coarse: boolean
): { path: string; opacity: number } => {
  if (points.length < 2) return { path: '', opacity: 0 };

  const rev: TrailPt[] = [];
  for (let i = points.length - 1; i >= 0; i--) {
    rev.push(points[i]);
  }

  const clean: TrailPt[] = [rev[0]];
  for (let i = 1; i < rev.length; i++) {
    const prev = clean[clean.length - 1];
    if (Math.hypot(rev[i].x - prev.x, rev[i].y - prev.y) >= 2.2) {
      clean.push(rev[i]);
    }
  }
  if (clean.length < 2) return { path: '', opacity: 0 };

  // Two smoothing passes eliminate polygonal kinks on fast sweeps
  const smooth = smoothSpinePass(smoothSpinePass(clean));

  const baseHalfWidth = coarse ? 17 : 14.5;
  const cumLen: number[] = [0];
  for (let i = 1; i < smooth.length; i++) {
    cumLen.push(cumLen[i - 1] + Math.hypot(smooth[i].x - smooth[i - 1].x, smooth[i].y - smooth[i - 1].y));
  }
  const totalLen = cumLen[cumLen.length - 1];
  if (totalLen < 3.5) return { path: '', opacity: 0 };

  const tangents: Pt[] = [];
  for (let i = 0; i < smooth.length; i++) {
    const a = smooth[Math.max(0, i - 1)];
    const b = smooth[Math.min(smooth.length - 1, i + 1)];
    let tx = b.x - a.x;
    let ty = b.y - a.y;
    const len = Math.hypot(tx, ty);
    if (len > 1e-4) {
      tx /= len;
      ty /= len;
    } else if (tangents.length > 0) {
      tx = tangents[tangents.length - 1].x;
      ty = tangents[tangents.length - 1].y;
    } else {
      tx = 1;
      ty = 0;
    }
    tangents.push({ x: tx, y: ty });
  }

  const rightSide: Pt[] = [];
  const leftSide: Pt[] = [];

  for (let i = 0; i < smooth.length; i++) {
    const u = totalLen > 0 ? cumLen[i] / totalLen : 0;
    const srcIdx = Math.min(clean.length - 1, Math.round((i / Math.max(1, smooth.length - 1)) * (clean.length - 1)));
    const life = Math.max(0, 1 - (now - clean[srcIdx].t) / LIFE_MS);
    const width = Math.max(1.0, baseHalfWidth * Math.pow(1 - u, 1.05) * Math.min(1, life * 1.4));

    const nx = -tangents[i].y;
    const ny = tangents[i].x;
    rightSide.push({ x: smooth[i].x + nx * width, y: smooth[i].y + ny * width });
    leftSide.push({ x: smooth[i].x - nx * width, y: smooth[i].y - ny * width });
  }

  const newestLife = Math.max(0, 1 - (now - clean[0].t) / LIFE_MS);
  const head = smooth[0];
  const headR = baseHalfWidth * Math.min(1, Math.max(0.2, newestLife));
  const fwdX = -tangents[0].x;
  const fwdY = -tangents[0].y;

  const outline: Pt[] = [
    { x: head.x + fwdX * headR, y: head.y + fwdY * headR },
    ...rightSide,
    smooth[smooth.length - 1],
    ...leftSide.slice().reverse(),
  ];

  // Soft fade out during the tail end of LIFE_MS so the line evaporates seamlessly
  const fadeAlpha = Math.min(1, newestLife * 2.4);
  return { path: serializeClosedRibbon(outline), opacity: fadeAlpha };
};

/**
 * Minimalist Art Deco brass diamond pointer + silky, quick-fading reverse-colour
 * line trailing behind the cursor across gallery paintings (`[data-painting-surface]`).
 */
export const ArtDecoCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const touchMq = window.matchMedia('(hover: none), (pointer: coarse)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rootEl = document.documentElement;

    let isFine = finePointerMq.matches;
    let isCoarse = touchMq.matches;
    if (isFine) rootEl.classList.add('has-deco-cursor');

    let rawX = -200;
    let rawY = -200;
    let smoothCursorX = -200;
    let smoothCursorY = -200;
    let smoothHeadX = -200;
    let smoothHeadY = -200;

    let hasPointer = false;
    let pressed = false;
    let currentMode: CursorMode = 'default';
    let lastHoveredPainting: HTMLElement | null = null;
    let rafId = 0;

    const trails = new Map<HTMLElement, TrailPt[]>();

    const setCursorVisible = (visible: boolean) => {
      if (!cursorRef.current) return;
      cursorRef.current.style.opacity = isFine && visible ? '1' : '0';
    };

    const setMode = (nextMode: CursorMode) => {
      if (nextMode === currentMode) return;
      currentMode = nextMode;
      cursorRef.current?.setAttribute('data-mode', nextMode);
    };

    const setPressed = (isDown: boolean) => {
      if (isDown === pressed) return;
      pressed = isDown;
      cursorRef.current?.setAttribute('data-pressed', String(isDown));
    };

    const findHeroDoorwayPainting = (x: number, y: number, hitEl: Element | null): HTMLElement | null => {
      if (hitEl?.closest(OBSCURING_UI_SELECTOR)) return null;
      const heroDoorway = document.querySelector<HTMLElement>(
        '#hero .deco-frame [data-painting-surface]'
      );
      if (!heroDoorway || !isElementActuallyVisible(heroDoorway)) return null;

      const rect = heroDoorway.getBoundingClientRect();
      const radius = parseFloat(window.getComputedStyle(heroDoorway).borderTopLeftRadius) || 0;
      return isPointInRoundedRect(x, y, rect, radius) ? heroDoorway : null;
    };

    const resolvePaintingAt = (x: number, y: number): { painting: HTMLElement | null; hitEl: Element | null } => {
      const hitEl = document.elementFromPoint(x, y);
      let painting = hitEl?.closest<HTMLElement>('[data-painting-surface]') ?? null;
      if (painting && !isElementActuallyVisible(painting)) {
        painting = null;
      }
      if (!painting) {
        painting = findHeroDoorwayPainting(x, y, hitEl);
      }
      return { painting, hitEl };
    };

    const pushLinePoint = (painting: HTMLElement, clientX: number, clientY: number, now: number) => {
      if (reducedMotionMq.matches) return;
      const rect = painting.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = clientX - rect.left;
      const y = clientY - rect.top;

      let pts = trails.get(painting);
      if (!pts) {
        pts = [];
        trails.set(painting, pts);
      }

      const prev = pts[pts.length - 1];
      if (prev) {
        const dx = x - prev.x;
        const dy = y - prev.y;
        const d = Math.hypot(dx, dy);
        if (d < MIN_STEP_PX) return;

        // Dense subdivision prevents straight-line chords during fast cursor flicks
        if (d > 10) {
          const steps = Math.min(20, Math.floor(d / 8));
          for (let i = 1; i < steps; i++) {
            const frac = i / steps;
            pts.push({
              x: prev.x + dx * frac,
              y: prev.y + dy * frac,
              t: prev.t + (now - prev.t) * frac,
            });
          }
        }
      }

      pts.push({ x, y, t: now });
      if (pts.length > MAX_POINTS) {
        pts.splice(0, pts.length - MAX_POINTS);
      }
    };

    const renderLoop = (now: number) => {
      rafId = 0;
      const reduced = reducedMotionMq.matches;

      // Smooth cursor position interpolation at 60/120fps
      if (isFine && hasPointer && cursorRef.current) {
        const cursorEase = reduced ? 1 : 0.58;
        smoothCursorX += (rawX - smoothCursorX) * cursorEase;
        smoothCursorY += (rawY - smoothCursorY) * cursorEase;
        cursorRef.current.style.transform = `translate3d(${smoothCursorX.toFixed(1)}px, ${smoothCursorY.toFixed(1)}px, 0)`;
      }

      // Eased ribbon head follows raw pointer smoothly frame-by-frame inside active painting
      if (lastHoveredPainting && hasPointer) {
        const headEase = reduced ? 1 : 0.48;
        smoothHeadX += (rawX - smoothHeadX) * headEase;
        smoothHeadY += (rawY - smoothHeadY) * headEase;
        pushLinePoint(lastHoveredPainting, smoothHeadX, smoothHeadY, now);
      }

      for (const [painting, pts] of trails) {
        const alive = pts.filter((p) => now - p.t < LIFE_MS);
        trails.set(painting, alive);

        if (alive.length < 2) {
          painting.style.setProperty('--lens-opacity', '0');
          if (alive.length === 0) {
            painting.style.removeProperty('--lens-clip');
            if (painting !== lastHoveredPainting) {
              trails.delete(painting);
            }
          }
          continue;
        }

        const { path, opacity } = buildLineRibbonPath(alive, now, isCoarse);
        if (path && opacity > 0.01) {
          painting.style.setProperty('--lens-clip', `path("${path}")`);
          painting.style.setProperty('--lens-opacity', opacity.toFixed(3));
        } else {
          painting.style.setProperty('--lens-opacity', '0');
        }
      }

      const cursorStillEasing =
        isFine &&
        hasPointer &&
        !reduced &&
        (Math.abs(rawX - smoothCursorX) > 0.2 || Math.abs(rawY - smoothCursorY) > 0.2);

      const headStillGliding =
        Boolean(lastHoveredPainting) &&
        hasPointer &&
        !reduced &&
        (Math.abs(rawX - smoothHeadX) > 0.25 || Math.abs(rawY - smoothHeadY) > 0.25);

      let anyTrailAlive = false;
      for (const pts of trails.values()) {
        if (pts.length > 0) {
          anyTrailAlive = true;
          break;
        }
      }

      if (cursorStillEasing || headStillGliding || anyTrailAlive) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    const scheduleLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      rawX = e.clientX;
      rawY = e.clientY;

      if (e.pointerType !== 'touch' && isFine && !hasPointer) {
        hasPointer = true;
        smoothCursorX = rawX;
        smoothCursorY = rawY;
        smoothHeadX = rawX;
        smoothHeadY = rawY;
        setCursorVisible(true);
      }

      if (pressed && currentMode === 'grab') {
        scheduleLoop();
        return;
      }

      const { painting, hitEl } = resolvePaintingAt(rawX, rawY);
      if (painting && painting !== lastHoveredPainting) {
        smoothHeadX = rawX;
        smoothHeadY = rawY;
        pushLinePoint(painting, rawX, rawY, performance.now());
      }
      lastHoveredPainting = painting;

      if (painting) {
        setMode('painting');
        scheduleLoop();
        return;
      }

      if (e.pointerType !== 'touch') {
        if (hitEl?.closest('.card, [data-cursor="grab"]')) {
          setMode('grab');
        } else if (hitEl?.closest(INTERACTIVE_SELECTOR)) {
          setMode('interactive');
        } else {
          setMode('default');
        }
      }
      scheduleLoop();
    };

    const handlePointerDown = (e: PointerEvent) => {
      rawX = e.clientX;
      rawY = e.clientY;
      if (e.pointerType !== 'touch') setPressed(true);
      const { painting } = resolvePaintingAt(rawX, rawY);
      if (painting) {
        smoothHeadX = rawX;
        smoothHeadY = rawY;
        pushLinePoint(painting, rawX, rawY, performance.now());
        scheduleLoop();
      }
    };

    const handlePointerUp = () => setPressed(false);

    const handleLeave = () => {
      hasPointer = false;
      setPressed(false);
      setCursorVisible(false);
      lastHoveredPainting = null;
    };

    const handleFineChange = (e: MediaQueryListEvent) => {
      isFine = e.matches;
      if (isFine) {
        rootEl.classList.add('has-deco-cursor');
      } else {
        rootEl.classList.remove('has-deco-cursor');
        setCursorVisible(false);
      }
    };

    const handleTouchChange = (e: MediaQueryListEvent) => {
      isCoarse = e.matches;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleLeave);
    document.addEventListener('mouseleave', handleLeave);
    finePointerMq.addEventListener('change', handleFineChange);
    touchMq.addEventListener('change', handleTouchChange);

    return () => {
      rootEl.classList.remove('has-deco-cursor');
      if (rafId) window.cancelAnimationFrame(rafId);
      for (const painting of trails.keys()) {
        painting.style.removeProperty('--lens-clip');
        painting.style.setProperty('--lens-opacity', '0');
      }
      trails.clear();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handleLeave);
      document.removeEventListener('mouseleave', handleLeave);
      finePointerMq.removeEventListener('change', handleFineChange);
      touchMq.removeEventListener('change', handleTouchChange);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="deco-cursor"
      data-mode="default"
      data-pressed="false"
      style={{ opacity: 0 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 26 28" fill="none" className="deco-cursor-svg">
        {/* Classic pointer silhouette styled with stepped Art Deco obsidian & brass inlay */}
        <path
          d="M2 2 L2 21.5 L7.8 16.4 L12.2 25.4 L15.2 24 L10.8 15 L18.2 14.4 Z"
          className="deco-cursor-arrow"
        />
        <path
          d="M4.3 6.2 L4.3 16.9 L8.1 13.7 L13.8 13.2 Z"
          className="deco-cursor-inlay"
        />
        <path
          d="M9.1 10.6 L10.8 12.3 L9.1 14 L7.4 12.3 Z"
          className="deco-cursor-keystone"
        />
      </svg>
    </div>
  );
};
