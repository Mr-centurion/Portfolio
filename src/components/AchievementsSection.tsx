import React, { useRef } from 'react';
import { ACHIEVEMENTS } from '../data/portfolio';
import { useExhibitScroll } from '../hooks/useExhibitScroll';
import { ArtDecoFrameChrome } from './ArtDecoFrameChrome';
import { RevealSection } from './GalleryReveal';
import { DripHeading, PigmentPalette, ScrubStatement } from './PigmentFlowHeading';

const MILESTONE_PALETTE: PigmentPalette = ['#D4D7DD', '#B08D57', '#C5B9A5'];

export const AchievementsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  useExhibitScroll(sectionRef);

  const heroArtwork = ACHIEVEMENTS[0].artwork;

  return (
    <section
      id="achievements"
      ref={sectionRef}
      style={
        {
          '--c1': MILESTONE_PALETTE[0],
          '--c2': MILESTONE_PALETTE[1],
          '--c3': MILESTONE_PALETTE[2],
        } as React.CSSProperties
      }
      className="relative bg-wall border-t border-stone/20"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-10 pt-24 pb-4">
        <RevealSection>
          <p
            className="reveal-label flow text-[12px] uppercase tracking-[0.15em] mb-4"
            style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
          >
            Achievements
          </p>
          <DripHeading
            as="h2"
            palette={MILESTONE_PALETTE}
            className="font-serif-heading text-[48px] font-normal leading-[1.06]"
          >
            Milestones
          </DripHeading>
        </RevealSection>
      </div>

      {/* Single exhibit featuring Breezing Up (boat in the sea) alongside LeetCode & CodeChef scores */}
      <article
        className="exhibit"
        data-side="left"
        data-ratio={heroArtwork.ratioNum}
        style={
          {
            '--ratio': heroArtwork.ratioNum,
            '--c1': MILESTONE_PALETTE[0],
            '--c2': MILESTONE_PALETTE[1],
            '--c3': MILESTONE_PALETTE[2],
          } as React.CSSProperties
        }
      >
        <div className="exhibit-stage">
          <figure className="exhibit-plate">
            <div className="exhibit-frame">
              <ArtDecoFrameChrome />
              <div className="exhibit-frame-media" data-painting-surface>
                <img src={heroArtwork.src} alt={heroArtwork.alt} loading="lazy" />
                <div className="plate-scrim">
                  <span className="plate-title flow-scrub">Coding Record</span>
                </div>
              </div>
            </div>
            <figcaption className="mt-3 font-serif-heading italic text-[12px] tracking-[0.04em] text-stone">
              {heroArtwork.credit}
            </figcaption>
          </figure>

          <div className="exhibit-info">
            <ScrubStatement text="374+ problems solved on LeetCode and 1609 CodeChef rating across 11 rated contests." />

            <div data-reveal className="space-y-6">
              {ACHIEVEMENTS.map((item) => (
                <div key={item.id} className="space-y-1.5 border-l border-gold/35 pl-4">
                  <p className="text-[12px] uppercase tracking-[0.15em] text-stone">
                    {item.category} ·{' '}
                    <span className="font-serif-heading italic normal-case tracking-[0.04em]">
                      {item.year}
                    </span>
                  </p>
                  {item.issuerUrl ? (
                    <a
                      href={item.issuerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[12px] uppercase tracking-[0.15em] text-ivory cursor-pointer transition-colors duration-300 hover:text-gold underline decoration-gold/60 underline-offset-4 rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall"
                    >
                      {item.issuer} ↗
                    </a>
                  ) : (
                    <p className="text-[12px] uppercase tracking-[0.15em] text-ivory">
                      {item.issuer}
                    </p>
                  )}
                  <p className="font-sans italic text-[16px] text-stone">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};
