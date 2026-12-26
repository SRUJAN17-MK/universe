import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, Menu, Pause, Play, X } from 'lucide-react';
import './Navigation.css';

interface NavigationProps {
  isReducedMotion: boolean;
  onToggleReducedMotion: () => void;
  savedCount: number;
}

const NAV_ITEMS = [
  { id: 'solar-system', label: 'Solar System', code: '01' },
  { id: 'deep-space', label: 'Deep Space', code: '02' },
  { id: 'discovery', label: 'Discovery', code: '03' },
  { id: 'telemetry', label: 'Telemetry', code: '04' },
];

export function Navigation({
  isReducedMotion,
  onToggleReducedMotion,
  savedCount,
}: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleSectionNav = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: isReducedMotion ? 'auto' : 'smooth',
        });
      }, 80);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <header className="cosmos-nav" role="banner">
        <div className="cosmos-container cosmos-nav-inner">
          <Link
            to="/"
            className="cosmos-brand"
            aria-label="COSMOS — Return to top"
            onClick={() => {
              setMobileOpen(false);
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: isReducedMotion ? 'auto' : 'smooth' });
              }
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" stroke="rgba(150,190,220,0.45)" strokeWidth="1" />
              <circle cx="12" cy="12" r="2.2" fill="#70DDF2" />
              <path d="M12 1V4M12 20V23M1 12H4M20 12H23" stroke="#70DDF2" strokeWidth="1" />
            </svg>
            <span className="cosmos-brand-title">COSMOS</span>
            <span className="cosmos-brand-tag">AUR-9</span>
          </Link>

          <nav aria-label="Primary sections">
            <ul className="cosmos-nav-links">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`/#${item.id}`}
                    className="cosmos-nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      handleSectionNav(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="cosmos-nav-actions">
            <button
              type="button"
              className="nav-control-btn"
              onClick={() => handleSectionNav('discovery')}
              aria-label={`Saved celestial discoveries: ${savedCount}`}
              title="View saved discoveries"
            >
              <Bookmark size={13} aria-hidden="true" />
              <span>{savedCount}</span>
            </button>

            <button
              type="button"
              className="nav-control-btn"
              onClick={onToggleReducedMotion}
              aria-pressed={isReducedMotion}
              aria-label={
                isReducedMotion
                  ? 'Reduced motion enabled. Click to enable full motion.'
                  : 'Full motion enabled. Click to enable reduced motion.'
              }
              title={isReducedMotion ? 'Motion: Reduced' : 'Motion: Active'}
            >
              {isReducedMotion ? (
                <Play size={13} aria-hidden="true" />
              ) : (
                <Pause size={13} aria-hidden="true" />
              )}
              <span className="nav-motion-label">
                {isReducedMotion ? 'Motion Off' : 'Motion On'}
              </span>
            </button>

            <button
              type="button"
              className="nav-mobile-toggle"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="nav-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <ul className="nav-mobile-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  className="nav-mobile-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionNav(item.id);
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ color: 'var(--accent-cyan)' }}>{item.code}</span>
                </a>
              </li>
            ))}
          </ul>

          <div
            style={{
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: '1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="font-mono-tech" style={{ color: 'var(--text-muted)' }}>
              INSTRUMENT V2.4
            </span>
            <Link
              to="/privacy"
              className="font-mono-tech"
              style={{ color: 'var(--text-secondary)' }}
              onClick={() => setMobileOpen(false)}
            >
              Privacy
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
