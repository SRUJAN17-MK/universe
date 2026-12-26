import { useEffect, useRef } from 'react';
import { useParallax } from '../../hooks/useParallax';

interface Star {
  x: number;
  y: number;
  z: number; // depth 0.15 to 1.0
  size: number;
  opacity: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  tint: string;
}

interface StarfieldCanvasProps {
  isReducedMotion: boolean;
  density?: 'hero' | 'ambient';
  parallaxIntensity?: number;
  className?: string;
}

const STAR_TINTS = ['#F0F5FA', '#DCEBFA', '#70DDF2', '#E8C99B'];

export function StarfieldCanvas({
  isReducedMotion,
  density = 'hero',
  parallaxIntensity = 24,
  className = '',
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { stepParallax } = useParallax(isReducedMotion);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const createStars = () => {
      const isMobile = width < 768;
      const baseCount =
        density === 'hero' ? (isMobile ? 220 : 650) : isMobile ? 120 : 280;

      stars = Array.from({ length: baseCount }, () => {
        const z = 0.15 + Math.random() * 0.85;
        const tintIndex = Math.random() > 0.82 ? Math.floor(Math.random() * STAR_TINTS.length) : 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          z,
          size: 0.55 + z * 1.45,
          opacity: 0.25 + z * 0.68,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.4 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 4 * z,
          vy: (2 + Math.random() * 6) * z,
          tint: STAR_TINTS[tintIndex],
        };
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const parallax = stepParallax();
      const px = parallax.x * parallaxIntensity;
      const py = parallax.y * parallaxIntensity;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!isReducedMotion) {
          s.x += s.vx * dt;
          s.y -= s.vy * dt * 0.35;
          s.twinklePhase += s.twinkleSpeed * dt;

          if (s.y < -10) s.y = height + 10;
          if (s.x < -10) s.x = width + 10;
          if (s.x > width + 10) s.x = -10;
        }

        const drawX = s.x - px * s.z;
        const drawY = s.y - py * s.z;
        const twinkle = isReducedMotion ? 1 : 0.72 + 0.28 * Math.sin(s.twinklePhase);

        ctx.globalAlpha = s.opacity * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(drawX, drawY, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!isReducedMotion && isVisible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !isReducedMotion) {
          cancelAnimationFrame(rafId);
          lastTime = performance.now();
          rafId = requestAnimationFrame(drawFrame);
        } else if (!isVisible) {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);

    if (isReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [isReducedMotion, density, parallaxIntensity, stepParallax]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
}
