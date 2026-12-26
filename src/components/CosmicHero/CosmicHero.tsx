import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Compass } from 'lucide-react';
import { CENTRAL_STAR } from '../../data/cosmosData';
import { MOTION_CONFIG } from '../../animations/motionConfig';
import { useMagnetic } from '../../hooks/useMagnetic';
import { StarfieldCanvas } from '../Starfield/StarfieldCanvas';
import './CosmicHero.css';

interface CosmicHeroProps {
  isReducedMotion: boolean;
}

export function CosmicHero({ isReducedMotion }: CosmicHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const primaryBtnRef = useMagnetic<HTMLButtonElement>({
    strength: 0.2,
    disabled: isReducedMotion,
  });
  const secondaryBtnRef = useMagnetic<HTMLButtonElement>({
    strength: 0.16,
    disabled: isReducedMotion,
  });

  useEffect(() => {
    if (isReducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 26,
        opacity: 0,
        duration: MOTION_CONFIG.durations.slow,
        ease: MOTION_CONFIG.easings.outExpo,
        stagger: MOTION_CONFIG.stagger.base,
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, [isReducedMotion]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="cosmic-hero"
      aria-labelledby="hero-heading"
    >
      <StarfieldCanvas
        isReducedMotion={isReducedMotion}
        density="hero"
        parallaxIntensity={MOTION_CONFIG.parallax.heroIntensity}
      />
      <div className="hero-nebula" aria-hidden="true" />

      {/* Central Celestial Object & Technical Reticles */}
      <div className="hero-celestial-stage" aria-hidden="true">
        <div className="hero-star-core" />
        <svg className="hero-reticle-svg" viewBox="0 0 400 400" fill="none">
          <circle
            cx="200"
            cy="200"
            r="188"
            stroke="rgba(150, 190, 220, 0.18)"
            strokeWidth="0.75"
            strokeDasharray="3 7"
          />
          <circle
            cx="200"
            cy="200"
            r="150"
            stroke="rgba(112, 221, 242, 0.24)"
            strokeWidth="0.75"
          />
          <path
            d="M200 4V20M200 380V396M4 200H20M380 200H396"
            stroke="rgba(112, 221, 242, 0.55)"
            strokeWidth="1"
          />
          <circle cx="350" cy="200" r="3" fill="#70DDF2" />
        </svg>
        <svg className="hero-reticle-svg-counter" viewBox="0 0 320 320" fill="none">
          <circle
            cx="160"
            cy="160"
            r="112"
            stroke="rgba(220, 235, 250, 0.14)"
            strokeWidth="0.75"
            strokeDasharray="1 10"
          />
          <path
            d="M160 12A148 148 0 0 1 308 160"
            stroke="rgba(57, 137, 214, 0.45)"
            strokeWidth="1"
          />
        </svg>
      </div>

      <div className="cosmos-container hero-content-layer">
        <div className="cosmos-grid">
          <div className="hero-copy-col">
            <div className="hero-telemetry-bar" data-hero-reveal>
              <span className="hero-telemetry-dot" aria-hidden="true" />
              <span>SYSTEM {CENTRAL_STAR.designation}</span>
              <span aria-hidden="true">·</span>
              <span>{CENTRAL_STAR.coordinates}</span>
            </div>

            <h1 id="hero-heading" className="hero-headline" data-hero-reveal>
              <span className="hero-headline-line">THE UNIVERSE</span>
              <span className="hero-headline-line">IS NOT STATIC.</span>
            </h1>

            <p className="hero-supporting" data-hero-reveal>
              An interactive journey through distant worlds, celestial systems and
              unexplored dimensions.
            </p>

            <div className="hero-actions" data-hero-reveal>
              <button
                ref={primaryBtnRef}
                type="button"
                className="btn-instrument btn-instrument-primary"
                onClick={() => scrollToSection('solar-system')}
              >
                <span>EXPLORE THE UNIVERSE</span>
                <ArrowDownRight size={15} aria-hidden="true" />
              </button>

              <button
                ref={secondaryBtnRef}
                type="button"
                className="btn-instrument"
                onClick={() => scrollToSection('deep-space')}
              >
                <Compass size={15} aria-hidden="true" />
                <span>DISCOVER THE PROJECT</span>
              </button>
            </div>

            <div className="hero-metadata-strip" data-hero-reveal>
              <div className="hero-meta-item">
                <span className="hero-meta-label">Primary Anchor</span>
                <span className="hero-meta-value">{CENTRAL_STAR.name}</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-label">Mapped Bodies</span>
                <span className="hero-meta-value">07 Fictional Worlds</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-label">Dataset Mode</span>
                <span className="hero-meta-value">Illustrative Telemetry</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="hero-scroll-indicator"
        onClick={() => scrollToSection('solar-system')}
        aria-label="Scroll to interactive solar system"
      >
        <span className="hero-scroll-line" aria-hidden="true" />
        <span>Initiate Orbital Scan</span>
      </button>
    </section>
  );
}
