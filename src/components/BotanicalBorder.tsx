import React from 'react';

interface DividerProps {
  className?: string;
}

/**
 * Art Deco hairline divider with a centered champagne-brass axial diamond separating gallery rooms.
 */
export const BotanicalDivider: React.FC<DividerProps> = ({ className = '' }) => {
  return (
    <div aria-hidden="true" className={`w-full max-w-6xl mx-auto px-6 sm:px-10 flex items-center gap-3 ${className}`}>
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-stone/25 to-[#d4af63]/45" />
      <span className="h-1.5 w-1.5 rotate-45 border border-[#d4af63]/65 bg-wall" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-stone/25 to-[#d4af63]/45" />
    </div>
  );
};
