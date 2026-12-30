import React, { useRef } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArtDecoFrameChrome } from './ArtDecoFrameChrome';
import { PigmentPalette } from './PigmentFlowHeading';

interface ScrollExpandPortalProps {
  src: string;
  alt: string;
  leftWord: string;
  rightWord: string;
  title: string;
  credit: string;
  palette?: PigmentPalette;
}

/**
 * Scroll-expanding gallery aperture for Almond Blossom with crisp muted-gold frame
 * and top-to-bottom scrubbed pigment text inside the stage.
 */
export const ScrollExpandPortal: React.FC<ScrollExpandPortalProps> = ({
  src,
  alt,
  leftWord,
  rightWord,
  title,
  credit,
  palette = ['#D4D7DD', '#B08D57', '#C5B9A5'],
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const creditRef = useRef<HTMLParagraphElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });

  const frameWidth = useTransform(smooth, [0, 0.72], [320, 520]);
  const heightVh = useTransform(smooth, [0, 0.72], ['46svh', '66svh']);
  const imgScale = useTransform(smooth, [0, 1], [1.06, 1.0]);

  const leftX = useTransform(smooth, [0, 0.45], ['0px', '-80px']);
  const rightX = useTransform(smooth, [0, 0.45], ['0px', '80px']);
  const flankOpacity = useTransform(smooth, [0, 0.38], [1, 0]);
  const titleOpacity = useTransform(smooth, [0.42, 0.72], [0, 1]);

  useMotionValueEvent(smooth, 'change', (latest) => {
    const wave = Math.min(1, Math.max(0, (latest - 0.45) / 0.4));
    if (titleWrapRef.current) {
      titleWrapRef.current.style.setProperty('--p', wave.toFixed(4));
    }
    if (creditRef.current) {
      creditRef.current.style.setProperty('--p', wave.toFixed(4));
    }
  });

  return (
    <div
      ref={containerRef}
      style={
        {
          '--c1': palette[0],
          '--c2': palette[1],
          '--c3': palette[2],
        } as React.CSSProperties
      }
      className="relative h-[190vh] bg-wall"
    >
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-x-clip px-6 sm:px-10 pt-14">
        <div className="relative w-full max-w-5xl mx-auto flex items-center justify-center">
          <motion.span
            style={prefersReducedMotion ? undefined : { x: leftX, opacity: flankOpacity }}
            className="hidden md:block absolute left-4 lg:left-8 z-10 font-serif-heading text-[48px] font-normal leading-none text-ivory pointer-events-none select-none"
          >
            {leftWord}
          </motion.span>

          <motion.div
            style={
              prefersReducedMotion
                ? { width: 520, maxWidth: '88vw', height: '64svh', borderRadius: '1px' }
                : {
                    width: frameWidth,
                    maxWidth: '88vw',
                    height: heightVh,
                    borderRadius: '1px',
                  }
            }
            className="deco-frame relative min-w-[260px] min-h-[300px] border border-[#d4af63]/65 bg-wall p-[12px] sm:p-[18px] shadow-[0_20px_42px_-16px_rgba(0,0,0,0.82)] overflow-hidden"
          >
            <ArtDecoFrameChrome />
            <div
              data-painting-surface
              className="relative h-full w-full overflow-hidden rounded-[1px] border border-[#d4af63]/35 bg-surface"
            >
              <motion.img
                src={src}
                alt={alt}
                loading="lazy"
                style={prefersReducedMotion ? undefined : { scale: imgScale }}
                className="absolute inset-0 h-full w-full object-cover object-[50%_10%] origin-[50%_18%] will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-t from-wall/90 via-wall/25 to-transparent"
              />

              <motion.div
                style={prefersReducedMotion ? undefined : { opacity: titleOpacity }}
                className="absolute bottom-6 left-7 right-7 z-[5]"
              >
                <div ref={titleWrapRef} className="drip-wrap drip-scrub">
                  <h2 className="flow-scrub font-serif-heading text-[48px] font-normal leading-[1.04]">
                    {title}
                  </h2>
                </div>
              </motion.div>
            </div>
          </motion.div>

          <motion.span
            style={prefersReducedMotion ? undefined : { x: rightX, opacity: flankOpacity }}
            className="hidden md:block absolute right-4 lg:right-8 z-10 font-serif-heading text-[48px] font-normal leading-none text-ivory pointer-events-none select-none"
          >
            {rightWord}
          </motion.span>
        </div>

        <p
          ref={creditRef}
          className="flow-scrub mt-4 w-full max-w-5xl font-serif-heading italic text-[12px] tracking-[0.04em] text-center"
        >
          {credit}
        </p>
      </div>
    </div>
  );
};
