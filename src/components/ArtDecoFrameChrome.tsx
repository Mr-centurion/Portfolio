import React from 'react';

const CORNER_TRANSFORMS = [
  'top-0 left-0',
  'top-0 right-0 rotate-90',
  'bottom-0 right-0 rotate-180',
  'bottom-0 left-0 -rotate-90',
] as const;

export const ArtDecoCornerBrackets: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <>
    {CORNER_TRANSFORMS.map((pos) => (
      <svg
        key={pos}
        viewBox="0 0 36 36"
        fill="none"
        className={`deco-corner absolute ${pos} w-[24px] h-[24px] sm:w-[36px] sm:h-[36px] ${className}`}
      >
        <path
          d="M2 34 V9.5 H9.5 V2 H34"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeOpacity="0.92"
        />
        <path
          d="M6 34 V13 H13 V6 H34"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.52"
        />
        <path
          d="M11 34 V15.5 H15.5 V11 H34"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeOpacity="0.72"
        />
        <path
          d="M7.5 4.8 L10.2 7.5 L7.5 10.2 L4.8 7.5 Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
      </svg>
    ))}
  </>
);

export const ArtDecoAxialKeystones: React.FC = () => (
  <>
    <svg
      viewBox="0 0 64 14"
      fill="none"
      className="deco-keystone absolute top-[2px] left-1/2 -translate-x-1/2 w-[48px] sm:w-[64px] h-[11px] sm:h-[14px]"
    >
      <line x1="2" y1="6.5" x2="23" y2="6.5" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.58" />
      <line x1="41" y1="6.5" x2="62" y2="6.5" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.58" />
      <path d="M26 6.5 L32 2.2 L38 6.5 L32 10.8 Z" stroke="currentColor" strokeWidth="0.85" fill="#0E0D0C" />
      <path d="M29.8 6.5 L32 4.6 L34.2 6.5 L32 8.4 Z" fill="currentColor" fillOpacity="0.88" />
    </svg>

    <svg
      viewBox="0 0 64 14"
      fill="none"
      className="deco-keystone absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[48px] sm:w-[64px] h-[11px] sm:h-[14px]"
    >
      <line x1="2" y1="7.5" x2="23" y2="7.5" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.58" />
      <line x1="41" y1="7.5" x2="62" y2="7.5" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.58" />
      <path d="M26 7.5 L32 3.2 L38 7.5 L32 11.8 Z" stroke="currentColor" strokeWidth="0.85" fill="#0E0D0C" />
      <path d="M29.8 7.5 L32 5.6 L34.2 7.5 L32 9.4 Z" fill="currentColor" fillOpacity="0.88" />
    </svg>

    <svg
      viewBox="0 0 14 48"
      fill="none"
      className="deco-keystone hidden sm:block absolute left-[2px] top-1/2 -translate-y-1/2 w-[14px] h-[48px]"
    >
      <line x1="6.5" y1="2" x2="6.5" y2="16" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.52" />
      <line x1="6.5" y1="32" x2="6.5" y2="46" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.52" />
      <path d="M6.5 19.5 L10 24 L6.5 28.5 L3 24 Z" fill="currentColor" fillOpacity="0.8" />
    </svg>

    <svg
      viewBox="0 0 14 48"
      fill="none"
      className="deco-keystone hidden sm:block absolute right-[2px] top-1/2 -translate-y-1/2 w-[14px] h-[48px]"
    >
      <line x1="7.5" y1="2" x2="7.5" y2="16" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.52" />
      <line x1="7.5" y1="32" x2="7.5" y2="46" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.52" />
      <path d="M7.5 19.5 L11 24 L7.5 28.5 L4 24 Z" fill="currentColor" fillOpacity="0.8" />
    </svg>
  </>
);

/**
 * Shared 1920s Art Deco brushed-brass corner brackets, inner stepped filigree rules,
 * and axial diamond keystones positioned inside the mat surround of exhibition frames.
 */
export const ArtDecoFrameChrome: React.FC = () => {
  return (
    <div className="deco-chrome pointer-events-none absolute inset-0 z-[2]" aria-hidden="true">
      {/* Continuous stepped inner brass mat fillet */}
      <span className="deco-fillet" />

      <ArtDecoCornerBrackets />
      <ArtDecoAxialKeystones />
    </div>
  );
};
