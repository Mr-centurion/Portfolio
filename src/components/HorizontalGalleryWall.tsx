import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { ArtworkAsset } from '../data/portfolio';
import { ArtDecoFrameChrome } from './ArtDecoFrameChrome';

export interface HorizontalPlateItem {
  id: string;
  eyebrow: string;
  eyebrowSuffix?: string;
  title: string;
  subtitle?: string;
  description: string;
  stack?: string[];
  highlights?: string[];
  artwork: ArtworkAsset;
  reason?: string;
  href?: string;
  ariaLabel?: string;
}

interface HorizontalGalleryWallProps {
  id?: string;
  introLabel: string;
  introHeading: string;
  items: HorizontalPlateItem[];
  className?: string;
  hidePlacardTitle?: boolean;
  techOnlyPlacard?: boolean;
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Sticky horizontal gallery wall with a live gold sweep line bounded to the frame
 * height that washes monochrome plates and plate titles into full colour as you scroll.
 */
export const HorizontalGalleryWall: React.FC<HorizontalGalleryWallProps> = ({
  id,
  introLabel,
  introHeading,
  items,
  className = '',
  hidePlacardTitle = false,
  techOnlyPlacard = false,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const curRef = useRef<HTMLElement>(null);
  const [activeNote, setActiveNote] = useState<HorizontalPlateItem | null>(null);

  useEffect(() => {
    if (!activeNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveNote(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeNote]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    const sweep = sweepRef.current;
    if (!section || !stage || !track) return;

    const frames = Array.from(section.querySelectorAll<HTMLElement>('.hframe'));
    const plates = frames.map((f) => f.closest<HTMLElement>('.hplate'));
    const bar = barRef.current;
    const cur = curRef.current;
    const offQuery = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)');
    let dist = 0;

    const positionSweepVertically = () => {
      const firstFrame = frames[0];
      if (!sweep || !firstFrame) return;
      const sr = stage.getBoundingClientRect();
      const fr = firstFrame.getBoundingClientRect();
      sweep.style.top = `${(fr.top - sr.top).toFixed(1)}px`;
      sweep.style.height = `${fr.height.toFixed(1)}px`;
    };

    const measure = () => {
      if (offQuery.matches) {
        section.style.height = '';
        track.style.transform = '';
        track.style.paddingLeft = '';
        track.style.paddingRight = '';
        frames.forEach((f, i) => {
          f.style.setProperty('--a', '100');
          f.style.setProperty('--b', '100');
          plates[i]?.style.setProperty('--a', '100');
          plates[i]?.style.setProperty('--b', '100');
        });
        return;
      }

      const navEl = document.querySelector('header');
      const navH = navEl ? navEl.offsetHeight : 64;
      section.style.setProperty('--nav-h', `${navH}px`);

      const vw = window.innerWidth || 1;
      const edgePad = vw >= 1280 ? Math.max(vw * 0.03, 134) : vw * 0.03;
      const lastFrame = frames[frames.length - 1];
      const endPad = lastFrame
        ? Math.max(edgePad, (vw - lastFrame.offsetWidth) / 2)
        : edgePad;

      track.style.paddingLeft = `${edgePad.toFixed(1)}px`;
      track.style.paddingRight = `${endPad.toFixed(1)}px`;

      dist = Math.max(0, track.scrollWidth - vw);
      section.style.height = `${Math.round(dist + window.innerHeight)}px`;

      positionSweepVertically();
    };

    const update = () => {
      if (offQuery.matches) return;

      const vw = window.innerWidth || 1;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      const p = scrollable > 0 ? clamp(-rect.top / scrollable) : 0;

      track.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
      if (bar) {
        bar.style.transform = `scaleX(${p})`;
      }

      positionSweepVertically();

      // Sweep line moves across stage left-to-right (50% -> 102% of viewport width)
      const sx = vw * lerp(0.5, 1.02, p);
      if (sweep) {
        sweep.style.transform = `translate3d(${sx}px, 0, 0)`;
        sweep.style.opacity = String(1 - clamp((p - 0.93) / 0.07));
      }

      let best = 0;
      let bestD = Infinity;

      frames.forEach((f, i) => {
        const fr = f.getBoundingClientRect();
        const frac = fr.width > 0 ? clamp((sx - fr.left) / fr.width) : 0;
        const a = frac * 107 - 7; // soft 7% mask feather along the sweep line
        const aStr = a.toFixed(2);
        const bStr = (a + 7).toFixed(2);
        f.style.setProperty('--a', aStr);
        f.style.setProperty('--b', bStr);
        plates[i]?.style.setProperty('--a', aStr);
        plates[i]?.style.setProperty('--b', bStr);

        const d = Math.abs(fr.left + fr.width / 2 - vw / 2);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });

      if (cur) {
        cur.textContent = String(best + 1).padStart(2, '0');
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

    const onResize = () => {
      measure();
      update();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', onResize);
    offQuery.addEventListener('change', onResize);

    measure();
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
      offQuery.removeEventListener('change', onResize);
    };
  }, [items.length]);

  const totalStr = String(items.length).padStart(2, '0');

  return (
    <section
      ref={sectionRef}
      id={id}
      style={
        {
          '--c1': '#D4D7DD',
          '--c2': '#B08D57',
          '--c3': '#C5B9A5',
        } as React.CSSProperties
      }
      className={`hwork bg-wall ${techOnlyPlacard ? 'hwork-tech' : ''} ${className}`}
    >
      <div ref={stageRef} className="hstage">
        <div ref={sweepRef} className="hsweep" aria-hidden="true" />

        <div ref={trackRef} className="htrack">
          <div className="hintro">
            <p className="flow text-[12px] uppercase tracking-[0.15em]">{introLabel}</p>
            <h2 className="flow">{introHeading}</h2>
          </div>

          {items.map((item) => {
            const mediaContent = (
              <div className="hframe-media" data-painting-surface>
                <img
                  className="hart hart-base"
                  src={item.artwork.src}
                  alt={item.artwork.alt}
                  loading="lazy"
                />
                <img
                  className="hart hart-tint"
                  src={item.artwork.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
                <span className="hplate-title">{item.title}</span>
                {item.href && (
                  <span className="hvisit" aria-hidden="true">
                    View repository ↗
                  </span>
                )}
              </div>
            );

            return (
              <article key={item.id} className="hplate" data-ratio="1.5">
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                    className="hframe cursor-pointer"
                  >
                    <ArtDecoFrameChrome />
                    {mediaContent}
                  </a>
                ) : (
                  <div className="hframe">
                    <ArtDecoFrameChrome />
                    {mediaContent}
                  </div>
                )}

                <div className="hplacard">
                  {techOnlyPlacard ? (
                    <>
                      {item.subtitle && <p className="hstack">{item.subtitle}</p>}
                      <p className="hcredit">{item.artwork.credit}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-[12px] uppercase tracking-[0.15em] text-stone">
                        {item.eyebrow}
                        {item.eyebrowSuffix && (
                          <>
                            {' · '}
                            <span className="font-serif-heading italic normal-case tracking-[0.04em]">
                              {item.eyebrowSuffix}
                            </span>
                          </>
                        )}
                      </p>
                      {!hidePlacardTitle && <h3>{item.title}</h3>}
                      {item.subtitle && <p className="hstack">{item.subtitle}</p>}
                      <p className="hdesc">{item.description}</p>
                      <p className="hcredit">
                        {item.artwork.credit}
                        {item.reason && <span className="hreason"> — {item.reason}</span>}
                        {item.highlights && item.highlights.length > 0 && (
                          <>
                            {' · '}
                            <button
                              type="button"
                              onClick={() => setActiveNote(item)}
                              className="inline-flex items-center gap-1 not-italic font-sans text-[10px] uppercase tracking-[0.16em] text-[#d4af63] underline decoration-[#d4af63]/45 underline-offset-4 transition-colors hover:text-[#f4e1b0] cursor-pointer"
                            >
                              Exhibition notes
                            </button>
                          </>
                        )}
                      </p>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="hprogress" aria-hidden="true">
          <span className="count">
            <b ref={curRef} className="text-ivory font-medium">
              01
            </b>{' '}
            / <span>{totalStr}</span>
          </span>
          <span className="hline">
            <i ref={barRef} />
          </span>
        </div>
      </div>

      {activeNote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeNote.title} exhibition notes`}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-wall/85 px-4 sm:px-6 backdrop-blur-md"
          onClick={() => setActiveNote(null)}
        >
          <div
            className="deco-frame relative w-full max-w-2xl border border-[#d4af63]/65 bg-wall p-[18px] sm:p-[24px] shadow-[0_28px_72px_rgba(0,0,0,0.92)]"
            onClick={(e) => e.stopPropagation()}
          >
            <ArtDecoFrameChrome />
            <div className="relative border border-[#d4af63]/30 bg-surface p-6 sm:p-8 max-h-[82vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#d4af63]">
                    {activeNote.eyebrow}
                    {activeNote.eyebrowSuffix ? ` · ${activeNote.eyebrowSuffix}` : ''}
                  </p>
                  <h3 className="mt-1.5 font-serif-heading text-[32px] sm:text-[38px] font-normal leading-tight text-ivory">
                    {activeNote.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNote(null)}
                  aria-label="Close exhibition notes"
                  className="p-2 text-stone hover:text-gold transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-[15px] leading-relaxed text-ivory/90 mb-5">
                {activeNote.description}
              </p>

              {activeNote.stack && activeNote.stack.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {activeNote.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-[1px] border border-[#d4af63]/35 bg-wall/70 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#e8d29d]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {activeNote.highlights && activeNote.highlights.length > 0 && (
                <div className="mb-6">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-stone mb-3">
                    Engineering Notes
                  </p>
                  <ul className="space-y-2.5">
                    {activeNote.highlights.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ivory/80"
                      >
                        <span className="text-[#d4af63] text-[9px] mt-1.5" aria-hidden="true">
                          ◆
                        </span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d4af63]/20 pt-5">
                <p className="font-serif-heading italic text-[12px] text-stone">
                  {activeNote.artwork.credit}
                  {activeNote.reason ? ` — ${activeNote.reason}` : ''}
                </p>
                {activeNote.href && (
                  <a
                    href={activeNote.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#d4af63]/65 bg-wall px-4 py-2 text-[11px] uppercase tracking-[0.15em] text-[#f4e1b0] transition-colors hover:border-[#f0d89d] hover:bg-[#d4af63] hover:text-wall"
                  >
                    <span>View Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
