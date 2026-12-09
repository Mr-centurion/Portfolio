import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_META } from '../data/portfolio';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const ALL_NAV_LINKS = [...SITE_META.navLinks, { id: 'contact', label: 'Contact' }];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [indicator, setIndicator] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const navSection = activeSection === 'skills' ? 'about' : activeSection;
  const navListRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const updateIndicator = () => {
      const listEl = navListRef.current;
      const activeEl = itemRefs.current[navSection];
      if (!listEl || !activeEl) return;

      const listRect = listEl.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      setIndicator({
        left: itemRect.left - listRect.left,
        width: itemRect.width,
        opacity: 1,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [navSection]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 transition-[background-color,border-color,padding] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen ? 'z-[60]' : 'z-50'
        } ${
          scrolled
            ? 'bg-wall/95 border-b border-stone/20 py-4'
            : 'bg-wall/90 border-b border-transparent py-4'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-6xl items-center justify-between px-6 sm:px-10 leading-normal"
        >
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, 'hero')}
            className="md:flex-1 font-serif-heading text-[17px] sm:text-[20px] font-normal tracking-tight text-ivory transition-colors duration-500 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall rounded-[2px]"
          >
            {SITE_META.fullName}
          </a>

          <div className="relative hidden md:flex justify-center">
            <ul ref={navListRef} className="relative flex items-center gap-8 pb-1">
              {ALL_NAV_LINKS.map((link) => {
                const isActive = navSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      ref={(el) => {
                        itemRefs.current[link.id] = el;
                      }}
                      href={`#${link.id}`}
                      onClick={(e) => handleLinkClick(e, link.id)}
                      aria-current={isActive ? 'true' : undefined}
                      className={`inline-block py-1 text-[12px] uppercase tracking-[0.15em] transition-colors duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-wall ${
                        isActive
                          ? 'text-ivory'
                          : 'text-stone hover:text-ivory'
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}

              {/* Smoothly sliding active indicator */}
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.opacity,
                }}
                className="pointer-events-none absolute bottom-0 left-0 h-[1px] bg-gold transition-[transform,width,opacity] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
              />
            </ul>
          </div>

          <div className="hidden md:block md:flex-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-stone/40 text-ivory cursor-pointer transition-colors duration-300 hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-wall flex flex-col justify-center px-8 md:hidden">
          <ul className="space-y-6">
            {ALL_NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={activeSection === link.id ? 'true' : undefined}
                  onClick={(e) => handleLinkClick(e, link.id)}
                  className={`block font-serif-heading text-[48px] leading-none transition-colors ${
                    activeSection === link.id
                      ? 'text-ivory underline decoration-gold underline-offset-8'
                      : 'text-stone hover:text-ivory'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};
