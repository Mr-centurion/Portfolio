import React, { useEffect, useRef, useState } from 'react';

/**
 * Observes an element once via IntersectionObserver and adds `.is-visible`
 * so CSS transitions run quietly once without re-triggering.
 */
export function useRevealOnce<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.14
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Container whose descendants trigger staggered CSS reveal classes once on scroll.
 */
export const RevealSection: React.FC<RevealBlockProps> = ({ children, className = '' }) => {
  const [ref, visible] = useRevealOnce<HTMLDivElement>();
  return (
    <div ref={ref} className={`${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
};

interface MaskedLinesProps {
  lines: string[];
  className?: string;
  baseDelayMs?: number;
  staggerMs?: number;
  flow?: boolean;
}

const FLOW_STAGGER_CLASSES = ['flow-1', 'flow-2', 'flow-3', 'flow-4'];

/**
 * Overflow-hidden line mask reveal (800-1000ms cubic-bezier(0.22, 1, 0.36, 1)),
 * optionally carrying scroll-linked `.flow` colour wave staggered ~5% per line.
 */
export const MaskedLines: React.FC<MaskedLinesProps> = ({
  lines,
  className = '',
  baseDelayMs = 0,
  staggerMs = 100,
  flow = true,
}) => {
  return (
    <>
      {lines.map((line, i) => {
        const flowClass = flow
          ? `flow ${FLOW_STAGGER_CLASSES[Math.min(i, FLOW_STAGGER_CLASSES.length - 1)]}`
          : '';
        return (
          <span key={line + i} className="block overflow-hidden">
            <span
              data-flow-stagger={flow ? (i * 0.05).toFixed(2) : undefined}
              className={`reveal-line ${flowClass} ${className}`}
              style={{ '--reveal-delay': `${baseDelayMs + i * staggerMs}ms` } as React.CSSProperties}
            >
              {line}
            </span>
          </span>
        );
      })}
    </>
  );
};
