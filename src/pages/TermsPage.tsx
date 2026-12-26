import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function TermsPage() {
  return (
    <main id="main-content" style={{ paddingTop: '120px', paddingBottom: '5rem' }}>
      <div className="cosmos-container" style={{ maxWidth: '780px' }}>
        <Link to="/" className="btn-instrument" style={{ marginBottom: '2rem' }}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Return to COSMOS</span>
        </Link>

        <span className="section-eyebrow">Legal Documentation</span>
        <h1 className="font-display" style={{ fontSize: 'var(--text-2xl)', margin: '0.75rem 0 1.5rem' }}>
          Terms and Conditions
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <p>
            By accessing and exploring COSMOS, you agree to the following terms governing
            this interactive web experience.
          </p>
          <h2 className="font-mono-tech" style={{ color: 'var(--text-primary)', marginTop: '1rem' }}>
            1. Illustrative &amp; Educational Nature
          </h2>
          <p>
            All celestial bodies, star systems, orbital periods, and atmospheric profiles
            displayed within COSMOS are fictional and illustrative. They are not intended
            for real-world astronomical navigation or scientific research.
          </p>
          <h2 className="font-mono-tech" style={{ color: 'var(--text-primary)', marginTop: '1rem' }}>
            2. Intellectual Property
          </h2>
          <p>
            All visual compositions, custom interactive orbital engines, and editorial
            copy within COSMOS are provided for personal, non-commercial exploration.
          </p>
          <h2 className="font-mono-tech" style={{ color: 'var(--text-primary)', marginTop: '1rem' }}>
            3. Availability
          </h2>
          <p>
            COSMOS is provided on an “as is” basis without warranties of any kind.
          </p>
        </div>
      </div>
    </main>
  );
}
