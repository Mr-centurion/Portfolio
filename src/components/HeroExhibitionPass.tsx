import React, { useEffect, useRef, useState } from 'react';
import { assetUrl, SITE_META } from '../data/portfolio';

/** Shared front face markup reused by desktop hanging pass & mobile pass modal. */
const PassFrontContent: React.FC<{ hasCutout: boolean }> = ({ hasCutout }) => (
  <>
    <span className="front-surface" aria-hidden="true" />
    <span className="pass-slot" aria-hidden="true" />

    <ArtDecoPassPerimeter gradId="decoBrassFoilFront" />
    {!hasCutout && <ArtDecoCrestEmblem className="front-emblem" />}

    {hasCutout && (
      <img
        className="portrait"
        src={CUTOUT_PATH}
        alt={`Portrait of ${SITE_META.fullName}`}
      />
    )}

    <span className="grain" aria-hidden="true" />

    <span className="toprow">
      <span>EXHIBITION</span>
      <span>2026</span>
    </span>

    <span className="pass-flow">
      <span className="who">
        <span className="pass-meta">GALLERY PASS · NO. 001</span>
        <strong>{SITE_META.fullName}</strong>
        <em>{SITE_META.roles}</em>
        <span className="pass-affiliation">Student at Bennett University</span>
      </span>

      <span className="pass-footer">
        <span className="pass-find-label">Find me at</span>
        <a href="mailto:anandvschauhan@gmail.com" className="pass-email">
          anandvschauhan@gmail.com
        </a>
        <span className="pass-location">Based in Delhi, India</span>
      </span>
    </span>

    <span className="rim-glint" aria-hidden="true" />
    <span className="specular" aria-hidden="true" />
    <span className="holo" aria-hidden="true" />
  </>
);

/** Shared back face markup reused by desktop hanging pass & mobile pass modal. */
const PassBackContent: React.FC = () => (
  <>
    <span className="front-surface" aria-hidden="true" />
    <span className="pass-slot" aria-hidden="true" />
    <span className="grain" aria-hidden="true" />

    <ArtDecoPassPerimeter gradId="decoBrassFoilBack" />
    <ArtDecoCrestEmblem className="back-emblem" />

    <span className="toprow">
      <span>CATALOGUE</span>
      <span>XIII WORKS</span>
    </span>

    <span className="pass-flow pass-flow--back">
      <span className="pass-meta">EXHIBITED PAINTINGS</span>

      <ul className="pass-paintings" aria-label="Paintings featured in this gallery">
        {EXHIBITED_PAINTINGS.map((painting) => (
          <li key={painting}>{painting}</li>
        ))}
      </ul>

      <span className="pass-back-colophon">CURATED BY ASC</span>
    </span>

    <span className="rim-glint" aria-hidden="true" />
    <span className="specular" aria-hidden="true" />
    <span className="holo" aria-hidden="true" />
  </>
);

/**
 * Compute realistic 3D flat-ribbon hourglass twist SVG paths (`viewBox 0 0 120 340`)
 * between the V-fold collar (y=308, width 22px centered at x=60) and the wide brass clamp (y=338).
 */
const buildRibbonTwistGeometry = (rotY: number) => {
  const rad = (rotY * Math.PI) / 180;
  const c = Math.cos(rad);
  const absC = Math.abs(c);
  const s = Math.sin(rad);
  const skew = s * 1.4;

  const topY = 298;
  const topL = 49;
  const topR = 71;
  const botHalf = 11 * c;
  const botL = 60 - botHalf;
  const botR = 60 + botHalf;

  if (c >= -0.04) {
    const minL = Math.min(botL, 58.6);
    const maxR = Math.max(botR, 61.4);
    const l = c < 0.14 ? minL : botL;
    const r = c < 0.14 ? maxR : botR;
    const cL = (topL + (l - topL) * 0.5 + skew).toFixed(2);
    const cR = (topR + (r - topR) * 0.5 + skew).toFixed(2);
    const bodyD = `M${topL} ${topY} C${cL} 312 ${l.toFixed(2)} 325 ${l.toFixed(2)} 338 L${r.toFixed(2)} 338 C${r.toFixed(2)} 325 ${cR} 312 ${topR} ${topY} Z`;
    const pinLD = `M${topL + 2.5} ${topY} C${Number(cL) + 2.2 * absC} 312 ${(l + 2.5 * absC).toFixed(2)} 325 ${(l + 2.5 * absC).toFixed(2)} 338`;
    const pinRD = `M${topR - 2.5} ${topY} C${Number(cR) - 2.2 * absC} 312 ${(r - 2.5 * absC).toFixed(2)} 325 ${(r - 2.5 * absC).toFixed(2)} 338`;
    return {
      twisted: false,
      upperD: bodyD,
      lowerD: '',
      pinUpperL: pinLD,
      pinUpperR: pinRD,
      pinLowerL: '',
      pinLowerR: '',
    };
  }

  // Hourglass half-twist: upper ribbon folds through edge waist (y=318), lower flares showing reverse twill
  const waistY = 318;
  const waistHalf = 1.4;
  const wL = 60 - waistHalf + skew * 0.4;
  const wR = 60 + waistHalf + skew * 0.4;
  const backL = Math.min(botL, botR);
  const backR = Math.max(botL, botR);

  const upperD = `M${topL} ${topY} C${topL + 1.2} 308 ${wL.toFixed(2)} 313 ${wL.toFixed(2)} ${waistY} L${wR.toFixed(2)} ${waistY} C${wR.toFixed(2)} 313 ${topR - 1.2} 308 ${topR} ${topY} Z`;
  const lowerD = `M${wL.toFixed(2)} ${waistY} C${wL.toFixed(2)} 325 ${backL.toFixed(2)} 331 ${backL.toFixed(2)} 338 L${backR.toFixed(2)} 338 C${backR.toFixed(2)} 331 ${wR.toFixed(2)} 325 ${wR.toFixed(2)} ${waistY} Z`;

  return {
    twisted: true,
    upperD,
    lowerD,
    pinUpperL: `M${topL + 2.5} ${topY} C${topL + 3} 308 ${(wL + 0.6).toFixed(2)} 313 ${(wL + 0.5).toFixed(2)} ${waistY}`,
    pinUpperR: `M${topR - 2.5} ${topY} C${topR - 3} 308 ${(wR - 0.6).toFixed(2)} 313 ${(wR - 0.5).toFixed(2)} ${waistY}`,
    pinLowerL: `M${(wL + 0.5).toFixed(2)} ${waistY} C${(wL + 0.6).toFixed(2)} 325 ${(backL + 2.5 * absC).toFixed(2)} 331 ${(backL + 2.5 * absC).toFixed(2)} 338`,
    pinLowerR: `M${(wR - 0.5).toFixed(2)} ${waistY} C${(wR - 0.6).toFixed(2)} 325 ${(backR - 2.5 * absC).toFixed(2)} 331 ${(backR - 2.5 * absC).toFixed(2)} 338`,
  };
};

