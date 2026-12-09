import React from 'react';

export type PigmentPalette = [string, string, string];

interface DripHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'figcaption';
  id?: string;
  tabIndex?: number;
  children: React.ReactNode;
  palette: PigmentPalette;
  className?: string;
  wrapClassName?: string;
  scrubbed?: boolean;
  style?: React.CSSProperties;
  dataReveal?: boolean;
  ariaLive?: 'polite' | 'off' | 'assertive';
}

/**
 * Gold & silver colour-wave heading sweeping vertically from top to bottom on scroll.
 */
export const DripHeading: React.FC<DripHeadingProps> = ({
  as = 'h2',
  id,
  tabIndex,
  children,
  palette,
  className = '',
  wrapClassName = '',
  scrubbed = false,
  style,
  dataReveal = false,
  ariaLive,
}) => {
  const Tag = as;

  return (
    <div
      data-reveal={dataReveal ? '' : undefined}
      className={`drip-wrap ${wrapClassName}`}
      style={
        {
          '--c1': palette[0],
          '--c2': palette[1],
          '--c3': palette[2],
          ...style,
        } as React.CSSProperties
      }
    >
      <Tag
        id={id}
        tabIndex={tabIndex}
        aria-live={ariaLive}
        className={`${scrubbed ? 'flow-scrub' : 'flow'} ${className}`}
      >
        {children}
      </Tag>
    </div>
  );
};

interface ScrubStatementProps {
  text: string;
  className?: string;
}

/**
 * Statement paragraph rendered as a single block so the vertical gold/silver wave
 * sweeps cleanly from top to bottom across whole horizontal lines evenly.
 */
export const ScrubStatement: React.FC<ScrubStatementProps> = ({
  text,
  className = 'exhibit-statement',
}) => {
  return <p className={`${className} flow-scrub`}>{text}</p>;
};
