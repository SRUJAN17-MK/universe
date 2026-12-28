import * as THREE from 'three';

/**
 * Generates a procedural cosmic HDR-like environment map using PMREMGenerator
 * so PBR materials receive realistic directional starlight & rim reflections.
 */
export function createCosmicHDRIEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x030408);

  // Subtle upper hemisphere galactic bounce
  const topDome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x101c2e,
      side: THREE.BackSide,
    })
  );
  envScene.add(topDome);

  // Warm primary stellar key lobe (matches sunDirection)
  const keyLobe = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 3.9, 3.1) })
  );
  keyLobe.position.set(14, 4.5, 10);
  envScene.add(keyLobe);

  // Cool secondary cosmic rim lobe
  const rimLobe = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.85, 1.35) })
  );
  rimLobe.position.set(-15, -3, -12);
  envScene.add(rimLobe);

  // Subtle warm-amber galactic plane band
  const bandGeo = new THREE.TorusGeometry(16, 1.8, 8, 48);
  const bandMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.32, 0.28, 0.24),
  });
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.rotation.x = Math.PI / 2.2;
  envScene.add(band);

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return renderTarget.texture;
}

/**
 * Generates a subtle procedural bump/roughness map for rocky and gaseous PBR bodies.
 */
export function createPBRSurfaceMap(seed = 1): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n =
        Math.sin(x * 0.14 + seed * 3.1) * Math.cos(y * 0.18 + seed * 1.7) * 0.5 +
        Math.sin(x * 0.41 - y * 0.33 + seed * 7.3) * 0.3 +
        Math.cos(x * 0.85 + y * 0.72) * 0.2;
      const val = Math.max(0, Math.min(255, Math.round((n * 0.5 + 0.5) * 255)));
      const idx = (y * w + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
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