const CLASP_CORE_Z = [-3.4, -2.2, -1.1, 0, 1.1, 2.2, 3.4] as const;

/** Shared extruded 3D brass hardware slice used across rear, bronze core, and front faces. */
const ClaspLayerSvg: React.FC<{
  mode: 'front' | 'core' | 'back';
  zPx: number;
}> = ({ mode, zPx }) => {
  const gradSuffix = `${mode}-${String(zPx).replace('.', '_').replace('-', 'm')}`;
  const isCore = mode === 'core';
  const isBack = mode === 'back';

  return (
    <svg
      viewBox="0 0 54 62"
      className={`strap-hardware-layer ${isCore ? '' : 'strap-hardware-layer--face'}`}
      style={{
        transform: `translateZ(${zPx}px)${isBack ? ' rotateY(180deg)' : ''}`,
      }}
      fill="none"
    >
      <defs>
        <linearGradient id={`brassCyl-${gradSuffix}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isCore ? '#2d200a' : '#3d2c0f'} />
          <stop offset="18%" stopColor={isCore ? '#4e3914' : '#9c7531'} />
          <stop offset="38%" stopColor={isCore ? '#654b1b' : '#f2dfaf'} />
          <stop offset="52%" stopColor={isCore ? '#574016' : '#fff5d6'} />
          <stop offset="74%" stopColor={isCore ? '#433010' : '#b78d42'} />
          <stop offset="100%" stopColor={isCore ? '#231807' : '#281c09'} />
        </linearGradient>
        <linearGradient id={`brassVert-${gradSuffix}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isCore ? '#5c4318' : '#faecc6'} />
          <stop offset="50%" stopColor={isCore ? '#453110' : '#c29548'} />
          <stop offset="100%" stopColor={isCore ? '#271a07' : '#463211'} />
        </linearGradient>
        {!isCore && (
          <radialGradient id={`rivet-${gradSuffix}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor={isBack ? '#e6cc92' : '#fff8e2'} />
            <stop offset="50%" stopColor="#c99e4e" />
            <stop offset="100%" stopColor="#3d2b0c" />
          </radialGradient>
        )}
      </defs>

      {/* Clamp jaw block */}
      <rect
        x="9"
        y="1.5"
        width="36"
        height="15.5"
        rx="2.6"
        fill={`url(#brassCyl-${gradSuffix})`}
        stroke={isCore ? '#241907' : 'rgba(255,245,214,0.58)'}
        strokeWidth="0.7"
      />

      {!isCore && (
        <>
          <line x1="11" y1="3.3" x2="43" y2="3.3" stroke="rgba(255,248,225,0.48)" strokeWidth="0.65" />
          <line x1="11" y1="15.2" x2="43" y2="15.2" stroke="rgba(0,0,0,0.55)" strokeWidth="0.7" />
          {!isBack ? (
            <>
              <rect x="18" y="5.8" width="18" height="7" rx="1.2" fill="#100f0d" stroke="rgba(218,181,108,0.52)" strokeWidth="0.6" />
              <line x1="23.5" y1="6.4" x2="23.5" y2="12.2" stroke="rgba(232,203,140,0.45)" strokeWidth="0.6" />
              <line x1="27" y1="6.4" x2="27" y2="12.2" stroke="rgba(255,242,204,0.75)" strokeWidth="0.75" />
              <line x1="30.5" y1="6.4" x2="30.5" y2="12.2" stroke="rgba(232,203,140,0.45)" strokeWidth="0.6" />
            </>
          ) : (
            <rect x="17" y="5.6" width="20" height="7.4" rx="1.1" fill="rgba(24,18,8,0.42)" stroke="rgba(212,175,99,0.28)" strokeWidth="0.6" />
          )}
          <circle cx="13.5" cy="9.3" r="1.9" fill={`url(#rivet-${gradSuffix})`} stroke="rgba(0,0,0,0.7)" strokeWidth="0.55" />
          <circle cx="40.5" cy="9.3" r="1.9" fill={`url(#rivet-${gradSuffix})`} stroke="rgba(0,0,0,0.7)" strokeWidth="0.55" />
        </>
      )}

      {/* Swivel turret collar */}
      <path
        d="M20.5 17 H33.5 L31.5 22.5 H22.5 Z"
        fill={`url(#brassCyl-${gradSuffix})`}
        stroke={isCore ? '#241907' : 'rgba(255,244,210,0.45)'}
        strokeWidth="0.55"
      />

      {/* Split jump ring */}
      <circle
        cx="27"
        cy="27"
        r="5.2"
        stroke={`url(#brassCyl-${gradSuffix})`}
        strokeWidth="2.6"
        fill="none"
      />

      {/* Heavy trigger lobster claw hooking through card slot */}
      <path
        d="M23.5 31.5 C20 33.5 19.5 39 19.5 45.5 C19.5 52 22.5 55.5 27 55.5 C31.5 55.5 34.2 52 34.2 46 C34.2 40.5 32.5 35.5 30.2 31.5"
        stroke={`url(#brassCyl-${gradSuffix})`}
        strokeWidth="3.9"
        strokeLinecap="round"
        fill="none"
      />
      {!isCore && (
        <path
          d="M23.5 31.5 C20 33.5 19.5 39 19.5 45.5 C19.5 52 22.5 55.5 27 55.5 C31.5 55.5 34.2 52 34.2 46"
          stroke="rgba(255,248,225,0.58)"
          strokeWidth="0.7"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Spring-gate thumb trigger lever (mirrored on rotated rear plate to match extruded core) */}
      <path
        d={
          isBack
            ? 'M19.8 37.5 L14.8 39.2 L15.4 41.2 L19.8 40.8 Z'
            : 'M34.2 37.5 L39.2 39.2 L38.6 41.2 L34.2 40.8 Z'
        }
        fill={`url(#brassVert-${gradSuffix})`}
        stroke={isCore ? '#241907' : 'rgba(255,245,214,0.52)'}
        strokeWidth="0.45"
      />
    </svg>
  );
};

interface HeroExhibitionPassProps {
  dropRef: React.RefObject<HTMLDivElement | null>;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  active?: boolean;
}

const CUTOUT_PATH = assetUrl('/anand-cutout.webp');

const EXHIBITED_PAINTINGS = [
  'Ulysses Deriding Polyphemus',
  'Napoleon Crossing the Alps',
  'Oath of the Horatii',
  'The School of Athens',
  'Luncheon of the Boating Party',
  'Bell Rock Lighthouse',
  'Breezing Up (A Fair Wind)',
  'The Starry Night',
  'Venice, Madonna della Salute',
  'Island Palaces in Udaipur',
  'Water Lilies & Japanese Bridge',
  'The Gare Saint-Lazare',
  'The Creation of Adam',
] as const;

/** Stepped Geometric Art Deco Brass-Gold Perimeter Frame shared symmetrically across both faces. */
const ArtDecoPassPerimeter: React.FC<{ gradId: string }> = ({ gradId }) => (
  <svg
    viewBox="0 0 240 336"
    aria-hidden="true"
    className="front-deco-frame pointer-events-none absolute inset-0 z-[2] h-full w-full"
    fill="none"
  >
    <defs>
      <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="rgba(244,225,176,0.72)" />
        <stop offset="50%" stopColor="rgba(196,154,84,0.52)" />
        <stop offset="100%" stopColor="rgba(244,225,176,0.72)" />
      </linearGradient>
    </defs>

    {/* Outer Deco border notched neatly around top punch slot */}
    <path
      d="M95 11 H21 V18 H14 V25 H11 V311 H14 V318 H21 V325 H219 V318 H226 V311 H229 V25 H226 V18 H219 V11 H145"
      stroke={`url(#${gradId})`}
      strokeWidth="0.9"
    />
    {/* Inner stepped architectural hairline */}
    <path
      d="M99 16 H26 V22 H19 V29 H16 V307 H19 V314 H26 V320 H214 V314 H221 V307 H224 V29 H221 V22 H214 V16 H141"
      stroke="rgba(212,175,99,0.28)"
      strokeWidth="0.65"
    />

    {/* Top slot Deco pediment & bottom border diamond nested in outer track */}
    <path
      d="M95 11 L101 23 H139 L145 11"
      stroke="rgba(232,203,140,0.45)"
      strokeWidth="0.7"
    />
    <path d="M120 319.5 L122.5 322.5 L120 325.5 L117.5 322.5 Z" fill="rgba(212,175,99,0.58)" />

    {/* Symmetrical corner pin diamonds */}
    <path d="M21 23 L23.5 25.5 L21 28 L18.5 25.5 Z" fill="rgba(212,175,99,0.46)" />
    <path d="M219 23 L221.5 25.5 L219 28 L216.5 25.5 Z" fill="rgba(212,175,99,0.46)" />
    <path d="M21 308 L23.5 310.5 L21 313 L18.5 310.5 Z" fill="rgba(212,175,99,0.46)" />
    <path d="M219 308 L221.5 310.5 L219 313 L216.5 310.5 Z" fill="rgba(212,175,99,0.46)" />

    {/* Symmetrical side axis diamonds */}
    <path d="M13.5 164 L16 168 L13.5 172 L11 168 Z" fill="rgba(212,175,99,0.5)" />
    <path d="M226.5 164 L229 168 L226.5 172 L224 168 Z" fill="rgba(212,175,99,0.5)" />
  </svg>
);

/** Radiating Art Deco octagon medallion with symmetrically centered ASC monogram. */
const ArtDecoCrestEmblem: React.FC<{ className?: string }> = ({ className = 'front-emblem' }) => (
  <span className={className} aria-hidden="true">
    <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
      {[0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165].map((deg) => (
        <line
          key={deg}
          x1="60"
          y1="10"
          x2="60"
          y2="110"
          transform={`rotate(${deg} 60 60)`}
          stroke={deg % 30 === 0 ? 'rgba(218,181,108,0.2)' : 'rgba(237,230,216,0.07)'}
          strokeWidth={deg % 30 === 0 ? '0.7' : '0.45'}
        />
      ))}
      <polygon
        points="60,14 92,28 106,60 92,92 60,106 28,92 14,60 28,28"
        fill="rgba(16,16,19,0.86)"
        stroke="rgba(218,181,108,0.36)"
        strokeWidth="0.8"
      />
      <polygon
        points="60,22 86,34 98,60 86,86 60,98 34,86 22,60 34,34"
        stroke="rgba(237,230,216,0.16)"
        strokeWidth="0.6"
      />
      <path
        d="M60 24 L96 60 L60 96 L24 60 Z"
        stroke="rgba(218,181,108,0.38)"
        strokeWidth="0.75"
        fill="rgba(14,14,17,0.74)"
      />
      <circle
        cx="60"
        cy="60"
        r="20"
        fill="#121215"
        stroke="rgba(232,203,140,0.45)"
        strokeWidth="0.85"
      />
      <text
        x="60"
        y="60"
        textAnchor="middle"
        dominantBaseline="central"
        fill="rgba(238,214,158,0.88)"
        fontSize="11.5"
        letterSpacing="1.2"
        fontWeight="500"
        fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
      >
        ASC
      </text>
    </svg>
  </span>
);

/**
 * Interactive visitor gallery pass with ultra-reactive 60fps spring lanyard physics:
 * - Entry: swoops in from close-up 3D foreground onto the ceiling strap with bounce.
 * - Hover reactivity: brushing cursor across the pass immediately pitches, rolls, and
 *   wind-nudges the hanging card + drives conic holographic foil on both faces.
 * - Drag & fling: direct elastic 1:1 follow, stretchable strap, 3D swivel clasp spin
 *   (supports full 360° loops), and lively damped rebound oscillations on release.
 * - Flip: snappy spring-driven 3D 180deg flip revealing a crisp geometric gallery back.
 */
export const HeroExhibitionPass: React.FC<HeroExhibitionPassProps> = ({
  dropRef,
  scrollRef,
  active = true,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [hasCutout, setHasCutout] = useState(false);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const [mobileFlipped, setMobileFlipped] = useState(false);
  const passRef = useRef<HTMLDivElement>(null);
  const strapGroupRef = useRef<HTMLDivElement>(null);
  const strapWeaveRef = useRef<HTMLSpanElement>(null);
  const ribbonUpperRef = useRef<SVGPathElement>(null);
  const ribbonLowerRef = useRef<SVGPathElement>(null);
  const pinUpperLRef = useRef<SVGPathElement>(null);
  const pinUpperRRef = useRef<SVGPathElement>(null);
  const pinLowerLRef = useRef<SVGPathElement>(null);
  const pinLowerRRef = useRef<SVGPathElement>(null);
  const ribbonWaistGlowRef = useRef<SVGEllipseElement>(null);
  const claspRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLSpanElement>(null);

  const flippedTargetRef = useRef(0);
  const physRef = useRef({
    // Entry camera-zoom & vertical drop
    scale: 1.35,
    vScale: 0,
    dropY: -44,
    vDropY: 0,
    // Pendulum swing (deg) + lateral & vertical elastic pull (px)
    swingZ: -8,
    vSwingZ: 0,
    pullX: 0,
    vPullX: 0,
    stretchY: 0,
    vStretchY: 0,
    // Swivel clasp 3D angles (deg)
    rotY: -24,
    vRotY: 0,
    rotX: -14,
    vRotX: 0,
    // Hover reactive tilt & push (deg / px)
    hovering: false,
    hoverRotY: 0,
    hoverRotX: 0,
    hoverZ: 0,
    hoverPullX: 0,
    lastHoverX: 0,
    lastHoverY: 0,
    lastHoverTs: 0,
    // Lifecycle & drag state
    landed: false,
    dragging: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    lastClientX: 0,
    lastClientY: 0,
    lastMoveTs: 0,
    dragTargetZ: 0,
    dragTargetX: 0,
    dragTargetY: 0,
    dragTargetRotY: 0,
    dragTargetRotX: 0,
    idlePhase: 0,
  });

  useEffect(() => {
    let cancelled = false;
    fetch(CUTOUT_PATH, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (!cancelled && res.ok && ct.startsWith('image/')) {
          setHasCutout(true);
        }
      })
      .catch(() => {
        /* fallback cleanly to name-and-role pass */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const s = physRef.current;
      s.scale = 1;
      s.dropY = 0;
      s.swingZ = 0;
      s.pullX = 0;
      s.stretchY = 0;
      s.rotY = flippedTargetRef.current;
      s.rotX = 0;
      s.landed = true;
      if (passRef.current) {
        passRef.current.style.opacity = '1';
      }
      if (cardRef.current) {
        cardRef.current.style.transform = `rotateY(${flippedTargetRef.current}deg)`;
      }
      const isBack = (((flippedTargetRef.current % 360) + 360) % 360) > 90;
      if (frontRef.current) frontRef.current.style.visibility = isBack ? 'hidden' : 'visible';
      if (backRef.current) backRef.current.style.visibility = isBack ? 'visible' : 'hidden';
      return;
    }

    const s = physRef.current;
    if (!active) {
      s.landed = false;
      s.scale = 1.35;
      s.vScale = 0;
      s.dropY = -44;
      s.vDropY = 0;
      s.swingZ = -8;
      s.vSwingZ = 0;
      s.pullX = 0;
      s.vPullX = 0;
      s.stretchY = 0;
      s.vStretchY = 0;
      s.rotY = -24;
      s.vRotY = 0;
      s.rotX = -14;
      s.vRotX = 0;
      if (passRef.current) {
        passRef.current.style.opacity = '0';
      }
      return;
    }

    const entryTimer = window.setTimeout(() => {
      s.landed = true;
      s.vScale = -1.2;
      s.vDropY = 240;
      s.vSwingZ = 20;
      s.vRotY = 48;
      if (passRef.current) {
        passRef.current.style.opacity = '1';
      }
    }, 80);

    let rafId = 0;
    let prev = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.025, Math.max(0.004, (now - prev) / 1000));
      prev = now;
      s.idlePhase += dt;

      if (s.landed) {
        // 1. Snappy entry swoop-in settle + bouncy strap drop
        const aScale = -210 * (s.scale - 1) - 22 * s.vScale;
        s.vScale += aScale * dt;
        s.scale += s.vScale * dt;

        const aDrop = -185 * s.dropY - 12.5 * s.vDropY;
        s.vDropY += aDrop * dt;
        s.dropY += s.vDropY * dt;

        // Gentle slow breathing sway when hands-off
        const ambientSway = s.dragging || s.hovering ? 0 : Math.sin(s.idlePhase * 1.35) * 1.6;

        // Wrap swivel target to nearest full 360° loop matching flipped side
        const baseFlip = flippedTargetRef.current;
        const loopOffset = Math.round((s.rotY - baseFlip) / 360) * 360;
        const activeRotYTarget =
          s.dragging
            ? baseFlip + loopOffset + s.dragTargetRotY
            : baseFlip + loopOffset + (s.hovering ? s.hoverRotY : 0);

        const targetZ =
          (s.dragging ? s.dragTargetZ : s.hovering ? s.hoverZ : 0) + ambientSway;
        const targetX = s.dragging ? s.dragTargetX * 0.16 : 0;
        const targetY = s.dragging ? s.dragTargetY : 0;
        const targetRotX = s.dragging
          ? s.dragTargetRotX
          : s.hovering
            ? s.hoverRotX
            : 0;

        // Tuned ceiling-anchored pendulum swing + smooth elastic stretch
        const kZ = s.dragging ? 320 : 105;
        const dZ = s.dragging ? 24 : 3.8;
        s.vSwingZ += (-kZ * (s.swingZ - targetZ) - dZ * s.vSwingZ) * dt;
        s.swingZ += s.vSwingZ * dt;

        const kX = s.dragging ? 340 : 140;
        const dX = s.dragging ? 24 : 8.5;
        s.vPullX += (-kX * (s.pullX - targetX) - dX * s.vPullX) * dt;
        s.pullX += s.vPullX * dt;

        const kY = s.dragging ? 320 : 180;
        const dY = s.dragging ? 24 : 7.5;
        s.vStretchY += (-kY * (s.stretchY - targetY) - dY * s.vStretchY) * dt;
        s.stretchY += s.vStretchY * dt;

        // Natural card-stock torsion spring (clean 1-2 settle arcs, zero jitter)
        const kRotY = s.dragging ? 310 : 155;
        const dRotY = s.dragging ? 24 : 10.5;
        s.vRotY += (-kRotY * (s.rotY - activeRotYTarget) - dRotY * s.vRotY) * dt;
        s.rotY += s.vRotY * dt;

        const kRotX = s.dragging ? 310 : 155;
        const dRotX = s.dragging ? 24 : 11;
        s.vRotX += (-kRotX * (s.rotX - targetRotX) - dRotX * s.vRotX) * dt;
        s.rotX += s.vRotX * dt;

        // Subtle aerodynamic coupling from wide pendulum swings
        if (!s.dragging) {
          s.vRotY += s.vSwingZ * 0.24 * dt * 10;
          s.vStretchY += Math.abs(s.vSwingZ) * 0.04 * dt * 10;
        }

        // Exact 90° / 270° geometric visibility culling prevents WebKit mix-blend bleed-through
        const normRotY = ((s.rotY % 360) + 360) % 360;
        const showBack = normRotY > 90 && normRotY < 270;
        if (frontRef.current) {
          frontRef.current.style.visibility = showBack ? 'hidden' : 'visible';
        }
        if (backRef.current) {
          backRef.current.style.visibility = showBack ? 'visible' : 'hidden';
        }

        // Apply pure GPU transforms with zero React re-renders
        if (passRef.current) {
          passRef.current.style.transform = `translate3d(${s.pullX.toFixed(2)}px, ${(s.dropY + s.stretchY).toFixed(2)}px, 0) scale(${s.scale.toFixed(4)})`;
        }
        if (strapGroupRef.current) {
          strapGroupRef.current.style.transform = `rotate(${s.swingZ.toFixed(3)}deg)`;
        }
        if (strapWeaveRef.current) {
          const strapScaleY = Math.max(0.7, 1 + (s.dropY + s.stretchY) / 180);
          strapWeaveRef.current.style.transform = `scaleY(${strapScaleY.toFixed(4)})`;
        }
        // 3D flat grosgrain ribbon hourglass twist + synchronized brass swivel clasp spin
        const geom = buildRibbonTwistGeometry(s.rotY);
        ribbonUpperRef.current?.setAttribute('d', geom.upperD);
        ribbonLowerRef.current?.setAttribute('d', geom.lowerD);
        pinUpperLRef.current?.setAttribute('d', geom.pinUpperL);
        pinUpperRRef.current?.setAttribute('d', geom.pinUpperR);
        pinLowerLRef.current?.setAttribute('d', geom.pinLowerL);
        pinLowerRRef.current?.setAttribute('d', geom.pinLowerR);
        if (ribbonWaistGlowRef.current) {
          ribbonWaistGlowRef.current.style.opacity = geom.twisted ? '1' : '0';
        }
        if (claspRef.current) {
          claspRef.current.style.transform = `rotateX(${(s.rotX * 0.55).toFixed(2)}deg) rotateY(${(s.rotY * 0.96).toFixed(2)}deg)`;
        }
        if (cardRef.current) {
          cardRef.current.style.transform = `rotateX(${s.rotX.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg)`;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.clearTimeout(entryTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  const handlePassPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const passEl = passRef.current;
    const cardEl = cardRef.current;
    const s = physRef.current;
    if (!passEl || !cardEl) return;
    const r = cardEl.getBoundingClientRect();
    if (!r.width || !r.height) return;

    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const nx = Math.max(-0.5, Math.min(0.5, x / r.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, y / r.height - 0.5));

    passEl.dataset.hovered = 'true';
    passEl.style.setProperty('--mx', `${x.toFixed(1)}px`);
    passEl.style.setProperty('--bmx', `${(r.width - x).toFixed(1)}px`);
    passEl.style.setProperty('--my', `${y.toFixed(1)}px`);
    passEl.style.setProperty('--ang', `${Math.round((x / r.width) * 360)}`);

    if (!s.dragging && s.landed) {
      s.hovering = true;
      // Responsive 3D cursor tilt anchored cleanly to swivel clasp
      const faceSign = flipped ? -1 : 1;
      s.hoverRotY = nx * 24 * faceSign;
      s.hoverRotX = -ny * 18;
      s.hoverZ = -nx * 5;
      s.hoverPullX = 0;

      // Gentle cursor air-brush impulse
      const now = performance.now();
      if (s.lastHoverTs > 0) {
        const dt = Math.max(0.008, (now - s.lastHoverTs) / 1000);
        const brushVx = (e.clientX - s.lastHoverX) / dt;
        const brushVy = (e.clientY - s.lastHoverY) / dt;
        s.vRotY += Math.max(-280, Math.min(280, brushVx * 0.16)) * dt;
        s.vSwingZ += Math.max(-90, Math.min(90, -brushVx * 0.055)) * dt;
        s.vStretchY += Math.max(-120, Math.min(120, brushVy * 0.08)) * dt;
      }
      s.lastHoverX = e.clientX;
      s.lastHoverY = e.clientY;
      s.lastHoverTs = now;
    }
  };

  const handlePassPointerLeave = () => {
    const passEl = passRef.current;
    if (passEl) {
      delete passEl.dataset.hovered;
    }
    const s = physRef.current;
    s.hovering = false;
    s.hoverRotY = 0;
    s.hoverRotX = 0;
    s.hoverZ = 0;
    s.hoverPullX = 0;
    s.lastHoverTs = 0;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = physRef.current;
    s.dragging = true;
    s.moved = false;
    s.startClientX = e.clientX;
    s.startClientY = e.clientY;
    s.lastClientX = e.clientX;
    s.lastClientY = e.clientY;
    s.lastMoveTs = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = physRef.current;
    if (!s.dragging) return;

    const now = performance.now();
    const dt = Math.max(0.008, (now - s.lastMoveTs) / 1000);
    const stepVx = (e.clientX - s.lastClientX) / dt;
    const stepVy = (e.clientY - s.lastClientY) / dt;
    s.lastClientX = e.clientX;
    s.lastClientY = e.clientY;
    s.lastMoveTs = now;

    const dx = e.clientX - s.startClientX;
    const dy = e.clientY - s.startClientY;
    if (Math.hypot(dx, dy) > 5) {
      s.moved = true;
    }

    // Physical ceiling-tethered pendulum arc when dragging laterally
    s.dragTargetX = Math.max(-48, Math.min(48, dx * 0.24));
    s.dragTargetY = Math.max(-18, Math.min(64, dy * 0.42));
    s.dragTargetZ = Math.max(-24, Math.min(24, -dx * 0.13));
    s.dragTargetRotY = Math.max(-85, Math.min(85, dx * 0.42));
    s.dragTargetRotX = Math.max(-28, Math.min(28, -dy * 0.18));

    s.vRotY += Math.max(-620, Math.min(620, stepVx * 0.42)) * dt;
    s.vSwingZ += Math.max(-180, Math.min(180, -stepVx * 0.12)) * dt;
    s.vPullX += Math.max(-240, Math.min(240, stepVx * 0.16)) * dt;
    s.vStretchY += Math.max(-320, Math.min(320, stepVy * 0.22)) * dt;
    s.vRotX += Math.max(-180, Math.min(180, -stepVy * 0.12)) * dt;
  };

  const triggerFlip = () => {
    setFlipped((prev) => {
      const next = !prev;
      flippedTargetRef.current = next ? 180 : 0;
      const s = physRef.current;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        s.rotY = flippedTargetRef.current;
        if (cardRef.current) {
          cardRef.current.style.transform = `rotateY(${flippedTargetRef.current}deg)`;
        }
        if (frontRef.current) frontRef.current.style.visibility = next ? 'hidden' : 'visible';
        if (backRef.current) backRef.current.style.visibility = next ? 'visible' : 'hidden';
      } else {
        // High-snap mechanical flip kick + bungee hop
        s.vRotY += next ? 580 : -580;
        s.vSwingZ += next ? 32 : -32;
        s.vRotX += 78;
        s.vPullX += next ? -52 : 52;
        s.vStretchY -= 120;
      }
      return next;
    });
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = physRef.current;
    if (!s.dragging) return;
    s.dragging = false;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!s.moved) {
      triggerFlip();
    } else {
      // Preserve amplified fling inertia on release so the pass whips & bounces energetically
      s.vSwingZ = Math.max(-260, Math.min(260, s.vSwingZ * 1.75));
      s.vPullX = Math.max(-760, Math.min(760, s.vPullX * 1.65));
      s.vStretchY = Math.max(-560, Math.min(560, s.vStretchY * 1.55));
      s.vRotY = Math.max(-1350, Math.min(1350, s.vRotY * 1.85));
      s.vRotX = Math.max(-240, Math.min(240, s.vRotX * 1.45));
    }

    s.dragTargetZ = 0;
    s.dragTargetX = 0;
    s.dragTargetY = 0;
    s.dragTargetRotY = 0;
    s.dragTargetRotX = 0;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerFlip();
    }
  };

  return (
    <>
    <div ref={dropRef} className="passdrop">
      <div ref={scrollRef} className="passscroll">
        <div
          ref={passRef}
          onPointerMove={handlePassPointerMove}
          onPointerLeave={handlePassPointerLeave}
          style={{ opacity: 0 }}
          className="pass"
        >
          <div ref={strapGroupRef} className="pass-pendulum">
            {/* Woven Silk-Grosgrain Art Deco Ribbon Lanyard + Brushed Brass Clasp */}
            <div className="strap" aria-hidden="true">
              <span ref={strapWeaveRef} className="strap-weave">
                <svg
                  viewBox="0 0 120 340"
                  preserveAspectRatio="none"
                  className="strap-cord-svg"
                  fill="none"
                >
                  <defs>
                    {/* Organic satin twill weave (fine diagonal silk ribs, non-grid textile texture) */}
                    <pattern
                      id="grosgrainFabric"
                      width="6"
                      height="4"
                      patternUnits="userSpaceOnUse"
                    >
                      <rect width="6" height="4" fill="#131211" />
                      <path
                        d="M0 1 L3 0 L6 1 L6 2.3 L3 1.3 L0 2.3 Z"
                        fill="#1d1b18"
                      />
                      <path
                        d="M0 3 L3 2 L6 3 L6 4 L3 3 L0 4 Z"
                        fill="#0c0b0a"
                      />
                    </pattern>

                    {/* Cylindrical satin fabric sheen across flat ribbon width */}
                    <linearGradient id="ribbonSheen" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="rgba(0,0,0,0.48)" />
                      <stop offset="18%" stopColor="rgba(255,255,255,0.03)" />
                      <stop offset="50%" stopColor="rgba(255,255,255,0.08)" />
                      <stop offset="82%" stopColor="rgba(0,0,0,0.08)" />
                      <stop offset="100%" stopColor="rgba(0,0,0,0.54)" />
                    </linearGradient>

                    {/* Contact ambient occlusion shadow right above brass crimp jaws */}
                    <linearGradient id="crimpContactShadow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(0,0,0,0)" />
                      <stop offset="100%" stopColor="rgba(0,0,0,0.78)" />
                    </linearGradient>

                    {/* Specular silk crease highlight at pinched 180deg twist waist */}
                    <radialGradient id="twistWaistSpecular" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(246,230,188,0.62)" />
                      <stop offset="60%" stopColor="rgba(212,175,99,0.2)" />
                      <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                    </radialGradient>
                  </defs>

                  {/* Single continuous long vertical woven twill ribbon strap */}
                  <g>
                    <rect
                      x="49"
                      y="0"
                      width="22"
                      height="300"
                      fill="url(#grosgrainFabric)"
                    />
                    <rect
                      x="49"
                      y="0"
                      width="22"
                      height="300"
                      fill="url(#ribbonSheen)"
                    />
                    {/* Woven champagne-gold silk selvedge pinstripes & dark stitched outer edges */}
                    <line x1="51.5" y1="0" x2="51.5" y2="300" stroke="rgba(232,203,140,0.76)" strokeWidth="1" />
                    <line x1="68.5" y1="0" x2="68.5" y2="300" stroke="rgba(232,203,140,0.76)" strokeWidth="1" />
                    <line x1="49.7" y1="0" x2="49.7" y2="300" stroke="rgba(255,242,204,0.14)" strokeWidth="0.6" strokeDasharray="1.6 1.2" />
                    <line x1="70.3" y1="0" x2="70.3" y2="300" stroke="rgba(0,0,0,0.65)" strokeWidth="0.7" />
                  </g>

                  {/* Dynamic 3D Twisting Neck Ribbon Segment (y=298 -> y=338 clamped in ferrule) */}
                  <g>
                    <path
                      ref={ribbonUpperRef}
                      d="M49 298 C49.5 312 49 325 49 338 L71 338 C71 325 70.5 312 71 298 Z"
                      fill="url(#grosgrainFabric)"
                    />
                    <path
                      d="M49 298 C49.5 312 49 325 49 338 L71 338 C71 325 70.5 312 71 298 Z"
                      fill="url(#ribbonSheen)"
                      style={{ pointerEvents: 'none' }}
                    />
                    <path
                      ref={pinUpperLRef}
                      d="M51.5 298 C51.5 312 51.5 325 51.5 338"
                      stroke="rgba(232,203,140,0.76)"
                      strokeWidth="1"
                    />
                    <path
                      ref={pinUpperRRef}
                      d="M68.5 298 C68.5 312 68.5 325 68.5 338"
                      stroke="rgba(232,203,140,0.76)"
                      strokeWidth="1"
                    />

                    {/* Lower flare revealed during 180deg twist (reverse silk weave) */}
                    <path
                      ref={ribbonLowerRef}
                      d=""
                      fill="url(#grosgrainFabric)"
                    />
                    <path
                      ref={pinLowerLRef}
                      d=""
                      stroke="rgba(244,225,176,0.78)"
                      strokeWidth="0.95"
                    />
                    <path
                      ref={pinLowerRRef}
                      d=""
                      stroke="rgba(244,225,176,0.78)"
                      strokeWidth="0.95"
                    />

                    {/* Specular silk crease glow at pinched twist waist */}
                    <ellipse
                      ref={ribbonWaistGlowRef}
                      cx="60"
                      cy="318"
                      rx="6"
                      ry="3.2"
                      fill="url(#twistWaistSpecular)"
                      style={{ opacity: 0 }}
                    />

                    {/* Ambient occlusion shadow cast directly above top edge of brass clamp */}
                    <rect
                      x="48"
                      y="331"
                      width="24"
                      height="7"
                      fill="url(#crimpContactShadow)"
                      style={{ pointerEvents: 'none' }}
                    />
                  </g>
                </svg>
              </span>

              {/* True 3D Multi-Layer Extruded Brass Webbing Clamp & Trigger Clasp */}
              <div ref={claspRef} className="strap-hardware-3d">
                <ClaspLayerSvg mode="back" zPx={-4.4} />
                {CLASP_CORE_Z.map((zPx) => (
                  <ClaspLayerSvg key={zPx} mode="core" zPx={zPx} />
                ))}
                <ClaspLayerSvg mode="front" zPx={4.4} />
              </div>
            </div>

            {/* 3D Interactive Ultra-Reactive Draggable & Flippable Visitor Pass */}
            <div className="card-stage">
              <div
                ref={cardRef}
                className="card touch-none select-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-wall"
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label="Gallery visitor pass — hover, drag to fling, or click to flip"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                onKeyDown={handleKeyDown}
              >
                <span ref={frontRef} className="side front">
                  <PassFrontContent hasCutout={hasCutout} />
                </span>

                <span
                  ref={backRef}
                  style={{ visibility: 'hidden' }}
                  className="side back"
                >
                  <PassBackContent />
                </span>
              </div>
            </div>

            <p className="pass-hint" aria-hidden="true">
              drag / click to flip
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Compact Mobile (< 480px) Gallery Pass Pill & Interactive Flip Modal */}
    <button
      type="button"
      onClick={() => {
        setMobileFlipped(false);
        setMobileModalOpen(true);
      }}
      className="mobile-pass-pill md:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-[2px] border border-[#d4af63]/65 bg-wall/95 px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] text-[#f4e1b0] shadow-[0_10px_28px_rgba(0,0,0,0.85)] backdrop-blur-sm transition-colors hover:border-[#f0d89d] cursor-pointer"
      aria-label="Open Gallery Visitor Pass"
    >
      <span className="text-[#d4af63]" aria-hidden="true">◆</span>
      <span>Pass 001</span>
    </button>

    {mobileModalOpen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Exhibition Visitor Pass"
        className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-wall/90 px-6 backdrop-blur-md"
        onClick={() => setMobileModalOpen(false)}
      >
        <div
          className="relative flex flex-col items-center gap-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="passdrop pass-mobile-stage">
            <div
              role="button"
              tabIndex={0}
              aria-pressed={mobileFlipped}
              aria-label="Tap to flip pass"
              onClick={() => setMobileFlipped((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setMobileFlipped((v) => !v);
                } else if (e.key === 'Escape') {
                  setMobileModalOpen(false);
                }
              }}
              className="card cursor-pointer transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `rotateY(${mobileFlipped ? 180 : 0}deg)`,
              }}
            >
              <span
                className="side front"
                style={{ visibility: mobileFlipped ? 'hidden' : 'visible' }}
              >
                <PassFrontContent hasCutout={hasCutout} />
              </span>
              <span
                className="side back"
                style={{ visibility: mobileFlipped ? 'visible' : 'hidden' }}
              >
                <PassBackContent />
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileFlipped((v) => !v)}
              className="rounded-[2px] border border-[#d4af63]/60 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#f4e1b0] hover:border-[#f0d89d] cursor-pointer"
            >
              {mobileFlipped ? 'Front Face' : 'Exhibited Works'}
            </button>
            <button
              type="button"
              onClick={() => setMobileModalOpen(false)}
              className="rounded-[2px] border border-stone/40 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-stone hover:text-ivory cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
