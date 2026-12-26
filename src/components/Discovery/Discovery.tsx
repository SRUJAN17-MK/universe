import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import {
  DISCOVERY_CATALOG,
  type CelestialDiscoveryItem,
  type DiscoveryCategory,
} from '../../data/cosmosData';
import './Discovery.css';

interface DiscoveryProps {
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onInspectPlanet: (planetId: string) => void;
}

const CATEGORIES: Array<'All' | DiscoveryCategory> = [
  'All',
  'Planets',
  'Moons',
  'Stars',
  'Nebulae',
  'Galaxies',
  'Asteroids',
];

type SortOption = 'name-asc' | 'dist-asc' | 'dist-desc' | 'category';

function CategoryVisual({ item }: { item: CelestialDiscoveryItem }) {
  const c = item.accentColor;
  switch (item.category) {
    case 'Stars':
      return (
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <circle cx="60" cy="60" r="44" fill={c} fillOpacity="0.12" />
          <circle cx="60" cy="60" r="28" fill={c} fillOpacity="0.24" />
          <circle cx="60" cy="60" r="16" fill={c} />
          <path d="M60 8V22M60 98V112M8 60H22M98 60H112" stroke={c} strokeWidth="1.2" />
        </svg>
      );
    case 'Galaxies':
      return (
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <ellipse
            cx="60"
            cy="60"
            rx="46"
            ry="18"
            transform="rotate(-24 60 60)"
            stroke={c}
            strokeOpacity="0.45"
            fill="none"
            strokeWidth="1.2"
          />
          <ellipse
            cx="60"
            cy="60"
            rx="30"
            ry="11"
            transform="rotate(-24 60 60)"
            stroke={c}
            fill={c}
            fillOpacity="0.14"
            strokeWidth="1"
          />
          <circle cx="60" cy="60" r="5" fill="#F0F5FA" />
        </svg>
      );
    case 'Nebulae':
      return (
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <circle cx="48" cy="54" r="28" fill={c} fillOpacity="0.18" />
          <circle cx="72" cy="66" r="24" fill="#3989D6" fillOpacity="0.18" />
          <path
            d="M20 84 C 44 46, 76 74, 100 36"
            stroke={c}
            strokeOpacity="0.65"
            strokeWidth="1.4"
            fill="none"
          />
          <circle cx="60" cy="58" r="2.5" fill="#F0F5FA" />
        </svg>
      );
    case 'Asteroids':
      return (
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <polygon
            points="36,42 64,28 88,46 82,78 52,88 32,68"
            fill="#1A2434"
            stroke={c}
            strokeWidth="1.5"
          />
          <circle cx="54" cy="52" r="5" stroke={c} strokeOpacity="0.45" fill="none" />
          <circle cx="68" cy="66" r="3" stroke={c} strokeOpacity="0.45" fill="none" />
        </svg>
      );
    case 'Moons':
    case 'Planets':
    default:
      return (
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <circle cx="60" cy="60" r="36" stroke={c} strokeOpacity="0.25" fill="none" strokeDasharray="3 5" />
          <circle cx="60" cy="60" r="22" fill={c} fillOpacity="0.85" />
          <circle cx="96" cy="60" r="2.5" fill="#70DDF2" />
        </svg>
      );
  }
}

