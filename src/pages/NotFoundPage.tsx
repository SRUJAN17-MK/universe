import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <main
      id="main-content"
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        paddingTop: '68px',
      }}
    >
      <div className="cosmos-container" style={{ maxWidth: '680px' }}>
        <span className="section-eyebrow">Signal Lost // 404</span>
        <h1 className="font-display" style={{ fontSize: 'var(--text-2xl)', margin: '0.75rem 0 1rem' }}>
          Coordinates Outside Mapped Sector.
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.65 }}>
          The requested trajectory does not correspond to any cataloged object in the
          Aurelia-9 instrument.
        </p>
        <Link to="/" className="btn-instrument btn-instrument-primary">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Return to Primary System</span>
        </Link>
      </div>
    </main>
  );
}
