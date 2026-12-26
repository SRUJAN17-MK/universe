import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { StarfieldCanvas } from '../Starfield/StarfieldCanvas';
import './DeepSpace.css';

gsap.registerPlugin(ScrollTrigger);

interface DeepSpaceProps {
  isReducedMotion: boolean;
}

export function DeepSpace({ isReducedMotion }: DeepSpaceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const stages = gsap.utils.toArray<HTMLElement>('.deepspace-stage');
      stages.forEach((stage) => {
        const visual = stage.querySelector('.deepspace-visual');
        const copy = stage.querySelector('.deepspace-copy');
        const parallaxTarget = stage.querySelector('[data-depth-layer]');

        if (visual && copy) {
          gsap.from([visual, copy], {
            y: 36,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            stagger: 0.14,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: stage,
              start: 'top 80%',
              once: true,
            },
          });
        }

        if (parallaxTarget) {
          gsap.to(parallaxTarget, {
            yPercent: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: stage,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      });

      gsap.to('.env-galaxy-core', {
        rotation: 18,
        transformOrigin: '50% 50%',
        ease: 'none',
        scrollTrigger: {
          trigger: '.deepspace-stage--galaxy',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="deep-space"
      className="deepspace-section"
      aria-labelledby="deepspace-heading"
    >
      <StarfieldCanvas
        isReducedMotion={isReducedMotion}
        density="ambient"
        parallaxIntensity={14}
      />

      <div className="cosmos-container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="deepspace-intro">
          <span className="section-eyebrow">02 / Deep Space Transit</span>
          <h2 id="deepspace-heading" className="deepspace-title">
            Beyond the Heliopause
          </h2>
        </div>

        <div className="deepspace-stages">
          {/* Environment 1: Stellar Clouds */}
          <article className="deepspace-stage">
            <div className="deepspace-visual tech-frame">
              <div className="env-nebula-glow" data-depth-layer aria-hidden="true" />
              <svg
                viewBox="0 0 600 375"
                fill="none"
                style={{ position: 'relative', width: '100%', height: '100%' }}
                aria-label="Illustration of ionized stellar clouds in the Halcyon Veil"
              >
                <path
                  d="M40 280 C 160 180, 260 250, 380 140 C 450 80, 520 110, 570 65"
                  stroke="rgba(112, 221, 242, 0.45)"
                  strokeWidth="1.2"
                  strokeDasharray="4 6"
                />
                <circle cx="230" cy="195" r="2.5" fill="#DCEBFA" />
                <circle cx="380" cy="140" r="4" fill="#70DDF2" />
                <circle cx="490" cy="100" r="2" fill="#E8C99B" />
                <text
                  x="24"
                  y="34"
                  fill="rgba(220,235,250,0.65)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                >
                  SECTOR // PERSEUS-IV · OIII EMISSION FRONT
                </text>
              </svg>
            </div>

            <div className="deepspace-copy">
              <span className="deepspace-stage-index">ENVIRONMENT 01 / STELLAR CLOUDS</span>
              <h3 className="deepspace-stage-heading">The Halcyon Veil</h3>
              <p className="deepspace-stage-desc">
                Vast ribbons of ionized hydrogen and doubly ionized oxygen drift across
                eighteen light-years of interstellar void. Young stellar winds sculpt
                filamentary ridges where new proto-planetary disks condense.
              </p>
              <div className="deepspace-specs">
                <div>
                  <span className="deepspace-spec-label">Spectral Signature</span>
                  <span className="deepspace-spec-val">OIII / H-Alpha</span>
                </div>
                <div>
                  <span className="deepspace-spec-label">Cloud Span</span>
                  <span className="deepspace-spec-val">18.4 Light-Years</span>
                </div>
              </div>
            </div>
          </article>

          {/* Environment 2: Asteroid Fields */}
          <article className="deepspace-stage deepspace-stage--reversed">
            <div className="deepspace-visual tech-frame">
              <svg
                className="env-asteroid-svg"
                viewBox="0 0 600 375"
                fill="none"
                data-depth-layer
                aria-label="Illustration of metallic planetesimals in the Kharon debris field"
              >
                <line
                  x1="0"
                  y1="188"
                  x2="600"
                  y2="188"
                  stroke="rgba(150,190,220,0.12)"
                  strokeDasharray="2 6"
                />
                <polygon
                  points="135,160 165,148 188,168 176,194 142,192"
                  fill="#1C2636"
                  stroke="rgba(217, 160, 91, 0.55)"
                  strokeWidth="1.2"
                />
                <polygon
                  points="290,118 328,108 352,135 334,162 296,154"
                  fill="#141D2B"
                  stroke="rgba(112, 221, 242, 0.5)"
                  strokeWidth="1.2"
                />
                <polygon
                  points="420,210 468,195 494,225 470,256 428,244"
                  fill="#1A2230"
                  stroke="rgba(220, 235, 250, 0.45)"
                  strokeWidth="1.2"
                />
                <circle cx="240" cy="240" r="3" fill="#8998AA" />
                <circle cx="385" cy="95" r="2.5" fill="#D9A05B" />
                <circle cx="510" cy="145" r="2" fill="#70DDF2" />
                <text
                  x="24"
                  y="34"
                  fill="rgba(220,235,250,0.65)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                >
                  BELT // KHARON RESONANCE CORRIDOR · 2.41 AU
                </text>
              </svg>
            </div>

            <div className="deepspace-copy">
              <span className="deepspace-stage-index">ENVIRONMENT 02 / ASTEROID FIELDS</span>
              <h3 className="deepspace-stage-heading">Kharon Debris Corridor</h3>
              <p className="deepspace-stage-desc">
                Between Cinderis and Thalassa Prime lies an uncoalesced belt of metallic
                planetesimals and carbonaceous binaries. Gravitational resonances shepherd
                these fragments along predictable orbital lanes.
              </p>
              <div className="deepspace-specs">
                <div>
                  <span className="deepspace-spec-label">Primary Composition</span>
                  <span className="deepspace-spec-val">Nickel-Iron / Silicate</span>
                </div>
                <div>
                  <span className="deepspace-spec-label">Mean Velocity</span>
                  <span className="deepspace-spec-val">18.6 km/s</span>
                </div>
              </div>
            </div>
          </article>

          {/* Environment 3: Distant Galaxies */}
          <article className="deepspace-stage deepspace-stage--galaxy">
            <div className="deepspace-visual tech-frame">
              <svg
                className="env-galaxy-svg"
                viewBox="0 0 400 260"
                fill="none"
                aria-label="Illustration of the Kestrel Spiral galaxy in deep field"
              >
                <g className="env-galaxy-core">
                  <ellipse
                    cx="200"
                    cy="130"
                    rx="148"
                    ry="54"
                    transform="rotate(-18 200 130)"
                    stroke="rgba(112, 221, 242, 0.28)"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="200"
                    cy="130"
                    rx="110"
                    ry="38"
                    transform="rotate(-18 200 130)"
                    stroke="rgba(220, 235, 250, 0.36)"
                    strokeWidth="1"
                    strokeDasharray="6 4"
                  />
                  <ellipse
                    cx="200"
                    cy="130"
                    rx="62"
                    ry="22"
                    transform="rotate(-18 200 130)"
                    fill="rgba(112, 221, 242, 0.14)"
                    stroke="rgba(112, 221, 242, 0.65)"
                    strokeWidth="1"
                  />
                  <circle cx="200" cy="130" r="8" fill="#F0F5FA" />
                </g>
                <text
                  x="16"
                  y="24"
                  fill="rgba(220,235,250,0.65)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                >
                  DEEP FIELD // UGC-9941 · 14.6 MLY
                </text>
              </svg>
            </div>

            <div className="deepspace-copy">
              <span className="deepspace-stage-index">ENVIRONMENT 03 / DISTANT GALAXIES</span>
              <h3 className="deepspace-stage-heading">Kestrel Spiral Horizon</h3>
              <p className="deepspace-stage-desc">
                Far beyond the Aurelia-9 sector, grand-design spiral systems trace the
                cosmic web. Faint redshift signatures reveal light that began its transit
                millions of cycles before instrument calibration.
              </p>
              <div className="deepspace-specs">
                <div>
                  <span className="deepspace-spec-label">Morphology</span>
                  <span className="deepspace-spec-val">Barred Spiral (SBbc)</span>
                </div>
                <div>
                  <span className="deepspace-spec-label">Measured Redshift</span>
                  <span className="deepspace-spec-val">z = 0.0034</span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
