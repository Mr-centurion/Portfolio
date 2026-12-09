import React from 'react';
import { ArtDecoFrameChrome } from './ArtDecoFrameChrome';

interface ClassicMuseumFrameProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Art Deco museum exhibition frame:
 * - Stepped brass-gold corner brackets & axial diamond keystones on dark obsidian mat
 * - Crisp inner gold canvas fillet and soft studio shadow
 */
export const ClassicMuseumFrame: React.FC<ClassicMuseumFrameProps> = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`deco-frame relative rounded-[1px] border border-[#d4af63]/65 bg-wall p-[12px] sm:p-[18px] shadow-[0_20px_42px_-16px_rgba(0,0,0,0.82)] transition-colors duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:border-[#f0d89d]/90 group-hover:border-[#f0d89d]/90 ${className}`}
    >
      <ArtDecoFrameChrome />
      <div className="relative overflow-hidden rounded-[1px] border border-[#d4af63]/35 bg-surface">
        {children}
      </div>
    </div>
  );
};
