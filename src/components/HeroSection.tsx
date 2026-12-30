import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { CONTACT_INFO, SECTION_ARTWORKS, SITE_META } from '../data/portfolio';
import { ArtDecoAxialKeystones, ArtDecoCornerBrackets } from './ArtDecoFrameChrome';
import { ClassicMuseumFrame } from './ClassicMuseumFrame';
import { HandLightOverlay } from './HandLightOverlay';
import { HeroExhibitionPass } from './HeroExhibitionPass';
import { MagneticButton } from './MagneticButton';
import { DripHeading } from './PigmentFlowHeading';

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Calibrated light origins [x, y] on Ulysses Deriding Polyphemus (0..1 top-left origin)
// Primary 3 sit on the sunrise sun core, horizon glow & water sun-path; rest on lit sails & mist
const SRC: [number, number][] = [
  [0.79, 0.74], // blazing sun on horizon
  [0.78, 0.6], // sunrise mist glow above horizon
  [0.8, 0.87], // shimmering golden water reflection
  [0.42, 0.46], // Ulysses lit upper white sail
  [0.44, 0.62], // Ulysses main lower sail & hull light
  [0.7, 0.52], // sunlit sea arch clouds
  [0.62, 0.66], // sunlit arch horizon haze
];

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  uniform sampler2D uImg;
  uniform float uP;
  uniform vec2 uRes;
  uniform vec2 uImgRes;
  uniform vec2 uSrc[7];
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float canvasAspect = uRes.x / max(1.0, uRes.y);
    float imgAspect = uImgRes.x / max(1.0, uImgRes.y);
    vec2 coverUv = vUv;
    if (canvasAspect > imgAspect) {
      float s = imgAspect / canvasAspect;
      coverUv.y = (vUv.y - 0.5) * s + 0.5;
    } else {
      float s = canvasAspect / imgAspect;
      coverUv.x = (vUv.x - 0.5) * s + 0.5;
    }

    vec3 col = texture2D(uImg, clamp(coverUv, 0.0, 1.0)).rgb;
    float g = dot(col, vec3(0.2126, 0.7152, 0.0722));
    vec3 base = vec3(g) * vec3(0.34, 0.38, 0.46);

    float R = 0.055 + uP * 1.15;
    float n = fbm(coverUv * 5.2 + vec2(1.7, 3.1));
    float ink = 0.0;
    float spark = 0.0;

    for (int i = 0; i < 7; i++) {
      vec2 d = (coverUv - uSrc[i]) * vec2(imgAspect, 1.0);
      float dist = length(d) - (n - 0.45) * 0.13;
      float scale = i < 3 ? 1.0 : 0.72;
      float r = R * scale;
      float w = 1.0 - smoothstep(r * 0.44, r + 0.08, dist);
      ink = max(ink, w);
      float glow = 1.0 - smoothstep(0.0, r * 1.05, dist);
      spark = max(spark, glow * (1.0 - uP * 0.78));
    }

    vec3 outCol = mix(base, col, clamp(ink, 0.0, 1.0));
    outCol += vec3(0.32, 0.21, 0.07) * spark * 0.55;
    gl_FragColor = vec4(outCol, 1.0);
  }
