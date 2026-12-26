export const MOTION_CONFIG = {
  durations: {
    fast: 0.25,
    base: 0.55,
    slow: 0.95,
    cinematic: 1.4,
  },
  easings: {
    outExpo: 'power3.out',
    inOutSine: 'sine.inOut',
    outQuart: 'power4.out',
  },
  stagger: {
    tight: 0.06,
    base: 0.11,
  },
  parallax: {
    heroIntensity: 24,
    smoothing: 0.075,
  },
} as const;
