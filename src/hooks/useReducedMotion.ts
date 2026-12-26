import { useEffect, useState } from 'react';

const STORAGE_KEY = 'cosmos-reduced-motion';

export function useReducedMotion() {
  const [systemPrefersReduced, setSystemPrefersReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [userOverride, setUserOverride] = useState<boolean | null>(() => {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
    return null;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersReduced(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const isReduced = userOverride !== null ? userOverride : systemPrefersReduced;

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', isReduced);
  }, [isReduced]);

  const toggleReducedMotion = () => {
    const next = !isReduced;
    setUserOverride(next);
    window.localStorage.setItem(STORAGE_KEY, String(next));
  };

  return { isReduced, toggleReducedMotion };
}
