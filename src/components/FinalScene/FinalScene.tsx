import { ArrowUp } from 'lucide-react';
import { StarfieldCanvas } from '../Starfield/StarfieldCanvas';
import './FinalScene.css';

interface FinalSceneProps {
  isReducedMotion: boolean;
}

export function FinalScene({ isReducedMotion }: FinalSceneProps) {
  const returnToUniverse = () => {
    document.getElementById('solar-system')?.scrollIntoView({
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="final-scene" aria-labelledby="final-heading">
      <StarfieldCanvas
        isReducedMotion={isReducedMotion}
        density="ambient"
        parallaxIntensity={18}
      />

      <div className="cosmos-container final-scene-inner">
        <span className="section-eyebrow">05 / Horizon</span>
        <h2 id="final-heading" className="final-scene-headline">
          THERE IS ALWAYS
          <br />
          MORE BEYOND.
        </h2>
        <p className="final-scene-sub">
          Your journey through COSMOS does not end here.
        </p>
        <button
          type="button"
          className="btn-instrument btn-instrument-primary"
          onClick={returnToUniverse}
        >
          <ArrowUp size={15} aria-hidden="true" />
          <span>RETURN TO THE UNIVERSE</span>
        </button>
      </div>
    </section>
  );
}
