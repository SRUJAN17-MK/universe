import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  CENTRAL_STAR,
  FICTIONAL_PLANETS,
  type FictionalPlanet,
} from '../../data/cosmosData';
import './SolarSystem.css';

interface SolarSystemProps {
  isReducedMotion: boolean;
  selectedPlanetId: string | null;
  onSelectPlanet: (planet: FictionalPlanet) => void;
}

interface ProjectedPlanet {
  planet: FictionalPlanet;
  x: number;
  y: number;
  r: number;
}

export function SolarSystem({
  isReducedMotion,
  selectedPlanetId,
  onSelectPlanet,
}: SolarSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [hoveredPlanet, setHoveredPlanet] = useState<{
    planet: FictionalPlanet;
    x: number;
    y: number;
  } | null>(null);

  // Mutable animation state refs to avoid React re-renders per frame
  const stateRef = useRef({
    elapsed: 0,
    zoom: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
    dragMoved: false,
    lastPointerX: 0,
    lastPointerY: 0,
    hoveredId: null as string | null,
    selectedId: selectedPlanetId,
    isPaused: false,
    isReducedMotion,
    projected: [] as ProjectedPlanet[],
  });

  useEffect(() => {
    stateRef.current.selectedId = selectedPlanetId;
  }, [selectedPlanetId]);

  useEffect(() => {
    stateRef.current.isPaused = isPaused;
  }, [isPaused]);

  useEffect(() => {
    stateRef.current.isReducedMotion = isReducedMotion;
  }, [isReducedMotion]);

  useEffect(() => {
    stateRef.current.zoom = zoom;
  }, [zoom]);

  const handleResetView = () => {
    setZoom(1);
    stateRef.current.zoom = 1;
    stateRef.current.panX = 0;
    stateRef.current.panY = 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : 800;
      height = parent ? parent.clientHeight : 560;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      const st = stateRef.current;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!st.isPaused && !st.isReducedMotion) {
        st.elapsed += dt;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2 + st.panX;
      const cy = height / 2 + st.panY;
      const baseScale = (Math.min(width, height) * 0.45) * st.zoom;

      // Subtle coordinate crosshairs
      ctx.strokeStyle = 'rgba(150, 190, 220, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - baseScale * 1.05, cy);
      ctx.lineTo(cx + baseScale * 1.05, cy);
      ctx.moveTo(cx, cy - baseScale * 1.05);
      ctx.lineTo(cx, cy + baseScale * 1.05);
      ctx.stroke();

      // Central Star: Aurelia-9
      const starRadius = Math.max(14, 20 * st.zoom);
      const starGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, starRadius * 3.4);
      starGlow.addColorStop(0, '#FFFFFF');
      starGlow.addColorStop(0.22, '#DCEBFA');
      starGlow.addColorStop(0.45, 'rgba(112, 221, 242, 0.42)');
      starGlow.addColorStop(1, 'rgba(57, 137, 214, 0)');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, starRadius * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F0F5FA';
      ctx.beginPath();
      ctx.arc(cx, cy, starRadius * 0.72, 0, Math.PI * 2);
      ctx.fill();

      const projectedList: ProjectedPlanet[] = [];
      const hasSelection = Boolean(st.selectedId);

      // Draw orbits and planets
      for (let i = 0; i < FICTIONAL_PLANETS.length; i++) {
        const p = FICTIONAL_PLANETS[i];
        const a = p.orbitalRadiusNormalized * baseScale;
        const b = a * (1 - p.eccentricity);
        const isSelected = st.selectedId === p.id;
        const isHovered = st.hoveredId === p.id;

        // Orbit ellipse
        ctx.save();
        ctx.strokeStyle = isSelected
          ? 'rgba(112, 221, 242, 0.52)'
          : isHovered
            ? 'rgba(112, 221, 242, 0.34)'
            : hasSelection
              ? 'rgba(150, 190, 220, 0.08)'
              : 'rgba(150, 190, 220, 0.16)';
        ctx.lineWidth = isSelected ? 1.4 : 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Mathematical orbital position
        const angle = p.initialAngleRad + st.elapsed * p.orbitalSpeedRadPerSec;
        const px = cx + Math.cos(angle) * a;
        const py = cy + Math.sin(angle) * b;
        const pr = Math.max(5, p.radiusPx * Math.min(1.5, 0.75 + st.zoom * 0.35));

        projectedList.push({ planet: p, x: px, y: py, r: pr });

        ctx.save();
        if (hasSelection && !isSelected && !isHovered) {
          ctx.globalAlpha = 0.38;
        }

        // Atmosphere glow
        const atmo = ctx.createRadialGradient(px, py, pr * 0.7, px, py, pr * 2.1);
        atmo.addColorStop(0, p.atmosphereColor);
        atmo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = atmo;
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Rings (behind/around)
        if (p.hasRings && p.ringColor) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.32);
          ctx.strokeStyle = p.ringColor;
          ctx.lineWidth = Math.max(1.5, pr * 0.18);
          ctx.beginPath();
          ctx.ellipse(0, 0, pr * 1.95, pr * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Planet sphere with directional lighting toward central star
        const lightAngle = Math.atan2(cy - py, cx - px);
        const lx = px + Math.cos(lightAngle) * pr * 0.35;
        const ly = py + Math.sin(lightAngle) * pr * 0.35;
        const sphereGrad = ctx.createRadialGradient(lx, ly, pr * 0.1, px, py, pr);
        sphereGrad.addColorStop(0, p.primaryColor);
        sphereGrad.addColorStop(1, p.secondaryColor);

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();

        // Selection or Hover Reticle
        if (isSelected || isHovered) {
          const retR = pr + 8;
          ctx.strokeStyle = '#70DDF2';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(px, py, retR, 0, Math.PI * 2);
          ctx.stroke();

          // Technical label next to selected/hovered body
          ctx.fillStyle = '#F0F5FA';
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.fillText(p.name.toUpperCase(), px + retR + 8, py + 4);
        }

        ctx.restore();
      }

      st.projected = projectedList;

      if (isVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          cancelAnimationFrame(rafId);
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const findPlanetAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    for (const item of stateRef.current.projected) {
      const dx = x - item.x;
      const dy = y - item.y;
      const hitRadius = Math.max(18, item.r + 10);
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        return { planet: item.planet, x: item.x, y: item.y };
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stateRef.current.isDragging = true;
    stateRef.current.dragMoved = false;
    stateRef.current.lastPointerX = e.clientX;
    stateRef.current.lastPointerY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (st.isDragging) {
      const dx = e.clientX - st.lastPointerX;
      const dy = e.clientY - st.lastPointerY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        st.dragMoved = true;
      }
      st.panX += dx;
      st.panY += dy;
      st.lastPointerX = e.clientX;
      st.lastPointerY = e.clientY;
      setHoveredPlanet(null);
      return;
    }

    const hit = findPlanetAt(e.clientX, e.clientY);
    st.hoveredId = hit ? hit.planet.id : null;
    setHoveredPlanet(hit);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    const wasDrag = st.dragMoved;
    st.isDragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!wasDrag) {
      const hit = findPlanetAt(e.clientX, e.clientY);
      if (hit) {
        onSelectPlanet(hit.planet);
      }
    }
  };

  const handlePointerLeave = () => {
    stateRef.current.hoveredId = null;
    setHoveredPlanet(null);
  };

  return (
    <section
      id="solar-system"
      className="solar-section"
      aria-labelledby="solar-heading"
    >
      <div className="cosmos-container">
        <div className="solar-header">
          <div>
            <span className="section-eyebrow">01 / Interactive Orbital Instrument</span>
            <h2 id="solar-heading" className="solar-title">
              The {CENTRAL_STAR.name} System
            </h2>
          </div>
          <p className="solar-subtitle">
            Seven fictional worlds orbiting a sub-luminous ice-blue star. Drag to pan,
            zoom to inspect orbital mechanics, or select any body for full telemetry.
          </p>
        </div>

        <div className="solar-workspace">
          <div className="solar-viewport-wrap">
            <canvas
              ref={canvasRef}
              className="solar-canvas"
              aria-label="Interactive orbital map of the Aurelia-9 system. Use the planet directory alongside to select planets with keyboard."
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerLeave}
            />

            <div className="solar-hud-top">
              <div className="solar-hud-badge">
                <span>SCALE {zoom.toFixed(2)}×</span>
                <span aria-hidden="true"> · </span>
                <span>{isPaused || isReducedMotion ? 'PAUSED' : 'LIVE ORBIT'}</span>
              </div>

              <div className="solar-controls" role="group" aria-label="Orbital map controls">
                <button
                  type="button"
                  className="solar-ctrl-btn"
                  onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in"
                  title="Zoom in"
                >
                  <ZoomIn size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="solar-ctrl-btn"
                  onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out"
                  title="Zoom out"
                >
                  <ZoomOut size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="solar-ctrl-btn"
                  onClick={handleResetView}
                  aria-label="Reset view"
                  title="Reset view"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  className="solar-ctrl-btn"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-pressed={isPaused}
                  aria-label={isPaused ? 'Resume orbits' : 'Pause orbits'}
                >
                  {isPaused ? (
                    <Play size={14} aria-hidden="true" />
                  ) : (
                    <Pause size={14} aria-hidden="true" />
                  )}
                  <span>{isPaused ? 'Play' : 'Pause'}</span>
                </button>
              </div>
            </div>

            {hoveredPlanet && (
              <div
                className="solar-hover-tooltip"
                style={{
                  left: `${hoveredPlanet.x}px`,
                  top: `${hoveredPlanet.y}px`,
                }}
              >
                <div className="solar-tooltip-name">
                  {hoveredPlanet.planet.name} ({hoveredPlanet.planet.designation})
                </div>
                <div className="solar-tooltip-meta">
                  {hoveredPlanet.planet.distanceAU} AU · {hoveredPlanet.planet.surfaceTempK} K
                </div>
              </div>
            )}

            <div className="solar-hud-bottom">
              <span>DRAG TO PAN · CLICK BODY TO INSPECT</span>
              <span>ILLUSTRATIVE FICTIONAL MODEL</span>
            </div>
          </div>

          <aside className="solar-sidebar" aria-label="Planetary directory">
            <div className="solar-sidebar-head">
              <span className="font-mono-tech" style={{ color: 'var(--text-primary)' }}>
                Orbital Bodies (07)
              </span>
              <Maximize2 size={14} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
            </div>

            <ul className="solar-planet-list">
              {FICTIONAL_PLANETS.map((planet) => {
                const isSelected = selectedPlanetId === planet.id;
                return (
                  <li key={planet.id} className="solar-planet-item">
                    <button
                      type="button"
                      className="solar-planet-btn"
                      aria-pressed={isSelected}
                      onClick={() => onSelectPlanet(planet)}
                    >
                      <span
                        className="solar-planet-swatch"
                        style={{
                          background: `radial-gradient(circle at 35% 35%, ${planet.primaryColor}, ${planet.secondaryColor})`,
                        }}
                        aria-hidden="true"
                      />
                      <span>
                        <span className="solar-planet-name">{planet.name}</span>
                        <span className="solar-planet-class">{planet.classification}</span>
                      </span>
                      <span className="solar-planet-au">{planet.distanceAU} AU</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="solar-sidebar-foot">
              Note: All planets, orbital periods, and atmospheric profiles are fictional
              illustrative datasets created for COSMOS.
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
