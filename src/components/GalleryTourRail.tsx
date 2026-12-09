import React from 'react';

interface GalleryTourRailProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const TOUR_STOPS = [
  { id: 'hero', numeral: 'I', label: 'Entry' },
  { id: 'work', numeral: 'II', label: 'Works' },
  { id: 'about', numeral: 'III', label: 'Curator' },
  { id: 'skills', numeral: 'IV', label: 'Technologies' },
  { id: 'achievements', numeral: 'V', label: 'Milestones' },
  { id: 'contact', numeral: 'VI', label: 'Contact' },
] as const;

/**
 * Unobtrusive left-margin gallery index rail on wide screens allowing visitors
 * to orient and jump smoothly between exhibition rooms.
 */
export const GalleryTourRail: React.FC<GalleryTourRailProps> = ({
  activeSection,
  onNavigate,
}) => {
  return (
    <aside
      aria-label="Exhibition rooms"
      className="pointer-events-none fixed left-3.5 top-1/2 z-40 hidden -translate-y-1/2 xl:flex flex-col items-start gap-2.5"
    >
      {TOUR_STOPS.map((stop) => {
        const active = activeSection === stop.id;
        return (
          <button
            key={stop.id}
            type="button"
            onClick={() => onNavigate(stop.id)}
            aria-label={`Jump to ${stop.label}`}
            aria-current={active ? 'step' : undefined}
            className="pointer-events-auto group flex items-center gap-2 py-0.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold rounded-[2px]"
          >
            <span
              aria-hidden="true"
              className={`inline-block h-2 w-2 rotate-45 border shadow-[0_0_6px_rgba(0,0,0,0.9)] transition-all duration-300 ${
                active
                  ? 'scale-110 border-[#f4e1b0] bg-[#d4af63] shadow-[0_0_8px_rgba(212,175,99,0.6)]'
                  : 'border-stone/60 bg-wall/90 group-hover:border-[#d4af63]/90 group-hover:scale-105'
              }`}
            />
            <span
              className={`rounded-[2px] bg-wall/85 px-2 py-0.5 text-[9.5px] uppercase tracking-[0.18em] backdrop-blur-sm border border-[#d4af63]/25 transition-all duration-300 ${
                active
                  ? 'opacity-100 text-[#f4e1b0] translate-x-0'
                  : 'opacity-0 -translate-x-1 text-stone group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {stop.label}
            </span>
          </button>
        );
      })}
    </aside>
  );
};
