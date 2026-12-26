import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Footer.css';

interface FooterProps {
  isReducedMotion: boolean;
}

export function Footer({ isReducedMotion }: FooterProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const goSection = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({
          behavior: isReducedMotion ? 'auto' : 'smooth',
        });
      }, 80);
      return;
    }
    document.getElementById(id)?.scrollIntoView({
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="cosmos-footer" role="contentinfo">
      <div className="cosmos-container">
        <div className="footer-grid">
          <div>
            <span className="font-mono-tech" style={{ color: 'var(--accent-cyan)' }}>
              COSMOS // INSTRUMENT
            </span>
            <p
              style={{
                margin: '0.85rem 0 0',
                maxWidth: '38ch',
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
              }}
            >
              An interactive digital universe exploring the fictional Aurelia-9 system
              through real-time Canvas orbital mechanics, SVG telemetry, and choreographed
              deep-space transit.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Navigation</h3>
            <ul className="footer-list">
              <li>
                <a
                  href="/#solar-system"
                  className="footer-link"
                  onClick={(e) => {
                    e.preventDefault();
                    goSection('solar-system');
                  }}
                >
                  Solar System
                </a>
              </li>
              <li>
                <a
                  href="/#deep-space"
                  className="footer-link"
                  onClick={(e) => {
                    e.preventDefault();
                    goSection('deep-space');
                  }}
                >
                  Deep Space
                </a>
              </li>
              <li>
                <a
                  href="/#discovery"
                  className="footer-link"
                  onClick={(e) => {
                    e.preventDefault();
                    goSection('discovery');
                  }}
                >
                  Celestial Discovery
                </a>
              </li>
              <li>
                <a
                  href="/#telemetry"
                  className="footer-link"
                  onClick={(e) => {
                    e.preventDefault();
                    goSection('telemetry');
                  }}
                >
                  Cosmic Data
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Credits</h3>
            <ul className="footer-list">
              <li className="footer-link">Creative Direction: COSMOS Studio</li>
              <li className="footer-link">Orbital Engine: Canvas 2D + rAF</li>
              <li className="footer-link">Choreography: GSAP ScrollTrigger</li>
              <li className="footer-link">Dataset: Fictional Aurelia-9</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Legal</h3>
            <ul className="footer-list">
              <li>
                <Link to="/privacy" className="footer-link">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="footer-link">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 COSMOS INTERACTIVE UNIVERSE. ALL DATA ILLUSTRATIVE.</span>
          <span>AURELIA-9 // SECTOR 04</span>
        </div>
      </div>
    </footer>
  );
}