`;

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const [debugInk, setDebugInk] = useState(() =>
    typeof window !== 'undefined' && window.location.hash.includes('debug-ink')
  );
  const [debugDots, setDebugDots] = useState<[number, number][]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const blossomStageRef = useRef<HTMLDivElement>(null);
  const frameOuterRef = useRef<HTMLDivElement>(null);
  const frameMidRef = useRef<HTMLDivElement>(null);
  const decoCornersRef = useRef<HTMLDivElement>(null);
  const frameInnerRef = useRef<HTMLDivElement>(null);
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introNameRef = useRef<HTMLDivElement>(null);
  const hiLabelRef = useRef<HTMLParagraphElement>(null);
  const roleTagRef = useRef<HTMLParagraphElement>(null);
  const openingCreditRef = useRef<HTMLElement>(null);
  const passDropRef = useRef<HTMLDivElement>(null);
  const passScrollRef = useRef<HTMLDivElement>(null);
  const roleHeadingRef = useRef<HTMLDivElement>(null);
  const stmtRef = useRef<HTMLParagraphElement>(null);
  const creditRef = useRef<HTMLElement>(null);

  const drawRef = useRef<((p: number) => void) | null>(null);
  const uImgResRef = useRef<[number, number]>([1650, 1100]);
  const latestProgressRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end 85%'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });

  useEffect(() => {
    const onHash = () => setDebugInk(window.location.hash.includes('debug-ink'));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Initialize WebGL ink-spread shader + gl.readPixels luminance-contrast feedback
  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const titleEl = introNameRef.current;
    if (!canvas || !stage || !titleEl) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (!gl) return; // Keep default ivory when WebGL is unavailable

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = (name: string) => gl.getUniformLocation(prog, name);
    const srcFlat = new Float32Array(SRC.flat());
    gl.uniform2fv(U('uSrc'), srcFlat);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let imgReady = false;
    let m = 0;
    const px = new Uint8Array(4);
    const lumAt = (x: number, y: number) => {
      gl.readPixels(
        clamp(x, 0, canvas.width - 1),
        clamp(y, 0, canvas.height - 1),
        1,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        px
      );
      return (0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]) / 255;
    };

    const matchNameColour = () => {
      const r = titleEl.getBoundingClientRect();
      const cr = canvas.getBoundingClientRect();
      if (!r.width || !cr.width || !cr.height || !canvas.width) return;

      const scaleX = canvas.width / cr.width;
      const scaleY = canvas.height / cr.height;
      const y = Math.round((cr.bottom - (r.top + r.height / 2)) * scaleY);
      let L = 0;
      [0.2, 0.5, 0.8].forEach((f) => {
        const x = Math.round((r.left + r.width * f - cr.left) * scaleX);
        L += lumAt(x, y);
      });
      L /= 3;
      m += (smoothstep(0.3, 0.48, L) - m) * 0.25;

      const mix = (a: number, b: number) => Math.round(a + (b - a) * m);
      stage.style.setProperty('--nc', `rgb(${mix(237, 0)},${mix(230, 0)},${mix(216, 0)})`);
      stage.style.setProperty(
        '--nsh',
        `rgba(${mix(0, 237)},${mix(0, 230)},${mix(0, 216)},${(0.55 + (0.45 - 0.55) * m).toFixed(2)})`
      );
      stage.style.setProperty('--m', m.toFixed(3));
      titleEl.dataset.tone = m > 0.12 ? 'dark' : 'ivory';
    };

    const syncSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const ch = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U('uRes'), canvas.width, canvas.height);
    };

    const draw = (p: number) => {
      if (!imgReady) return;
      syncSize();
      gl.uniform2f(U('uImgRes'), uImgResRef.current[0], uImgResRef.current[1]);
      gl.uniform1f(U('uP'), p);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      matchNameColour();
    };
    drawRef.current = draw;

    const img = new Image();
    img.src = SECTION_ARTWORKS.opening.src;
    img.onload = () => {
      uImgResRef.current = [img.naturalWidth || 1650, img.naturalHeight || 1100];
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imgReady = true;
      draw(clamp(latestProgressRef.current / 0.56));
    };

    const onResize = () => draw(clamp(latestProgressRef.current / 0.56));
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      drawRef.current = null;
    };
  }, [prefersReducedMotion]);

  const updateWindowGeometry = (openT: number) => {
    const outer = frameOuterRef.current;
    const inner = frameInnerRef.current;
    if (!outer || !inner) return;

    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const mobile = vw < 768;

    // Starting curved window insets: desktop 20vw L/R, 14svh T, 20svh B, 220px all 4 corners;
    // mobile 8vw L/R, 12svh T, 24svh B, 140px all 4 corners
    const s = mobile
      ? { t: 0.12 * vh, r: 0.08 * vw, b: 0.24 * vh, l: 0.08 * vw, rad: 140 }
      : { t: 0.14 * vh, r: 0.2 * vw, b: 0.2 * vh, l: 0.2 * vw, rad: 220 };

    const navEl = document.querySelector('header');
    const navH = navEl ? navEl.offsetHeight : 64;
    const endSide = Math.max(vw * 0.03, (vw - 1248) / 2);
    const e = { t: navH + 20, r: endSide, b: 56, l: endSide, rad: 2 };

    const k = easeOutCubic(openT);
    const top = lerp(s.t, e.t, k);
    const right = lerp(s.r, e.r, k);
    const bottom = lerp(s.b, e.b, k);
    const left = lerp(s.l, e.l, k);
    const rad = lerp(s.rad, e.rad, k);
    const innerRad = Math.max(0, rad - 22);

    outer.style.top = `${top.toFixed(1)}px`;
    outer.style.right = `${right.toFixed(1)}px`;
    outer.style.bottom = `${bottom.toFixed(1)}px`;
    outer.style.left = `${left.toFixed(1)}px`;
    outer.style.borderRadius = `${rad.toFixed(1)}px`;
    inner.style.borderRadius = `${innerRad.toFixed(1)}px`;
    if (frameMidRef.current) {
      frameMidRef.current.style.borderRadius = `${Math.max(0, rad - 9).toFixed(1)}px`;
    }
    if (decoCornersRef.current) {
      decoCornersRef.current.style.opacity = clamp((openT - 0.65) / 0.35).toFixed(3);
    }

    if (titleContainerRef.current) {
      titleContainerRef.current.style.top = `${top.toFixed(1)}px`;
      titleContainerRef.current.style.height = `${Math.max(120, vh - top - bottom).toFixed(1)}px`;
    }
    if (openingCreditRef.current) {
      openingCreditRef.current.style.top = `${(vh - bottom + 12).toFixed(1)}px`;
    }
  };

  const applyHeroFlow = (latest: number) => {
    if (prefersReducedMotion) return;
    latestProgressRef.current = latest;

    const uP = clamp(latest / 0.56);
    updateWindowGeometry(clamp(latest / 0.48));
    drawRef.current?.(uP);

    // Name gold fill sweeps on opening scroll, then role/credit scrub cleanly
    const introNameP = 0.22 + 0.78 * clamp(latest / 0.24);
    introNameRef.current?.style.setProperty('--p', introNameP.toFixed(4));
    const metaP = clamp((latest - 0.05) / 0.28).toFixed(4);
    hiLabelRef.current?.style.setProperty('--p', metaP);
    roleTagRef.current?.style.setProperty('--p', metaP);
    openingCreditRef.current?.style.setProperty('--p', clamp(latest / 0.28).toFixed(4));

    // Pass lifts cleanly upward before Blossom/Ulysses stage fades out (0.45 -> 0.72)
    const dropEl = passDropRef.current;
    const liftEl = passScrollRef.current;
    if (dropEl && liftEl) {
      const t = easeInOutCubic(clamp((latest - 0.42) / 0.26));
      liftEl.style.transform = `translateY(${(-t * (dropEl.offsetHeight + 60)).toFixed(1)}px)`;
      dropEl.style.visibility = t >= 1 ? 'hidden' : 'visible';
    }

    // Whole Stage 1 fades out gently (0.62 -> 0.78) to hand off to Napoleon slide
    const blEl = blossomStageRef.current;
    if (blEl) {
      const f = clamp((latest - 0.62) / 0.16);
      blEl.style.opacity = (1 - f).toFixed(4);
      blEl.style.transform = `scale(${(1 - 0.04 * f).toFixed(4)})`;
    }

    // Stage 2: Flowing gold/silver pigment band sweeps sequentially (~2 lines at a time) through Stage 2 -> settles into ivory
    const roleHeadingP = clamp((latest - 0.72) / 0.2);
    const stmtP = clamp((latest - 0.78) / 0.18);
    const credP = clamp((latest - 0.8) / 0.18);

    roleHeadingRef.current?.style.setProperty('--p', roleHeadingP.toFixed(4));
    stmtRef.current?.style.setProperty('--p', stmtP.toFixed(4));
    creditRef.current?.style.setProperty('--p', credP.toFixed(4));
  };

  useEffect(() => {
    const syncAndApply = () => applyHeroFlow(scrollYProgress.get());
    syncAndApply();
    window.addEventListener('resize', syncAndApply, { passive: true });
    return () => window.removeEventListener('resize', syncAndApply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  useMotionValueEvent(smooth, 'change', applyHeroFlow);

  const handleDebugClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!debugInk) return;
    const inner = frameInnerRef.current;
    if (!inner) return;
    const cr = inner.getBoundingClientRect();
    const imgW = uImgResRef.current[0];
    const imgH = uImgResRef.current[1];
    const canvasAspect = cr.width / Math.max(1, cr.height);
    const imgAspect = imgW / Math.max(1, imgH);
    const nx = (e.clientX - cr.left) / cr.width;
    const ny = (e.clientY - cr.top) / cr.height;
    let u = nx;
    let v = ny;
    if (canvasAspect > imgAspect) {
      const s = imgAspect / canvasAspect;
      v = (ny - 0.5) * s + 0.5;
    } else {
      const s = canvasAspect / imgAspect;
      u = (nx - 0.5) * s + 0.5;
    }
    const pt: [number, number] = [Number(clamp(u).toFixed(3)), Number(clamp(v).toFixed(3))];
    console.log('[debug-ink]', JSON.stringify(pt));
    setDebugDots((prev) => [...prev, pt]);
  };

  const scrollCueOpacity = useTransform(smooth, [0, 0.12], [1, 0]);

  // Stage 2: Heading alongside Napoleon painting enters after Stage 1 clears
  const stageTwoOpacity = useTransform(smooth, [0, 0.7, 0.82], [0, 0, 1]);
  const stageTwoY = useTransform(smooth, [0, 0.7, 0.84], [28, 28, 0]);
  const stageTwoPointer = useTransform(smooth, (v) => (v >= 0.72 ? 'auto' : 'none'));

  // Gentle scroll-linked settle anchored cleanly so BONAPARTE stays 100% unclipped on the left
  const imageScale = useTransform(smooth, [0.7, 0.84], [1.03, 1.0]);

  // Volumetric gold & ivory light rays emitting from Napoleon's raised right hand (48.5%, 12.1%)
  const raysScale = useTransform(smooth, [0.7, 0.86, 1], [0.7, 2.2, 2.9]);
  const raysRotate = useTransform(smooth, [0.7, 1], [-6, 24]);
  const raysOpacity = useTransform(smooth, [0.7, 0.82, 0.94, 1], [0.55, 0.9, 0.35, 0.1]);
  const coreScale = useTransform(smooth, [0.7, 0.85, 1], [0.75, 1.85, 1.0]);
  const coreOpacity = useTransform(smooth, [0.7, 0.83, 0.98], [0.9, 0.72, 0.15]);

  if (prefersReducedMotion) {
    return (
      <section
        id="hero"
        style={
          {
            '--c1': '#D4D7DD',
            '--c2': '#B08D57',
            '--c3': '#C5B9A5',
          } as React.CSSProperties
        }
        className="blossom relative bg-wall"
      >
        <div className="stage relative min-h-[100svh] flex flex-col items-center justify-center px-6 sm:px-10 pt-20 pb-12 overflow-hidden">
          <div className="relative w-full max-w-[78rem] mx-auto flex flex-col items-center justify-center">
            <div className="deco-frame frame relative w-full h-[74svh] min-h-[340px] border border-[#d4af63]/65 bg-wall p-[22px] shadow-[0_22px_48px_-14px_rgba(0,0,0,0.85)] overflow-hidden rounded-[220px]">
              <div className="deco-chrome pointer-events-none absolute inset-0 z-[2]" aria-hidden="true">
                <div className="absolute inset-[9px] rounded-[211px] border border-[#d4af63]/32" />
                <ArtDecoAxialKeystones />
              </div>
              <div
                data-painting-surface
                className="relative h-full w-full overflow-hidden rounded-[198px] border border-[#d4af63]/38 bg-surface"
              >
                <img
                  src={SECTION_ARTWORKS.opening.src}
                  alt={SECTION_ARTWORKS.opening.alt}
                  loading="eager"
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="rtitle absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center">
                <p className="hi mb-2 font-serif-heading italic text-[clamp(1.3rem,2.2vw,2rem)] tracking-[0.06em]">
                  Hi, I&apos;m
                </p>
                <DripHeading
                  as="h1"
                  scrubbed={false}
                  palette={['#D4D7DD', '#B08D57', '#C5B9A5']}
                  className="font-serif-heading font-normal tracking-[-0.02em] leading-[1.02] text-center mx-auto"
                >
                  {SITE_META.fullName.split(' ')[0]}
                  <br />
                  {SITE_META.fullName.split(' ').slice(1).join(' ')}
                </DripHeading>
                <p className="role mt-5 text-[13px] sm:text-[14.5px] font-medium uppercase tracking-[0.26em]">
                  {SITE_META.roles}
                </p>
              </div>
            </div>
            <figcaption className="mt-3 font-serif-heading italic text-[12px] tracking-[0.04em] text-stone text-center">
              {SECTION_ARTWORKS.opening.credit}
            </figcaption>
          </div>

          <HeroExhibitionPass dropRef={passDropRef} scrollRef={passScrollRef} active />
        </div>

        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col items-start text-left">
              <div className="mb-6">
                <DripHeading
                  as="h2"
                  scrubbed={false}
                  palette={['#D4D7DD', '#B08D57', '#C5B9A5']}
                  className="font-serif-heading text-[clamp(2.15rem,4.4vw,4.85rem)] font-light tracking-[-0.02em] leading-[0.98] max-w-[15ch]"
                >
                  {SITE_META.heroHeading}
                </DripHeading>
              </div>
              <p className="font-serif-editorial max-w-[34ch] border-l border-gold/55 pl-4 sm:pl-5 text-[19px] sm:text-[21px] leading-[1.48] tracking-[-0.005em] text-ivory/90">
                Crafting agentic AI, MCP servers, and resilient backends{' '}
                <em className="italic">with quiet rigor.</em>
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton
                  variant="primary"
                  href={CONTACT_INFO.resumeUrl}
                  target="_blank"
                  rel="noopener"
                  ariaLabel="View résumé (PDF, opens in a new tab)"
                >
                  View résumé ↗
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('work');
                  }}
                >
                  Explore work
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contact');
                  }}
                >
                  Get in touch →
                </MagneticButton>
              </div>
            </div>

            <figure className="order-1 lg:order-2 lg:col-span-6 w-full max-w-[390px] sm:max-w-[420px] lg:max-w-[min(450px,54svh)] mx-auto lg:ml-auto lg:mr-0">
              <ClassicMuseumFrame>
                <div
                  data-painting-surface
                  style={{ aspectRatio: SITE_META.heroArtwork.aspectRatio }}
                  className="relative w-full overflow-hidden bg-surface"
                >
                  <img
                    src={SITE_META.heroArtwork.src}
                    alt={SITE_META.heroArtwork.alt}
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-left-top"
                  />
                  <HandLightOverlay
                    leftPercent="48.5%"
                    topPercent="12.1%"
                    prefersReducedMotion={prefersReducedMotion}
                    raysScale={raysScale}
                    raysRotate={raysRotate}
                    raysOpacity={raysOpacity}
                    coreScale={coreScale}
                    coreOpacity={coreOpacity}
                  />
                </div>
              </ClassicMuseumFrame>
              <figcaption className="mt-4 font-serif-heading italic text-[12px] tracking-[0.04em] text-stone">
                {SITE_META.heroArtwork.credit}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      style={
        {
          '--c1': '#D4D7DD',
          '--c2': '#B08D57',
          '--c3': '#C5B9A5',
        } as React.CSSProperties
      }
      className="blossom relative bg-wall h-[380vh]"
    >
      <div
        ref={stageRef}
        className="stage sticky top-0 min-h-[100svh] h-[100svh] flex items-center overflow-hidden"
      >
        {/* PHASE 1: Curved doorway window + WebGL ink spread shader + luminance-adaptive name */}
        <div
          ref={blossomStageRef}
          className={`${debugInk ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'} absolute inset-0 z-20 will-change-[transform,opacity]`}
          onClick={handleDebugClick}
        >
          <div
            ref={frameOuterRef}
            className="deco-frame frame absolute border border-[#d4af63]/65 bg-wall p-[22px] shadow-[0_22px_48px_-14px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            <div className="deco-chrome pointer-events-none absolute inset-0 z-[2]" aria-hidden="true">
              <div
                ref={frameMidRef}
                className="absolute inset-[9px] border border-[#d4af63]/32 pointer-events-none"
              />
              <div ref={decoCornersRef} style={{ opacity: 0 }}>
                <ArtDecoCornerBrackets />
              </div>
              <ArtDecoAxialKeystones />
            </div>
            <div
              ref={frameInnerRef}
              data-painting-surface
              className="relative h-full w-full overflow-hidden border border-[#d4af63]/38 bg-surface"
            >
              {/* Static twilight fallback beneath WebGL canvas */}
              <img
                src={SECTION_ARTWORKS.opening.src}
                alt={SECTION_ARTWORKS.opening.alt}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover [filter:grayscale(1)_contrast(1.04)_brightness(0.55)]"
              />
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="absolute inset-0 h-full w-full block"
              />

              {debugInk &&
                debugDots.map(([u, v], idx) => (
                  <span
                    key={`${u}-${v}-${idx}`}
                    style={{ left: `${u * 100}%`, top: `${v * 100}%` }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-white z-40"
                  />
                ))}
            </div>
          </div>

          {/* Centered luminance-adaptive name locked to center of the curved window */}
          <div
            ref={titleContainerRef}
            className="pointer-events-none absolute inset-x-0 z-30 flex items-center justify-center px-6"
          >
            <div ref={introNameRef} className="rtitle max-w-5xl text-center">
              <p
                ref={hiLabelRef}
                className="hi flow-scrub mb-2 font-serif-heading italic text-[clamp(1.3rem,2.2vw,2rem)] tracking-[0.06em]"
              >
                Hi, I&apos;m
              </p>
              <DripHeading
                as="h1"
                scrubbed
                palette={['#D4D7DD', '#B08D57', '#C5B9A5']}
                className="font-serif-heading font-normal tracking-[-0.02em] leading-[1.02] text-center mx-auto"
              >
                {SITE_META.fullName.split(' ')[0]}
                <br />
                {SITE_META.fullName.split(' ').slice(1).join(' ')}
              </DripHeading>
              <p
                ref={roleTagRef}
                className="role flow-scrub mt-5 text-[13px] sm:text-[14.5px] font-medium uppercase tracking-[0.26em]"
              >
                {SITE_META.roles}
              </p>
            </div>
          </div>

          <figcaption
            ref={openingCreditRef}
            className="flow-scrub pointer-events-none absolute inset-x-0 z-20 font-serif-heading italic text-[12px] tracking-[0.04em] text-center"
          >
            {SECTION_ARTWORKS.opening.credit}
          </figcaption>
        </div>

        {/* Quiet scroll cue visible at the initial bottom edge before first scroll */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: scrollCueOpacity }}
          className="pointer-events-none fixed bottom-3 sm:bottom-4 inset-x-0 z-20 flex justify-center"
        >
          <span className="text-[11px] uppercase tracking-[0.22em] text-ivory/65">
            Scroll ↓
          </span>
        </motion.div>

        {/* Hanging Interactive Name & Role Card Pass */}
        <HeroExhibitionPass
          dropRef={passDropRef}
          scrollRef={passScrollRef}
          active
        />

        {/* PHASE 2: Greeting alongside Napoleon painting (padded safely below sticky nav) */}
        <motion.div
          style={{
            opacity: stageTwoOpacity,
            y: stageTwoY,
            pointerEvents: stageTwoPointer,
          }}
          className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10 pt-24 pb-10 sm:pt-28 md:pt-28 md:pb-12 will-change-transform"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-center">
            <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col items-start text-left">
              <div ref={roleHeadingRef} className="mb-4 sm:mb-6">
                <DripHeading
                  as="h2"
                  scrubbed
                  palette={['#D4D7DD', '#B08D57', '#C5B9A5']}
                  className="font-serif-heading text-[clamp(2.1rem,4.4vw,4.85rem)] font-light tracking-[-0.02em] leading-[0.98] max-w-[15ch]"
                >
                  {SITE_META.heroHeading}
                </DripHeading>
              </div>

              <p
                ref={stmtRef}
                className="flow-scrub font-serif-editorial max-w-[34ch] border-l border-gold/55 pl-4 sm:pl-5 text-[19px] sm:text-[21px] leading-[1.48] tracking-[-0.005em]"
              >
                Crafting agentic AI, MCP servers, and resilient backends{' '}
                <em className="italic">with quiet rigor.</em>
              </p>

              <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton
                  variant="primary"
                  href={CONTACT_INFO.resumeUrl}
                  target="_blank"
                  rel="noopener"
                  ariaLabel="View résumé (PDF, opens in a new tab)"
                >
                  View résumé ↗
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('work');
                  }}
                >
                  Explore work
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contact');
                  }}
                >
                  Get in touch →
                </MagneticButton>
              </div>
            </div>

            <figure className="order-1 lg:order-2 lg:col-span-6 w-full max-w-[min(260px,30svh)] sm:max-w-[360px] lg:max-w-[min(450px,54svh)] mx-auto lg:ml-auto lg:mr-0">
              <ClassicMuseumFrame>
                <div
                  data-painting-surface
                  style={{ aspectRatio: SITE_META.heroArtwork.aspectRatio }}
                  className="relative w-full overflow-hidden bg-surface"
                >
                  <motion.div
                    style={{ scale: imageScale }}
                    className="absolute inset-0 origin-[10%_12.1%] will-change-transform"
                  >
                    <img
                      src={SITE_META.heroArtwork.src}
                      alt={SITE_META.heroArtwork.alt}
                      loading="eager"
                      fetchPriority="high"
                      className="h-full w-full object-cover object-left-top"
                    />

                    <HandLightOverlay
                      leftPercent="48.5%"
                      topPercent="12.1%"
                      prefersReducedMotion={prefersReducedMotion}
                      raysScale={raysScale}
                      raysRotate={raysRotate}
                      raysOpacity={raysOpacity}
                      coreScale={coreScale}
                      coreOpacity={coreOpacity}
                    />
                  </motion.div>
                </div>
              </ClassicMuseumFrame>
              <figcaption
                ref={creditRef}
                className="flow-scrub mt-3 sm:mt-4 font-serif-heading italic text-[12px] tracking-[0.04em]"
              >
                {SITE_META.heroArtwork.credit}
              </figcaption>
            </figure>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
