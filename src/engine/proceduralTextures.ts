import * as THREE from 'three';

function hash2(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2D(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);

  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbm(x: number, y: number, seed: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2D(x * freq, y * freq, seed + i * 19.3);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

export interface EarthTextures {
  dayMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  specularMap: THREE.CanvasTexture;
  cloudsMap: THREE.CanvasTexture;
}

export function createEarthTextures(): EarthTextures {
  const w = 1024;
  const h = 512;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = w;
  dayCanvas.height = h;
  const dayCtx = dayCanvas.getContext('2d')!;
  const dayImg = dayCtx.createImageData(w, h);

  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = w;
  nightCanvas.height = h;
  const nightCtx = nightCanvas.getContext('2d')!;
  const nightImg = nightCtx.createImageData(w, h);

  const specCanvas = document.createElement('canvas');
  specCanvas.width = w;
  specCanvas.height = h;
  const specCtx = specCanvas.getContext('2d')!;
  const specImg = specCtx.createImageData(w, h);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = w;
  cloudCanvas.height = h;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = (v - 0.5) * Math.PI; // -pi/2 to pi/2
    const absLat = Math.abs(lat) / (Math.PI / 2);

    for (let x = 0; x < w; x++) {
      const u = x / w;
      const lon = u * Math.PI * 2;
      // Seamless spherical-like sampling using 2D projection tricks
      const nx = Math.cos(lon) * Math.cos(lat) * 2.2 + 3.1;
      const ny = Math.sin(lon) * Math.cos(lat) * 2.2 + 4.7;
      const nz = Math.sin(lat) * 2.2 + 1.9;

      const cont = fbm(nx + nz * 0.45, ny - nz * 0.35, 11.4, 5);
      const detail = fbm(nx * 3.1, ny * 3.1 + nz * 1.4, 42.1, 4);
      const elevation = cont * 0.78 + detail * 0.22;

      const idx = (y * w + x) * 4;

      // Smooth polar ice transition blended with terrain noise
      const iceStart = 0.80 - detail * 0.1;
      const iceBlend = Math.min(1, Math.max(0, (absLat - iceStart) / 0.12));

      if (elevation < 0.515) {
        // Oceans with coastal shelf gradient
        const depth = Math.max(0, (0.515 - elevation) / 0.515);
        const shelf = Math.pow(1 - depth, 3.4);
        const oceanR = 8 + shelf * 24;
        const oceanG = 26 + shelf * 66;
        const oceanB = 58 + shelf * 82;

        dayImg.data[idx] = Math.round(oceanR * (1 - iceBlend) + 225 * iceBlend);
        dayImg.data[idx + 1] = Math.round(oceanG * (1 - iceBlend) + 234 * iceBlend);
        dayImg.data[idx + 2] = Math.round(oceanB * (1 - iceBlend) + 242 * iceBlend);
        dayImg.data[idx + 3] = 255;

        const specVal = Math.round(215 * (1 - iceBlend) + 30 * iceBlend);
        specImg.data[idx] = specVal;
        specImg.data[idx + 1] = specVal;
        specImg.data[idx + 2] = specVal;
        specImg.data[idx + 3] = 255;
      } else {
        // Continents: vegetation, arid belts near 25deg, alpine peaks
        const landAlt = Math.min(1, (elevation - 0.515) / 0.35);
        const aridFactor = Math.max(0, 1 - Math.abs(absLat - 0.28) * 4.2) * detail;

        let r = 32 + aridFactor * 120 + landAlt * 65;
        let g = 74 + aridFactor * 64 + landAlt * 46;
        let b = 42 + aridFactor * 36 + landAlt * 36;

        if (landAlt > 0.72) {
          r = 165 + landAlt * 55;
          g = 172 + landAlt * 52;
          b = 180 + landAlt * 50;
        }

        dayImg.data[idx] = Math.min(255, Math.round(r * (1 - iceBlend) + 226 * iceBlend));
        dayImg.data[idx + 1] = Math.min(255, Math.round(g * (1 - iceBlend) + 234 * iceBlend));
        dayImg.data[idx + 2] = Math.min(255, Math.round(b * (1 - iceBlend) + 242 * iceBlend));
        dayImg.data[idx + 3] = 255;

        specImg.data[idx] = 18;
        specImg.data[idx + 1] = 18;
        specImg.data[idx + 2] = 18;
        specImg.data[idx + 3] = 255;

        // City lights near coasts & temperate latitudes
        if (absLat < 0.68 && landAlt < 0.35 && iceBlend < 0.2) {
          const urban = fbm(nx * 14, ny * 14 + nz * 6, 91.7, 3);
          if (urban > 0.68) {
            const intensity = Math.min(1, (urban - 0.68) * 5.2);
            nightImg.data[idx] = Math.round(255 * intensity);
            nightImg.data[idx + 1] = Math.round(205 * intensity);
            nightImg.data[idx + 2] = Math.round(135 * intensity);
            nightImg.data[idx + 3] = 255;
          }
        }
      }

      if (nightImg.data[idx + 3] === 0) {
        nightImg.data[idx + 3] = 255;
      }

      // Clouds
      const swirl = fbm(nx * 2.5 + ny * 0.6, ny * 2.5 - nz * 0.7, 73.2, 5);
      const wisp = fbm(nx * 6.5, ny * 6.5 + nz * 2.1, 108.4, 4);
      const cloudVal = swirl * 0.7 + wisp * 0.3;
      const cloudAlpha = cloudVal > 0.52 ? Math.min(235, Math.round((cloudVal - 0.52) * 620)) : 0;
      cloudImg.data[idx] = 242;
      cloudImg.data[idx + 1] = 246;
      cloudImg.data[idx + 2] = 252;
      cloudImg.data[idx + 3] = cloudAlpha;
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  const dayMap = new THREE.CanvasTexture(dayCanvas);
  const nightMap = new THREE.CanvasTexture(nightCanvas);
  const specularMap = new THREE.CanvasTexture(specCanvas);
  const cloudsMap = new THREE.CanvasTexture(cloudCanvas);

  [dayMap, nightMap, specularMap, cloudsMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
  });

  return { dayMap, nightMap, specularMap, cloudsMap };
}

export function createPlanetTexture(
  primaryHex: string,
  secondaryHex: string,
  mode: 'rocky' | 'banded' | 'cratered'
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const seed = Math.round(c1.r * 100 + c2.g * 50);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const lon = u * Math.PI * 2;
      const lat = (v - 0.5) * Math.PI;
      const nx = Math.cos(lon) * Math.cos(lat) * 2.5 + 2.0;
      const ny = Math.sin(lon) * Math.cos(lat) * 2.5 + 3.0;
      const nz = Math.sin(lat) * 2.5;

      let factor = 0.5;
      if (mode === 'banded') {
        const band = Math.sin(v * Math.PI * 12 + fbm(nx * 2, ny * 2, seed, 3) * 2.2) * 0.5 + 0.5;
        const turb = fbm(nx * 3.5, ny * 3.5 + nz, seed + 7, 4);
        factor = band * 0.65 + turb * 0.35;
      } else if (mode === 'cratered') {
        const base = fbm(nx * 3, ny * 3 + nz * 1.5, seed, 4);
        const micro = fbm(nx * 10, ny * 10 + nz * 4, seed + 21, 3);
        factor = base * 0.72 + micro * 0.28;
      } else {
        factor = fbm(nx * 2.8, ny * 2.8 + nz * 1.6, seed, 5);
      }

      const mixed = c2.clone().lerp(c1, Math.min(1, Math.max(0, factor)));
      const idx = (y * w + x) * 4;
      img.data[idx] = Math.round(mixed.r * 255);
      img.data[idx + 1] = Math.round(mixed.g * 255);
      img.data[idx + 2] = Math.round(mixed.b * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createSaturnRingTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let x = 0; x < w; x++) {
    const t = x / w; // 0 inner, 1 outer
    const cassiniGap = t > 0.58 && t < 0.64 ? 0.12 : 1.0;
    const fineBand = 0.65 + 0.35 * Math.sin(t * 95) * Math.cos(t * 31);
    const fade = Math.sin(t * Math.PI);
    const alpha = Math.round(Math.min(1, fade * fineBand * cassiniGap * 0.92) * 235);

    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4;
      img.data[idx] = 216;
      img.data[idx + 1] = 200;
      img.data[idx + 2] = 170;
      img.data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