export function Discovery({
  savedIds,
  onToggleSave,
  onInspectPlanet,
}: DiscoveryProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | DiscoveryCategory>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [activeItem, setActiveItem] = useState<CelestialDiscoveryItem | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: DISCOVERY_CATALOG.length };
    for (const item of DISCOVERY_CATALOG) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DISCOVERY_CATALOG.filter((item) => {
      if (savedOnly && !savedIds.includes(item.id)) return false;
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.designation.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'dist-asc') return a.distanceNumericLY - b.distanceNumericLY;
      if (sortBy === 'dist-desc') return b.distanceNumericLY - a.distanceNumericLY;
      return a.category.localeCompare(b.category);
    });
  }, [query, activeCategory, savedOnly, savedIds, sortBy]);

  const stepActiveItem = (dir: -1 | 1) => {
    if (!activeItem || filteredItems.length === 0) return;
    const idx = filteredItems.findIndex((i) => i.id === activeItem.id);
    if (idx === -1) return;
    const nextIdx = (idx + dir + filteredItems.length) % filteredItems.length;
    setActiveItem(filteredItems[nextIdx]);
  };

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
      if (e.key === 'ArrowLeft') stepActiveItem(-1);
      if (e.key === 'ArrowRight') stepActiveItem(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const clearFilters = () => {
    setQuery('');
    setActiveCategory('All');
    setSavedOnly(false);
    setSortBy('name-asc');
  };

  return (
    <section
      id="discovery"
      className="discovery-section"
      aria-labelledby="discovery-heading"
    >
      <div className="cosmos-container">
        <div className="discovery-header">
          <div>
            <span className="section-eyebrow">03 / Celestial Archive</span>
            <h2 id="discovery-heading" className="discovery-title">
              Universe Encyclopedia &amp; Discovery Index
            </h2>
          </div>
          <span className="font-mono-tech" style={{ color: 'var(--text-secondary)' }}>
            {filteredItems.length} OF {DISCOVERY_CATALOG.length} OBJECTS SHOWN
          </span>
        </div>

        <div className="discovery-controls">
          <div className="discovery-search-wrap">
            <Search size={15} className="discovery-search-icon" aria-hidden="true" />
            <label htmlFor="discovery-search" className="sr-only">
              Search celestial objects
            </label>
            <input
              id="discovery-search"
              type="search"
              className="discovery-search-input"
              placeholder="Search planets, stars, moons, nebulae, galaxies, asteroids..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="discovery-tab"
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly((s) => !s)}
            style={{ minHeight: '44px' }}
          >
            Saved ({savedIds.length})
          </button>

          <div>
            <label htmlFor="discovery-sort" className="sr-only">
              Sort discoveries
            </label>
            <select
              id="discovery-sort"
              className="discovery-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="dist-asc">Sort: Nearest</option>
              <option value="dist-desc">Sort: Farthest</option>
              <option value="category">Sort: Category</option>
            </select>
          </div>
        </div>

        <div className="discovery-tabs" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className="discovery-tab"
              aria-pressed={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </button>
          ))}
        </div>

        {filteredItems.length === 0 ? (
          <div className="discovery-empty">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              No celestial records match your current search or filter parameters.
            </p>
            <button type="button" className="btn-instrument" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="discovery-grid">
            {filteredItems.map((item) => {
              const isSaved = savedIds.includes(item.id);
              return (
                <article key={item.id} className="discovery-item tech-frame">
                  <div>
                    <div className="discovery-item-top">
                      <div>
                        <span className="discovery-item-cat">
                          {item.category} · {item.designation}
                        </span>
                        <h3 className="discovery-item-name">{item.name}</h3>
                      </div>

                      <button
                        type="button"
                        className="discovery-save-btn"
                        aria-pressed={isSaved}
                        aria-label={
                          isSaved ? `Remove ${item.name} from saved` : `Save ${item.name}`
                        }
                        onClick={() => onToggleSave(item.id)}
                      >
                        <Bookmark
                          size={15}
                          fill={isSaved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <p className="discovery-item-desc" style={{ marginTop: '0.75rem' }}>
                      {item.description}
                    </p>
                  </div>

                  <div className="discovery-item-foot">
                    <span>
                      {item.distanceLabel} · {item.massOrScale}
                    </span>
                    <button
                      type="button"
                      className="solar-ctrl-btn"
                      onClick={() => setActiveItem(item)}
                      style={{ minHeight: '32px' }}
                    >
                      <span>Inspect</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {activeItem && (
        <div
          className="discovery-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="disc-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveItem(null);
          }}
        >
          <div className="discovery-modal">
            <div className="planet-detail-topbar">
              <div className="planet-detail-nav">
                <button
                  type="button"
                  className="solar-ctrl-btn"
                  onClick={() => stepActiveItem(-1)}
                  aria-label="Previous celestial object"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="solar-ctrl-btn"
                  onClick={() => stepActiveItem(1)}
                  aria-label="Next celestial object"
                >
                  <span>Next</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                className="solar-ctrl-btn"
                onClick={() => setActiveItem(null)}
                aria-label="Close object detail"
              >
                <span>Close</span>
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="discovery-dossier-hero">
              <div className="discovery-dossier-visual">
                <CategoryVisual item={activeItem} />
              </div>
              <div>
                <span className="discovery-item-cat">
                  {activeItem.category} · {activeItem.designation}
                </span>
                <h3
                  id="disc-modal-title"
                  className="discovery-item-name"
                  style={{ fontSize: 'var(--text-2xl)' }}
                >
                  {activeItem.name}
                </h3>
                <p
                  style={{
                    margin: '0.4rem 0 0',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  SECTOR: {activeItem.sector} · {activeItem.distanceLabel} · {activeItem.massOrScale}
                </p>
              </div>
            </div>

            <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.7 }}>
              {activeItem.overview || activeItem.description}
            </p>

            <div className="planet-metrics-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              {activeItem.telemetry.map((t) => (
                <div key={t.label} className="planet-metric-cell">
                  <span className="planet-metric-label">{t.label}</span>
                  <span className="planet-metric-value">{t.value}</span>
                </div>
              ))}
            </div>

            {activeItem.composition && activeItem.composition.length > 0 && (
              <div className="planet-atmo-section">
                <span className="discovery-dossier-label">Composition &amp; Structure</span>
                <div className="planet-atmo-bar">
                  {activeItem.composition.map((slice) => (
                    <div
                      key={slice.label}
                      style={{ width: `${slice.percentage}%`, backgroundColor: slice.color }}
                      title={`${slice.label}: ${slice.percentage}%`}
                    />
                  ))}
                </div>
                <div className="planet-atmo-legend">
                  {activeItem.composition.map((slice) => (
                    <div key={slice.label} className="planet-atmo-item">
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          backgroundColor: slice.color,
                          display: 'inline-block',
                        }}
                        aria-hidden="true"
                      />
                      <span>
                        {slice.label} — {slice.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeItem.formationDynamics && (
              <div className="discovery-dossier-section">
                <span className="discovery-dossier-label">Formation &amp; Orbital Dynamics</span>
                <p className="discovery-dossier-text">{activeItem.formationDynamics}</p>
              </div>
            )}

            {activeItem.observationNotes && (
              <div className="discovery-dossier-section">
                <span className="discovery-dossier-label">Observational Telemetry Notes</span>
                <p className="discovery-dossier-text">{activeItem.observationNotes}</p>
              </div>
            )}

            <div className="planet-disclaimer">
              ILLUSTRATIVE UNIVERSE CATALOG — {activeItem.name} ({activeItem.designation}) is an
              illustrative astronomical profile engineered for the COSMOS interactive instrument.
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-instrument"
                onClick={() => onToggleSave(activeItem.id)}
              >
                <Bookmark
                  size={14}
                  fill={savedIds.includes(activeItem.id) ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>
                  {savedIds.includes(activeItem.id) ? 'Saved to Archive' : 'Save Discovery'}
                </span>
              </button>

              {activeItem.linkedPlanetId && (
                <button
                  type="button"
                  className="btn-instrument btn-instrument-primary"
                  onClick={() => {
                    const pid = activeItem.linkedPlanetId!;
                    setActiveItem(null);
                    onInspectPlanet(pid);
                  }}
                >
                  Open Planetary Telemetry
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
