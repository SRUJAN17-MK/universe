import { FICTIONAL_PLANETS } from '../../data/cosmosData';
import './DataVisualization.css';

export function DataVisualization() {
  const maxDiameter = Math.max(...FICTIONAL_PLANETS.map((p) => p.diameterKm));
  const maxDistance = Math.max(...FICTIONAL_PLANETS.map((p) => p.distanceAU));

  return (
    <section
      id="telemetry"
      className="dataviz-section"
      aria-labelledby="dataviz-heading"
    >
      <div className="cosmos-container">
        <div className="dataviz-header">
          <div>
            <span className="section-eyebrow">04 / Comparative Telemetry</span>
            <h2 id="dataviz-heading" className="dataviz-title">
              Cosmic Data Visualization
            </h2>
          </div>
          <span className="font-mono-tech" style={{ color: 'var(--text-muted)' }}>
            SOURCE: AURELIA-9 FICTIONAL MODEL
          </span>
        </div>

        <div className="dataviz-grid">
          {/* Orbital Distance & Period Diagram */}
          <article className="dataviz-card dataviz-card--wide tech-frame">
            <div className="dataviz-card-head">
              <h3 className="dataviz-card-title">Orbital Distance &amp; Period Profile</h3>
              <span className="dataviz-card-unit">AU / EARTH DAYS</span>
            </div>

            <svg
              viewBox="0 0 640 220"
              role="img"
              aria-label="Orbital distance comparison chart for the seven Aurelia-9 planets"
              style={{ width: '100%', height: 'auto' }}
            >
              {/* Baseline axis */}
              <line
                x1="36"
                y1="115"
                x2="612"
                y2="115"
                stroke="rgba(150, 190, 220, 0.25)"
                strokeWidth="1"
              />
              {/* Central Star */}
              <circle cx="36" cy="115" r="10" fill="#DCEBFA" />
              <text
                x="36"
                y="144"
                textAnchor="middle"
                fill="#8998AA"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
              >
                AUR-9
              </text>

              {FICTIONAL_PLANETS.map((planet, idx) => {
                // Square-root scale so inner and outer worlds remain legible
                const norm = Math.sqrt(planet.distanceAU / maxDistance);
                const x = 68 + norm * 528;
                const labelY = idx % 2 === 0 ? 74 : 162;
                const lineEndY = idx % 2 === 0 ? 84 : 148;
                const r = Math.max(4, Math.min(13, planet.radiusPx * 0.52));

                return (
                  <g key={planet.id}>
                    <line
                      x1={x}
                      y1={115}
                      x2={x}
                      y2={lineEndY}
                      stroke="rgba(112, 221, 242, 0.3)"
                      strokeWidth="1"
                    />
                    <circle
                      cx={x}
                      cy={115}
                      r={r}
                      fill={planet.primaryColor}
                      stroke="rgba(240, 245, 250, 0.45)"
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y={labelY}
                      textAnchor="middle"
                      fill="#F0F5FA"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="9.5"
                    >
                      {planet.name}
                    </text>
                    <text
                      x={x}
                      y={idx % 2 === 0 ? labelY - 12 : labelY + 12}
                      textAnchor="middle"
                      fill="#70DDF2"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="8.5"
                    >
                      {planet.distanceAU} AU
                    </text>
                  </g>
                );
              })}
            </svg>
          </article>

          {/* Planetary Size Comparison */}
          <article className="dataviz-card dataviz-card--narrow tech-frame">
            <div className="dataviz-card-head">
              <h3 className="dataviz-card-title">Planetary Diameter Scale</h3>
              <span className="dataviz-card-unit">KILOMETERS (Ø)</span>
            </div>

            <div className="dataviz-bar-list">
              {FICTIONAL_PLANETS.map((planet) => {
                const pct = Math.max(4, (planet.diameterKm / maxDiameter) * 100);
                return (
                  <div key={planet.id} className="dataviz-bar-row">
                    <span className="dataviz-bar-label">{planet.name}</span>
                    <div className="dataviz-bar-track" aria-hidden="true">
                      <div
                        className="dataviz-bar-fill"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: planet.primaryColor,
                        }}
                      />
                    </div>
                    <span className="dataviz-bar-val">
                      {planet.diameterKm.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Atmospheric Composition Matrix */}
          <article className="dataviz-card dataviz-card--full tech-frame">
            <div className="dataviz-card-head">
              <h3 className="dataviz-card-title">
                Atmospheric Composition &amp; Thermal Matrix
              </h3>
              <span className="dataviz-card-unit">GAS RATIO / KELVIN</span>
            </div>

            <div className="dataviz-atmo-table">
              {FICTIONAL_PLANETS.map((planet) => (
                <div key={planet.id} className="dataviz-atmo-cell">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8125rem',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {planet.name}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        color: 'var(--accent-cyan)',
                      }}
                    >
                      {planet.surfaceTempK} K
                    </span>
                  </div>

                  <div className="planet-atmo-bar">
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

                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.6875rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {planet.atmosphere
                      .map((g) => `${g.formula} ${g.percentage}%`)
                      .join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
