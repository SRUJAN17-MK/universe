import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import {
  type LocalGroupGalaxyData,
  type SolarPlanetData,
} from './data/infiniteUniverseData';
import { ambientAudio } from './engine/ambientAudio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { UniverseCanvas } from './components/InfiniteUniverse/UniverseCanvas';
import { UniverseHUD } from './components/UniverseHUD/UniverseHUD';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function InfiniteUniverseExperience({
  isReducedMotion,
  onToggleReducedMotion,
}: {
  isReducedMotion: boolean;
  onToggleReducedMotion: () => void;
}) {
  const [targetZoom, setTargetZoom] = useState(0);
  const [liveZoom, setLiveZoom] = useState(0);
  const [selectedPlanet, setSelectedPlanet] = useState<SolarPlanetData | null>(null);
  const [selectedGalaxy, setSelectedGalaxy] = useState<LocalGroupGalaxyData | null>(null);
  const [isSoundOn, setIsSoundOn] = useState(false);

  const handleToggleSound = useCallback(() => {
    const next = ambientAudio.toggle();
    setIsSoundOn(next);
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  // Keyboard shortcuts: + / - to zoom, 1-7 to jump to scale
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '=' || e.key === '+') {
        setTargetZoom((z) => Math.max(0, Number((z - 0.5).toFixed(2))));
      } else if (e.key === '-' || e.key === '_') {
        setTargetZoom((z) => Math.min(11, Number((z + 0.5).toFixed(2))));
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx !== 1) setSelectedPlanet(null);
        if (idx !== 7) setSelectedGalaxy(null);
        setTargetZoom(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main id="main-content" style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <UniverseCanvas
        targetZoom={targetZoom}
        onZoomChange={setTargetZoom}
        onLiveZoomUpdate={setLiveZoom}
        selectedPlanetId={selectedPlanet?.id ?? null}
        onSelectPlanet={setSelectedPlanet}
        selectedGalaxyId={selectedGalaxy?.id ?? null}
        onSelectGalaxy={setSelectedGalaxy}
        isReducedMotion={isReducedMotion}
      />
      <UniverseHUD
        targetZoom={targetZoom}
        liveZoom={liveZoom}
        onSetZoom={setTargetZoom}
        selectedPlanet={selectedPlanet}
        onSelectPlanet={setSelectedPlanet}
        selectedGalaxy={selectedGalaxy}
        onSelectGalaxy={setSelectedGalaxy}
        isReducedMotion={isReducedMotion}
        onToggleReducedMotion={onToggleReducedMotion}
        isSoundOn={isSoundOn}
        onToggleSound={handleToggleSound}
      />
    </main>
  );
}

export function App() {
  const { isReduced, toggleReducedMotion } = useReducedMotion();

  return (
    <BrowserRouter>
      <ScrollToTopOnRoute />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Routes>
        <Route
          path="/"
          element={
            <InfiniteUniverseExperience
              isReducedMotion={isReduced}
              onToggleReducedMotion={toggleReducedMotion}
            />
          }
        />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
