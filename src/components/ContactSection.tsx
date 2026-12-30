import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Check, Copy, FileDown } from 'lucide-react';
import { CONTACT_INFO, SECTION_ARTWORKS, SITE_META } from '../data/portfolio';
import { useExhibitScroll } from '../hooks/useExhibitScroll';
import { ArtDecoFrameChrome } from './ArtDecoFrameChrome';
import { HandLightOverlay } from './HandLightOverlay';
import { MagneticButton } from './MagneticButton';
import { DripHeading, ScrubStatement } from './PigmentFlowHeading';

const CONTACT_PALETTE: [string, string, string] = ['#D4D7DD', '#B08D57', '#C5B9A5'];

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const exhibitRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useExhibitScroll(sectionRef);

  const { scrollYProgress } = useScroll({
    target: exhibitRef,
    offset: ['start start', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });

  // Gentle scroll-linked settle centered directly on the gap between Adam & God's fingertips (49.6%, 51.0%)
  const imageScale = useTransform(smooth, [0, 0.6], [1.18, 1.0]);

  // Volumetric gold & ivory light rays emitting between Adam & God's outstretched fingers
  const raysScale = useTransform(smooth, [0, 0.55, 1], [0.7, 2.2, 2.9]);
  const raysRotate = useTransform(smooth, [0, 1], [-6, 24]);
  const raysOpacity = useTransform(smooth, [0, 0.3, 0.72, 1], [0.6, 0.9, 0.4, 0.18]);
  const coreScale = useTransform(smooth, [0, 0.5, 1], [0.75, 1.85, 1.05]);
  const coreOpacity = useTransform(smooth, [0, 0.35, 0.85], [0.9, 0.78, 0.22]);
  // Dim underlying fresco at the start while rays are strongest so the hand light pops
  const dimOpacity = useTransform(smooth, [0, 0.32, 0.68, 0.85], [0.48, 0.42, 0.08, 0]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${CONTACT_INFO.email}`;
    }
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      style={
        {
          '--c1': CONTACT_PALETTE[0],
          '--c2': CONTACT_PALETTE[1],
          '--c3': CONTACT_PALETTE[2],
        } as React.CSSProperties
      }
      className="relative bg-wall border-t border-stone/20"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10 pt-24 pb-2">
        <p className="flow text-[12px] uppercase tracking-[0.15em] mb-4">Visit</p>
        <DripHeading
          as="h2"
          id="contact-heading"
          tabIndex={-1}
          palette={CONTACT_PALETTE}
          className="font-serif-heading text-[48px] font-normal leading-[1.06] focus:outline-none"
        >
          Get in touch
        </DripHeading>
      </div>

      {/* Centered-above pinned exhibit + scroll light radiating between the two hands */}
      <article
        ref={exhibitRef}
        className="exhibit"
        data-side="center"
        data-ratio={SECTION_ARTWORKS.contact.ratioNum}
        style={
          {
            '--ratio': SECTION_ARTWORKS.contact.ratioNum,
            '--c1': CONTACT_PALETTE[0],
            '--c2': CONTACT_PALETTE[1],
            '--c3': CONTACT_PALETTE[2],
          } as React.CSSProperties
        }
      >
        <div className="exhibit-stage">
          <figure className="exhibit-plate">
            <div className="exhibit-frame">
              <ArtDecoFrameChrome />
              <div className="exhibit-frame-media" data-painting-surface>
                <motion.div
                  style={prefersReducedMotion ? undefined : { scale: imageScale }}
                  className="absolute inset-0 origin-[49.6%_51%] will-change-transform"
                >
                  <img
                    src={SECTION_ARTWORKS.contact.src}
                    alt={SECTION_ARTWORKS.contact.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-center"
                  />

                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      style={{ opacity: dimOpacity }}
                      className="pointer-events-none absolute inset-0 bg-[#0B0B0D] will-change-[opacity]"
                    />
                  )}

                  <HandLightOverlay
                    leftPercent="49.6%"
                    topPercent="51%"
                    prefersReducedMotion={prefersReducedMotion}
                    raysScale={raysScale}
                    raysRotate={raysRotate}
                    raysOpacity={raysOpacity}
                    coreScale={coreScale}
                    coreOpacity={coreOpacity}
                  />
                </motion.div>

                <div className="plate-scrim">
                  <span className="plate-title flow-scrub">Contact</span>
                </div>
              </div>
            </div>
            <figcaption className="mt-3 font-serif-heading italic text-[12px] tracking-[0.04em] text-stone text-center">
              {SECTION_ARTWORKS.contact.credit}
            </figcaption>
          </figure>

          <div className="exhibit-info">
            <ScrubStatement
              text={CONTACT_INFO.statement}
              className="exhibit-statement--heroic"
            />

            <div data-reveal className="flex flex-col items-center space-y-5">
              <p className="text-[16px] text-stone">{CONTACT_INFO.location}</p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <MagneticButton variant="primary" href={`mailto:${CONTACT_INFO.email}`}>
                  <span>{CONTACT_INFO.email}</span>
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  onClick={handleCopyEmail}
                  ariaLabel="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy email</span>
                    </>
                  )}
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  href={CONTACT_INFO.resumeUrl}
                  download={CONTACT_INFO.resumeFileName}
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </MagneticButton>
              </div>

              <div className="flex items-center justify-center gap-6 text-[12px] uppercase tracking-[0.15em]">
                <a
                  href={CONTACT_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 cursor-pointer text-ivory transition-colors duration-500 hover:text-gold rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <a
                  href={CONTACT_INFO.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 cursor-pointer text-ivory transition-colors duration-500 hover:text-gold rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall"
                >
                  <span>LeetCode</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                {CONTACT_INFO.linkedin && (
                  <a
                    href={CONTACT_INFO.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 cursor-pointer text-ivory transition-colors duration-500 hover:text-gold rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>

      <div className="mx-auto max-w-6xl px-6 sm:px-10 py-10 border-t border-stone/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px]">
        <span className="flow uppercase tracking-[0.15em]">
          {SITE_META.fullName} · 2026
        </span>
        <span className="flow font-serif-heading italic text-[12px] tracking-[0.04em]">
          Public-domain artworks curated from Wikimedia Commons
        </span>
      </div>
    </footer>
  );
};
