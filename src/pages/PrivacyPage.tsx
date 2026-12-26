import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function PrivacyPage() {
  return (
    <main id="main-content" style={{ paddingTop: '120px', paddingBottom: '5rem' }}>
      <div className="cosmos-container" style={{ maxWidth: '780px' }}>
        <Link to="/" className="btn-instrument" style={{ marginBottom: '2rem' }}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Return to COSMOS</span>
        </Link>

        <span className="section-eyebrow">Legal Documentation</span>
        <h1 className="font-display" style={{ fontSize: 'var(--text-2xl)', margin: '0.75rem 0 1.5rem' }}>
          Privacy Policy
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <p>
            COSMOS is a client-side interactive digital experience. We respect visitor
            privacy and do not sell, rent, or trade personal information.
          </p>
          <h2 className="font-mono-tech" style={{ color: 'var(--text-primary)', marginTop: '1rem' }}>
            1. Local Browser Storage
          </h2>
          <p>
            COSMOS uses your browser’s <code>localStorage</code> solely to persist your saved
            celestial discoveries (<code>cosmos-saved-discoveries</code>) and your reduced-motion
            preference (<code>cosmos-reduced-motion</code>). This data never leaves your device.
          </p>
          <h2 className="font-mono-tech" style={{ color: 'var(--text-primary)', marginTop: '1rem' }}>
            2. Analytics &amp; Tracking
          </h2>
          <p>
            This application does not run third-party advertising trackers or behavioral
            fingerprinting scripts.
          </p>
          <h2 className="font-mono-tech" style={{ color: 'var(--text-primary)', marginTop: '1rem' }}>
            3. Fictional Data Notice
          </h2>
          <p>
            All planetary profiles, coordinates, and telemetry presented in COSMOS are
            illustrative fictional datasets created for interactive exploration.
          </p>
        </div>
      </div>
    </main>
  );
}
