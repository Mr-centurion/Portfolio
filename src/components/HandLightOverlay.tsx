import React from 'react';
import { motion, MotionValue } from 'framer-motion';

interface HandLightOverlayProps {
  leftPercent: string;
  topPercent: string;
  prefersReducedMotion: boolean | null;
  raysScale: MotionValue<number>;
  raysRotate: MotionValue<number>;
  raysOpacity: MotionValue<number>;
  coreScale: MotionValue<number>;
  coreOpacity: MotionValue<number>;
}

/**
 * Scroll-driven volumetric gold & ivory radial light rays + luminous spark core
 * anchored to an exact focal coordinate inside a painting canvas.
 */
export const HandLightOverlay: React.FC<HandLightOverlayProps> = ({
  leftPercent,
  topPercent,
  prefersReducedMotion,
  raysScale,
  raysRotate,
  raysOpacity,
  coreScale,
  coreOpacity,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
    >
      <motion.div
        style={{
          left: leftPercent,
          top: topPercent,
          ...(prefersReducedMotion
            ? { opacity: 0.45 }
            : { scale: raysScale, rotate: raysRotate, opacity: raysOpacity }),
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-[230%] aspect-square will-change-transform"
      >
        <div
          className="h-full w-full rounded-full blur-[3px]"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, transparent 0deg 6deg, rgba(237, 230, 216, 0.34) 10deg, transparent 14deg 24deg, rgba(176, 141, 87, 0.24) 27deg, transparent 31deg 36deg)',
            WebkitMaskImage:
              'radial-gradient(circle, rgba(0,0,0,1) 2%, rgba(0,0,0,0.8) 24%, rgba(0,0,0,0) 64%)',
            maskImage:
              'radial-gradient(circle, rgba(0,0,0,1) 2%, rgba(0,0,0,0.8) 24%, rgba(0,0,0,0) 64%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{
          left: leftPercent,
          top: topPercent,
          ...(prefersReducedMotion
            ? { opacity: 0.55 }
            : { scale: coreScale, opacity: coreOpacity }),
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full will-change-transform"
      >
        <div
          className="h-full w-full rounded-full blur-[2px]"
          style={{
            background:
              'radial-gradient(circle, rgba(237, 230, 216, 0.92) 0%, rgba(176, 141, 87, 0.55) 30%, rgba(176, 141, 87, 0.14) 56%, transparent 78%)',
          }}
        />
      </motion.div>
    </div>
  );
};
