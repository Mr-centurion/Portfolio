import React from 'react';
import { ABOUT_CONTENT, SECTION_ARTWORKS, SKILL_CATEGORIES } from '../data/portfolio';
import { RevealSection } from './GalleryReveal';
import { HorizontalGalleryWall, HorizontalPlateItem } from './HorizontalGalleryWall';
import { DripHeading, PigmentPalette } from './PigmentFlowHeading';
import { ScrollExpandPortal } from './ScrollExpandPortal';

const ABOUT_PALETTE: PigmentPalette = ['#D4D7DD', '#B08D57', '#C5B9A5'];

const STACK_ITEMS: HorizontalPlateItem[] = SKILL_CATEGORIES.map((category, idx) => ({
  id: category.id,
  eyebrow: `Discipline 0${idx + 1}`,
  eyebrowSuffix: `0${SKILL_CATEGORIES.length}`,
  title: category.title,
  subtitle: category.skills.join(' · '),
  description: category.statement,
  artwork: category.artwork,
}));

export const AboutSkillsSection: React.FC = () => {
  return (
    <>
      <section
        id="about"
        style={
          {
            '--c1': ABOUT_PALETTE[0],
            '--c2': ABOUT_PALETTE[1],
            '--c3': ABOUT_PALETTE[2],
          } as React.CSSProperties
        }
        className="relative bg-wall"
      >
        {/* Scroll-expanding gallery aperture for Almond Blossom */}
        <ScrollExpandPortal
          src={SECTION_ARTWORKS.about.src}
          alt={SECTION_ARTWORKS.about.alt}
          leftWord="Beyond"
          rightWord="the code"
          title="Curator"
          credit={SECTION_ARTWORKS.about.credit}
          palette={ABOUT_PALETTE}
        />

        {/* CURATOR STATEMENT / ABOUT */}
        <div className="mx-auto max-w-6xl px-6 sm:px-10 pt-10 pb-20 sm:pt-16 sm:pb-24">
          <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p
                className="reveal-label flow text-[12px] uppercase tracking-[0.15em] mb-4"
                style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
              >
                About
              </p>
              <DripHeading
                as="h2"
                palette={ABOUT_PALETTE}
                wrapClassName="mb-4"
                className="font-serif-heading text-[48px] font-normal leading-[1.06]"
              >
                Curator&apos;s Note
              </DripHeading>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="flow font-serif-heading text-[20px] font-normal leading-relaxed">
                {ABOUT_CONTENT.curatorLines.join(' ')}
              </p>

              <p
                className="reveal-fade flow text-[16px] leading-relaxed"
                style={{ '--reveal-delay': '240ms' } as React.CSSProperties}
              >
                {ABOUT_CONTENT.note}
              </p>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* TECHNICAL STACK: HORIZONTAL PINNED GALLERY WALL */}
      <HorizontalGalleryWall
        id="skills"
        introLabel="Disciplines"
        introHeading="Technical Stack"
        items={STACK_ITEMS}
        techOnlyPlacard
        className="border-t border-stone/20"
      />
    </>
  );
};
