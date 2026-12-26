import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CENTRAL_STAR, type FictionalPlanet } from '../../data/cosmosData';
import { MOTION_CONFIG } from '../../animations/motionConfig';
import './PlanetDetails.css';

interface PlanetDetailsProps {
  planet: FictionalPlanet | null;
  onClose: () => void;
  onStepPlanet: (direction: -1 | 1) => void;
  isReducedMotion: boolean;
}

export function PlanetDetails({
  planet,
  onClose,
  onStepPlanet,
  isReducedMotion,
}: PlanetDetailsProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!planet) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onStepPlanet(-1);
      if (e.key === 'ArrowRight') onStepPlanet(1);
    };

    window.addEventListener('keydown', handleKey);
    closeBtnRef.current?.focus();

    if (!isReducedMotion && panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { x: 40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: MOTION_CONFIG.durations.base,
          ease: MOTION_CONFIG.easings.outExpo,
        }
      );
    }

    return () => window.removeEventListener('keydown', handleKey);
  }, [planet, onClose, onStepPlanet, isReducedMotion]);

  if (!planet) return null;

  return (
    <div
      className="planet-detail-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planet-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} className="planet-detail-panel">
        <div className="planet-detail-topbar">
          <div className="planet-detail-nav">
            <button
              type="button"
              className="solar-ctrl-btn"
              onClick={() => onStepPlanet(-1)}
              aria-label="Previous planet"
            >
              <ChevronLeft size={15} aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="solar-ctrl-btn"
              onClick={() => onStepPlanet(1)}
              aria-label="Next planet"
            >
              <span>Next</span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="solar-ctrl-btn"
            onClick={onClose}
            aria-label="Close planet detail view"
          >
            <span>Close</span>
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="planet-detail-hero">
          <div className="planet-illustration-stage" aria-hidden="true">
            <div
              className="planet-sphere-large"
              style={{
                background: `radial-gradient(circle at 32% 32%, ${planet.primaryColor}, ${planet.secondaryColor} 75%)`,
                boxShadow: `0 0 46px ${planet.atmosphereColor}`,
              }}
            >
              <div className="planet-surface-bands" />
            </div>
            <svg className="planet-orbit-ring-svg" viewBox="0 0 200 200" fill="none">
              <circle
                cx="100"
                cy="100"
                r="88"
                stroke="rgba(150, 190, 220, 0.25)"
                strokeWidth="0.75"
                strokeDasharray="3 6"
              />
              <circle cx="188" cy="100" r="3" fill="#70DDF2" />
              {planet.hasRings && (
                <ellipse
                  cx="100"
                  cy="100"
                  rx="95"
                  ry="28"
                  transform="rotate(-18 100 100)"
                  stroke={planet.ringColor || 'rgba(220,235,250,0.4)'}
                  strokeWidth="2.5"
                />
              )}
            </svg>
          </div>

          <div>
            <span className="font-mono-tech" style={{ color: 'var(--accent-cyan)' }}>
              {planet.designation} · {planet.coordinates}
            </span>
            <h3 id="planet-detail-title" className="planet-detail-name">
              {planet.name}
            </h3>
            <p
              style={{
                margin: '0.5rem 0 0',
                color: 'var(--text-secondary)',
                fontSize: 'var(--text-sm)',
              }}
            >
              {planet.classification}
            </p>
            <span className="planet-status-tag">{planet.explorationStatus}</span>
          </div>
        </div>

        <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.7 }}>
          {planet.description}
        </p>

        <div className="planet-metrics-grid">
          <div className="planet-metric-cell">
            <span className="planet-metric-label">Diameter</span>
            <span className="planet-metric-value">
              {planet.diameterKm.toLocaleString()} km
            </span>
          </div>
          <div className="planet-metric-cell">
            <span className="planet-metric-label">Orbital Period</span>
            <span className="planet-metric-value">
              {planet.orbitalPeriodDays.toLocaleString()} days
            </span>
          </div>
          <div className="planet-metric-cell">
            <span className="planet-metric-label">Surface Temp</span>
            <span className="planet-metric-value">{planet.surfaceTempK} K</span>
          </div>
          <div className="planet-metric-cell">
            <span className="planet-metric-label">Star Distance</span>
            <span className="planet-metric-value">
              {planet.distanceAU} AU ({CENTRAL_STAR.name})
            </span>
          </div>
          <div className="planet-metric-cell">
            <span className="planet-metric-label">Surface Gravity</span>
            <span className="planet-metric-value">{planet.surfaceGravityG} g</span>
          </div>
          <div className="planet-metric-cell">
            <span className="planet-metric-label">Natural Satellites</span>
            <span className="planet-metric-value">{planet.moonsCount}</span>
          </div>
        </div>

        <div className="planet-atmo-section">
          <span className="font-mono-tech" style={{ color: 'var(--text-secondary)' }}>
            Atmospheric Composition
          </span>
          <div className="planet-atmo-bar" aria-label="Atmospheric gas breakdown">
            {planet.atmosphere.map((gas) => (
              <div
                key={gas.formula}
                style={{
                  width: `${gas.percentage}%`,
                  backgroundColor: gas.color,
                }}
                title={`${gas.gas}: ${gas.percentage}%`}
              />
            ))}
          </div>
          <div className="planet-atmo-legend">
            {planet.atmosphere.map((gas) => (
              <div key={gas.formula} className="planet-atmo-item">
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    backgroundColor: gas.color,
                    display: 'inline-block',
                  }}
                  aria-hidden="true"
                />
                <span>
                  {gas.gas} ({gas.formula}) — {gas.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="planet-disclaimer">
          ILLUSTRATIVE FICTIONAL DATA — {planet.name} and its host star {CENTRAL_STAR.name} are
          fictional astronomical models created for this interactive experience, not real-world
          observational telemetry.
        </div>
      </div>
    </div>
  );
}
