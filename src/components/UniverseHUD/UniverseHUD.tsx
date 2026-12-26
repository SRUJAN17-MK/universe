import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  Home,
  Pause,
  Play,
  Search,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  COSMIC_SCALES,
  SEARCHABLE_OBJECTS,
  SOLAR_PLANETS,
  type SolarPlanetData,
} from '../../data/infiniteUniverseData';
import './UniverseHUD.css';

interface UniverseHUDProps {
  targetZoom: number;
  liveZoom: number;
  onSetZoom: (z: number) => void;
  selectedPlanet: SolarPlanetData | null;
  onSelectPlanet: (p: SolarPlanetData | null) => void;
  isReducedMotion: boolean;
  onToggleReducedMotion: () => void;
  isSoundOn: boolean;
  onToggleSound: () => void;
}

export function UniverseHUD({
  targetZoom,
  liveZoom,
  onSetZoom,
  selectedPlanet,
  onSelectPlanet,
  isReducedMotion,
  onToggleReducedMotion,
  isSoundOn,
  onToggleSound,
}: UniverseHUDProps) {
  const [panelOpen, setPanelOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const activeScaleIndex = Math.min(6, Math.max(0, Math.round(liveZoom)));
  const activeScale = COSMIC_SCALES[activeScaleIndex];

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCHABLE_OBJECTS;
    return SEARCHABLE_OBJECTS.filter(
      (obj) =>
        obj.name.toLowerCase().includes(q) ||
        obj.category.toLowerCase().includes(q) ||
        obj.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelectSearch = (item: (typeof SEARCHABLE_OBJECTS)[number]) => {
    onSetZoom(item.scaleIndex);
    if (item.planetId) {
      const found = SOLAR_PLANETS.find((p) => p.id === item.planetId) || null;
      onSelectPlanet(found);
    } else {
      onSelectPlanet(null);
    }
    setSearchOpen(false);
    setPanelOpen(true);
  };

  return (
    <div className="uhud-root">
      {/* TOP BAR */}
      <header className="uhud-top" role="banner">
        <div className="uhud-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            <circle cx="12" cy="12" r="2.2" fill="#E63946" />
            <path d="M12 1V4M12 20V23M1 12H4M20 12H23" stroke="#E63946" strokeWidth="1" />
          </svg>
          <span className="uhud-brand-name">COSMOS</span>
          <span className="uhud-brand-tag">INFINITE UNIVERSE</span>
        </div>

        <div className="uhud-top-actions">
          <button
            type="button"
            className="uhud-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="Search celestial objects"
          >
            <Search size={13} aria-hidden="true" />
            <span className="uhud-btn-text">Search</span>
          </button>

          <button
            type="button"
            className="uhud-btn"
            aria-pressed={isSoundOn}
            onClick={onToggleSound}
            aria-label={isSoundOn ? 'Mute ambient space audio' : 'Enable ambient space audio'}
          >
            {isSoundOn ? (
              <Volume2 size={13} aria-hidden="true" />
            ) : (
              <VolumeX size={13} aria-hidden="true" />
            )}
            <span className="uhud-btn-text">{isSoundOn ? 'Audio On' : 'Audio Off'}</span>
          </button>

          <button
            type="button"
            className="uhud-btn"
            aria-pressed={isReducedMotion}
            onClick={onToggleReducedMotion}
            aria-label={isReducedMotion ? 'Enable motion' : 'Reduce motion'}
          >
            {isReducedMotion ? (
              <Play size={13} aria-hidden="true" />
            ) : (
              <Pause size={13} aria-hidden="true" />
            )}
            <span className="uhud-btn-text">{isReducedMotion ? 'Reduced' : 'Motion'}</span>
          </button>

          <Link to="/privacy" className="uhud-btn" title="Privacy Policy">
            <span>Privacy</span>
          </Link>
          <Link to="/terms" className="uhud-btn" title="Terms and Conditions">
            <span>Terms</span>
          </Link>
        </div>
      </header>

      {/* MIDDLE: CONTEXTUAL SIDE PANEL */}
      <div className="uhud-middle">
        <aside className="uhud-panel" aria-label="Contextual astronomical telemetry">
          <div className="uhud-panel-head">
            <div>
              <span className="uhud-panel-eyebrow">
                {selectedPlanet
                  ? `SOLAR SYSTEM // ${selectedPlanet.classification}`
                  : `SCALE 0${activeScale.index + 1} // ${activeScale.subtitle}`}
              </span>
              <h1 className="uhud-panel-title">
                {selectedPlanet ? selectedPlanet.name : activeScale.name}
              </h1>
            </div>
            <button
              type="button"
              className="uhud-btn"
              style={{ minHeight: '30px', padding: '0.2rem 0.45rem' }}
              onClick={() => setPanelOpen((p) => !p)}
              aria-expanded={panelOpen}
              aria-label={panelOpen ? 'Collapse telemetry panel' : 'Expand telemetry panel'}
            >
              {panelOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>
          </div>

          {panelOpen && (
            <>
              {selectedPlanet ? (
                <>
                  <p className="uhud-panel-desc">{selectedPlanet.description}</p>
                  <div className="uhud-metrics">
                    <div className="uhud-metric">
                      <span className="uhud-metric-label">Diameter</span>
                      <span className="uhud-metric-val">{selectedPlanet.diameterKm}</span>
                    </div>
                    <div className="uhud-metric">
                      <span className="uhud-metric-label">Sun Distance</span>
                      <span className="uhud-metric-val">{selectedPlanet.distanceAU}</span>
                    </div>
                    <div className="uhud-metric">
                      <span className="uhud-metric-label">Orbital Period</span>
                      <span className="uhud-metric-val">{selectedPlanet.orbitalPeriod}</span>
                    </div>
                    <div className="uhud-metric">
                      <span className="uhud-metric-label">Rotation</span>
                      <span className="uhud-metric-val">{selectedPlanet.rotationPeriod}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="uhud-btn"
                    onClick={() => onSelectPlanet(null)}
                  >
                    Back to Solar System Overview
                  </button>
                </>
              ) : (
                <>
                  <p className="uhud-panel-desc">{activeScale.description}</p>
                  <div className="uhud-metrics">
                    {activeScale.metrics.map((m) => (
                      <div key={m.label} className="uhud-metric">
                        <span className="uhud-metric-label">{m.label}</span>
                        <span className="uhud-metric-val">{m.value}</span>
                      </div>
                    ))}
                  </div>

                  {activeScale.index === 2 && (
                    <div>
                      <span
                        className="uhud-metric-label"
                        style={{ display: 'block', marginBottom: '0.4rem' }}
                      >
                        Select Planet
                      </span>
                      <div className="uhud-planet-pills">
                        {SOLAR_PLANETS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            className="uhud-planet-pill"
                            aria-pressed={false}
                            onClick={() => onSelectPlanet(p)}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <ul className="uhud-features">
                    {activeScale.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <div className="uhud-note">{activeScale.scientificNote}</div>
                </>
              )}
            </>
          )}
        </aside>
      </div>

      {/* BOTTOM BAR: SCALE TIMELINE & CAMERA CONTROLS */}
      <footer className="uhud-bottom" role="contentinfo">
        <div className="uhud-bottom-top">
          <div className="uhud-location-group">
            <span className="uhud-location-name">
              LOCATION: {activeScale.name}
            </span>
            <span className="uhud-scale-badge">
              SCALE: {activeScale.scaleSpan} ({activeScale.logMeters})
            </span>
            <span className="uhud-scale-badge" style={{ color: 'var(--text-muted)' }}>
              ZOOM {liveZoom.toFixed(2)} / 6.00
            </span>
          </div>

          <div className="uhud-zoom-controls" role="group" aria-label="Camera zoom controls">
            <button
              type="button"
              className="uhud-btn"
              onClick={() => onSetZoom(Math.max(0, Number((targetZoom - 0.5).toFixed(2))))}
              aria-label="Zoom in toward Earth"
              title="Zoom in"
            >
              <ZoomIn size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="uhud-btn"
              onClick={() => onSetZoom(Math.min(6, Number((targetZoom + 0.5).toFixed(2))))}
              aria-label="Zoom out toward Cosmic Web"
              title="Zoom out"
            >
              <ZoomOut size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="uhud-btn"
              onClick={() => {
                onSelectPlanet(null);
                onSetZoom(0);
              }}
              aria-label="Reset camera to Earth"
            >
              <Home size={13} aria-hidden="true" />
              <span>Reset to Earth</span>
            </button>
          </div>
        </div>

        <nav className="uhud-timeline" aria-label="Cosmic scale timeline">
          {COSMIC_SCALES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="uhud-stage-btn"
              aria-current={activeScaleIndex === s.index ? 'step' : undefined}
              onClick={() => {
                if (s.index !== 2) onSelectPlanet(null);
                onSetZoom(s.index);
              }}
            >
              <span className="uhud-stage-idx">0{s.index + 1}</span>
              <span className="uhud-stage-label">{s.name}</span>
            </button>
          ))}
        </nav>
      </footer>

      {/* SEARCH MODAL */}
      {searchOpen && (
        <div
          className="uhud-search-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search celestial objects"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="uhud-search-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="uhud-panel-eyebrow">Navigate Celestial Catalog</span>
              <button
                type="button"
                className="uhud-btn"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            <input
              type="search"
              autoFocus
              className="discovery-search-input"
              placeholder="Search Earth, Jupiter, Milky Way, Andromeda, Cosmic Web..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <div className="uhud-search-list">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="uhud-search-row"
                  onClick={() => handleSelectSearch(item)}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.6875rem',
                        color: 'var(--accent-cyan)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.category} · {item.distance}
                    </div>
                    <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginTop: '0.15rem' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      {item.summary}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
