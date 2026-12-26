import { useEffect, useRef } from 'react';
import { MOTION_CONFIG } from '../animations/motionConfig';

export interface ParallaxState {
  x: number; // -1 to 1
  y: number; // -1 to 1
}

export function useParallax(disabled = false) {
  const targetRef = useRef<ParallaxState>({ x: 0, y: 0 });
  const currentRef = useRef<ParallaxState>({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled) {
      targetRef.current = { x: 0, y: 0 };
      currentRef.current = { x: 0, y: 0 };
      return;
    }

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRef.current.x = nx;
      targetRef.current.y = ny;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [disabled]);

  const stepParallax = () => {
    const k = MOTION_CONFIG.parallax.smoothing;
    currentRef.current.x += (targetRef.current.x - currentRef.current.x) * k;
    currentRef.current.y += (targetRef.current.y - currentRef.current.y) * k;
    return currentRef.current;
  };

  return { currentRef, stepParallax };
}
