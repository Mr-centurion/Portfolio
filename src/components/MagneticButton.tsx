import React from 'react';

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  download?: string | boolean;
  target?: string;
  rel?: string;
  variant?: 'primary' | 'secondary';
  className?: string;
  ariaLabel?: string;
}

/**
 * Exhibition action control:
 * - Primary: filled ivory (#EDE6D8) with dark text (#0E0D0C)
 * - Secondary: outlined stone/gold hairline on hover
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  href,
  onClick,
  download,
  target,
  rel,
  variant = 'primary',
  className = '',
  ariaLabel,
}) => {
  const baseStyles =
    'group relative inline-flex items-center justify-center gap-2 rounded-[2px] px-6 py-3 text-[12px] uppercase tracking-[0.15em] font-medium cursor-pointer transition-colors duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall';

  const variantStyles =
    variant === 'primary'
      ? 'border border-ivory bg-ivory text-wall hover:border-gold hover:bg-gold hover:text-wall'
      : 'border border-stone/40 bg-transparent text-ivory hover:border-[#d4af63] hover:text-[#f4e1b0]';

  const decoCornerTicks = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -left-[1px] h-1.5 w-1.5 border-t border-l transition-colors duration-300 ${
          variant === 'primary'
            ? 'border-wall/45 group-hover:border-wall/75'
            : 'border-[#d4af63]/55 group-hover:border-[#f4e1b0]'
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[1px] -right-[1px] h-1.5 w-1.5 border-b border-r transition-colors duration-300 ${
          variant === 'primary'
            ? 'border-wall/45 group-hover:border-wall/75'
            : 'border-[#d4af63]/55 group-hover:border-[#f4e1b0]'
        }`}
      />
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        download={download}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {decoCornerTicks}
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variantStyles} ${className}`}
    >
      {decoCornerTicks}
      {children}
    </button>
  );
};
