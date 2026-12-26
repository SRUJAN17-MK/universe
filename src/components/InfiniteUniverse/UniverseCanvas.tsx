import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  SOLAR_PLANETS,
  type SolarPlanetData,
} from '../../data/infiniteUniverseData';
import {
  createEarthTextures,
  createPlanetTexture,
  createSaturnRingTexture,
} from '../../engine/proceduralTextures';
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
  CLOUD_FRAGMENT_SHADER,
  CLOUD_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
  SUN_FRAGMENT_SHADER,
  SUN_VERTEX_SHADER,
} from '../../engine/shaders';

interface UniverseCanvasProps {
  targetZoom: number;
  onZoomChange: (nextZoom: number) => void;
  onLiveZoomUpdate: (liveZoom: number) => void;
  selectedPlanetId: string | null;
  onSelectPlanet: (planet: SolarPlanetData | null) => void;
  isReducedMotion: boolean;
}

function envelope(val: number, fadeInStart: number, fullStart: number, fullEnd: number, fadeOutEnd: number): number {
  if (val <= fadeInStart || val >= fadeOutEnd) return 0;
  if (val >= fullStart && val <= fullEnd) return 1;
  if (val < fullStart) return (val - fadeInStart) / (fullStart - fadeInStart);
  return (fadeOutEnd - val) / (fadeOutEnd - fullEnd);
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.3, 'rgba(235,245,255,0.65)');
  grad.addColorStop(0.7, 'rgba(180,210,245,0.14)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function UniverseCanvas({
  targetZoom,
  onZoomChange,
  onLiveZoomUpdate,
  selectedPlanetId,
  onSelectPlanet,
  isReducedMotion,
}: UniverseCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    targetZoom,
    liveZoom: targetZoom,
    yaw: 0.45,
    pitch: 0.22,
    targetYaw: 0.45,
    targetPitch: 0.22,
    isReducedMotion,
    selectedPlanetId,
  });

  useEffect(() => {
    stateRef.current.targetZoom = targetZoom;
  }, [targetZoom]);

  useEffect(() => {
    stateRef.current.isReducedMotion = isReducedMotion;
  }, [isReducedMotion]);

  useEffect(() => {
    stateRef.current.selectedPlanetId = selectedPlanetId;
  }, [selectedPlanetId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser. Displaying scientific telemetry mode.');
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x030508, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      2000
    );

    const sunDirection = new THREE.Vector3(1.0, 0.32, 0.72).normalize();
    const softTex = createSoftParticleTexture();

    // Lighting for standard meshes (Solar planets & Moon)
    const sunPointLight = new THREE.PointLight(0xfff4e0, 2.4, 300, 0.4);
    sunPointLight.position.set(0, 0, 0);
    scene.add(sunPointLight);

    const earthMoonDirLight = new THREE.DirectionalLight(0xfff6ea, 1.35);
    earthMoonDirLight.position.copy(sunDirection).multiplyScalar(50);
    scene.add(earthMoonDirLight);

    const ambientLight = new THREE.AmbientLight(0x28384e, 0.45);
    scene.add(ambientLight);

    // ------------------------------------------------------------
    // BACKGROUND DEEP STARFIELD
    // ------------------------------------------------------------
    const bgStarCount = isMobile ? 1400 : 3400;
    const bgGeo = new THREE.BufferGeometry();
    const bgPos = new Float32Array(bgStarCount * 3);
    const bgCol = new Float32Array(bgStarCount * 3);
    const starPalette = [
      new THREE.Color('#F0F5FA'),
      new THREE.Color('#DCEBFA'),
      new THREE.Color('#E8C99B'),
      new THREE.Color('#A8C8F0'),
    ];
    for (let i = 0; i < bgStarCount; i++) {
      const r = 420 + Math.random() * 480;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bgPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      bgPos[i * 3 + 2] = r * Math.cos(phi);
      const col = starPalette[i % starPalette.length];
      bgCol[i * 3] = col.r;
      bgCol[i * 3 + 1] = col.g;
      bgCol[i * 3 + 2] = col.b;
    }
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    bgGeo.setAttribute('color', new THREE.BufferAttribute(bgCol, 3));
    const bgMat = new THREE.PointsMaterial({
      size: 1.5,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bgStars = new THREE.Points(bgGeo, bgMat);
    scene.add(bgStars);

    // ------------------------------------------------------------
    // SCENE 1 & 2: EARTH + ATMOSPHERE + CLOUDS + MOON
    // ------------------------------------------------------------
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const earthTextures = createEarthTextures();
    const earthGeo = new THREE.SphereGeometry(3.2, isMobile ? 48 : 72, isMobile ? 48 : 72);
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
      uniforms: {
        uDayMap: { value: earthTextures.dayMap },
        uNightMap: { value: earthTextures.nightMap },
        uSpecularMap: { value: earthTextures.specularMap },
        uSunDir: { value: sunDirection },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.rotation.z = THREE.MathUtils.degToRad(23.44);
    earthGroup.add(earthMesh);

    const cloudGeo = new THREE.SphereGeometry(3.245, isMobile ? 40 : 64, isMobile ? 40 : 64);
    const cloudMat = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      uniforms: {
        uCloudMap: { value: earthTextures.cloudsMap },
        uSunDir: { value: sunDirection },
        uOpacity: { value: 0.85 },
      },
      transparent: true,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthGroup.add(cloudMesh);

    const atmoGeo = new THREE.SphereGeometry(3.52, 48, 48);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: sunDirection },
        uGlowColor: { value: new THREE.Color('#6EB8FF') },
        uOpacity: { value: 0.75 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    earthGroup.add(atmoMesh);

    // Moon
    const moonTex = createPlanetTexture('#B8B8B2', '#646460', 'cratered');
    const moonGeo = new THREE.SphereGeometry(0.82, 48, 48);
    const moonMat = new THREE.MeshStandardMaterial({
      map: moonTex,
      roughness: 0.92,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    earthGroup.add(moonMesh);

    // Progressively load natural NASA-sourced Earth & Moon textures
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');
    const NASA_BASE =
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets';

    texLoader.load(`${NASA_BASE}/earth_atmos_2048.jpg`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      earthMat.uniforms.uDayMap.value = tex;
    });
    texLoader.load(`${NASA_BASE}/earth_specular_2048.jpg`, (tex) => {
      earthMat.uniforms.uSpecularMap.value = tex;
    });
    texLoader.load(`${NASA_BASE}/earth_lights_2048.png`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      earthMat.uniforms.uNightMap.value = tex;
    });
    texLoader.load(`${NASA_BASE}/earth_clouds_1024.png`, (tex) => {
      cloudMat.uniforms.uCloudMap.value = tex;
    });
    texLoader.load(`${NASA_BASE}/moon_1024.jpg`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      moonMat.map = tex;
      moonMat.needsUpdate = true;
    });

    // Moon orbit ring
    const moonOrbitPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      moonOrbitPts.push(new THREE.Vector3(Math.cos(a) * 10.5, 0, Math.sin(a) * 10.5));
    }
    const moonOrbitGeo = new THREE.BufferGeometry().setFromPoints(moonOrbitPts);
    const moonOrbitMat = new THREE.LineBasicMaterial({
      color: 0x9ca3af,
      transparent: true,
      opacity: 0.2,
    });
    const moonOrbitLine = new THREE.LineLoop(moonOrbitGeo, moonOrbitMat);
    earthGroup.add(moonOrbitLine);

    // ------------------------------------------------------------
    // SCENE 3: SOLAR SYSTEM
    // ------------------------------------------------------------
    const solarGroup = new THREE.Group();
    scene.add(solarGroup);

    const sunGeo = new THREE.SphereGeometry(2.8, 48, 48);
    const sunMat = new THREE.ShaderMaterial({
      vertexShader: SUN_VERTEX_SHADER,
      fragmentShader: SUN_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
      },
      transparent: true,
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    solarGroup.add(sunMesh);

    const sunHaloMat = new THREE.SpriteMaterial({
      map: softTex,
      color: 0xf7d794,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sunHalo = new THREE.Sprite(sunHaloMat);
    sunHalo.scale.set(16, 16, 1);
    solarGroup.add(sunHalo);

    const planetEntries: Array<{
      data: SolarPlanetData;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      orbitLine: THREE.LineLoop;
      orbitMat: THREE.LineBasicMaterial;
      ringMat?: THREE.MeshBasicMaterial;
    }> = [];

    const saturnRingTex = createSaturnRingTexture();

    SOLAR_PLANETS.forEach((p) => {
      const mode = p.id === 'jupiter' || p.id === 'saturn' ? 'banded' : 'rocky';
      const tex = createPlanetTexture(p.colorHex, p.secondaryHex, mode);
      const geo = new THREE.SphereGeometry(p.radiusScene, 32, 32);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.78,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { planetId: p.id };
      solarGroup.add(mesh);

      let ringMat: THREE.MeshBasicMaterial | undefined;
      if (p.hasRings) {
        const ringGeo = new THREE.RingGeometry(p.radiusScene * 1.35, p.radiusScene * 2.45, 64);
        // Remap UVs radially
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const dist = Math.sqrt(vx * vx + vy * vy);
          const t = (dist - p.radiusScene * 1.35) / (p.radiusScene * 1.1);
          uv.setXY(i, t, 0.5);
        }
        ringMat = new THREE.MeshBasicMaterial({
          map: saturnRingTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2 - THREE.MathUtils.degToRad(p.tiltDeg);
        mesh.add(ringMesh);
      }

      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * p.orbitalRadiusScene,
            0,
            Math.sin(a) * p.orbitalRadiusScene
          )
        );
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x96bedc,
        transparent: true,
        opacity: 0.22,
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      solarGroup.add(orbitLine);

      planetEntries.push({ data: p, mesh, mat, orbitLine, orbitMat, ringMat });
    });

    // ------------------------------------------------------------
    // SCENE 4: MILKY WAY SPIRAL GALAXY
    // ------------------------------------------------------------
    const milkyGroup = new THREE.Group();
    scene.add(milkyGroup);

    const galaxyCount = isMobile ? 6500 : 16000;
    const galGeo = new THREE.BufferGeometry();
    const galPos = new Float32Array(galaxyCount * 3);
    const galCol = new Float32Array(galaxyCount * 3);
    const coreC = new THREE.Color('#F4DFBE');
    const armC = new THREE.Color('#9EC5F0');
    const outerC = new THREE.Color('#5A84B8');

    for (let i = 0; i < galaxyCount; i++) {
      const r = Math.pow(Math.random(), 1.35) * 48;
      const arm = i % 4;
      const armAngle = (arm / 4) * Math.PI * 2;
      const spinAngle = r * 0.24;
      const scatter = (Math.random() - 0.5) * (1.2 + r * 0.12);
      const yScatter = (Math.random() - 0.5) * (2.6 * Math.exp(-r * 0.08) + 0.5);

      const angle = armAngle + spinAngle + (Math.random() - 0.5) * 0.48;
      galPos[i * 3] = Math.cos(angle) * r + scatter;
      galPos[i * 3 + 1] = yScatter;
      galPos[i * 3 + 2] = Math.sin(angle) * r + scatter;

      const t = Math.min(1, r / 42);
      const col = coreC.clone().lerp(t < 0.6 ? armC : outerC, t);
      galCol[i * 3] = col.r;
      galCol[i * 3 + 1] = col.g;
      galCol[i * 3 + 2] = col.b;
    }
    galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
    galGeo.setAttribute('color', new THREE.BufferAttribute(galCol, 3));
    const galMat = new THREE.PointsMaterial({
      size: 0.9,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const milkyPoints = new THREE.Points(galGeo, galMat);
    milkyGroup.add(milkyPoints);

    // ------------------------------------------------------------
    // SCENE 5: LOCAL GROUP (GALAXY GROUPS)
    // ------------------------------------------------------------
    const localGroup = new THREE.Group();
    scene.add(localGroup);

    const createMiniGalaxy = (radius: number, count: number, colorHex: string) => {
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const coreColor = new THREE.Color('#FFF3DC');
      const armColor = new THREE.Color(colorHex);

      for (let i = 0; i < count; i++) {
        const isBulge = i < count * 0.34;
        if (isBulge) {
          const r = Math.pow(Math.random(), 1.9) * radius * 0.32;
          const th = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
          pos[i * 3 + 1] = r * Math.cos(ph) * 0.45;
          pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
          col[i * 3] = coreColor.r;
          col[i * 3 + 1] = coreColor.g;
          col[i * 3 + 2] = coreColor.b;
        } else {
          const t = Math.pow(Math.random(), 1.15);
          const r = radius * 0.14 + t * radius * 0.86;
          const arm = i % 4;
          const armAngle = (arm / 4) * Math.PI * 2;
          const swirl = r * 0.32;
          const spread = (Math.random() - 0.5) * (0.45 + t * 0.95);
          const a = armAngle + swirl + spread;
          pos[i * 3] = Math.cos(a) * r + (Math.random() - 0.5) * (radius * 0.12);
          pos[i * 3 + 1] = (Math.random() - 0.5) * (radius * 0.055 * (1 - t * 0.5));
          pos[i * 3 + 2] = Math.sin(a) * r + (Math.random() - 0.5) * (radius * 0.12);

          const mixed = coreColor.clone().lerp(armColor, Math.min(1, t * 1.1));
          col[i * 3] = mixed.r;
          col[i * 3 + 1] = mixed.g;
          col[i * 3 + 2] = mixed.b;
        }
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.PointsMaterial({
        size: 0.72,
        map: softTex,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(g, m);

      const glowMat = new THREE.SpriteMaterial({
        map: softTex,
        color: 0xfff0d4,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glow = new THREE.Sprite(glowMat);
      glow.scale.set(radius * 0.75, radius * 0.75, 1);
      pts.add(glow);

      return { pts, glowMat };
    };

    const lgGalaxies: Array<{ pts: THREE.Points; glowMat: THREE.SpriteMaterial }> = [];
    const lgConfigs = [
      { pos: [0, 0, 0], r: 10.5, n: 2200, c: '#9EC5F0', rot: [0.28, 0, 0.15] }, // Milky Way
      { pos: [26, 10, -18], r: 13.5, n: 2600, c: '#B8D0EC', rot: [0.75, 0.4, -0.3] }, // Andromeda M31
      { pos: [20, -11, -24], r: 6.5, n: 1000, c: '#8AB8E8', rot: [-0.45, 0.2, 0.5] }, // Triangulum M33
      { pos: [-8, -5, 6], r: 3.4, n: 450, c: '#A8C8F0', rot: [0.3, 0.8, 0] }, // LMC
      { pos: [-18, 15, 14], r: 4.2, n: 450, c: '#B8D0EC', rot: [0.5, -0.2, 0.2] },
      { pos: [11, -17, 20], r: 3.6, n: 400, c: '#DCEBFA', rot: [-0.2, 0.6, 0.4] },
    ];
    lgConfigs.forEach((cfg) => {
      const gal = createMiniGalaxy(cfg.r, isMobile ? Math.floor(cfg.n * 0.5) : cfg.n, cfg.c);
      gal.pts.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      gal.pts.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      localGroup.add(gal.pts);
      lgGalaxies.push(gal);
    });

    // ------------------------------------------------------------
    // SCENE 6: GALAXY CLUSTERS (VIRGO & LANIAKEA BASIN)
    // ------------------------------------------------------------
    const clusterGroup = new THREE.Group();
    scene.add(clusterGroup);

    const clusCenters = [
      { pos: new THREE.Vector3(0, 0, 0), scale: 18, color: 0xfff0d4 }, // Great Attractor Basin
      { pos: new THREE.Vector3(22, 6, -12), scale: 13, color: 0xf4e4c8 }, // Virgo Cluster
      { pos: new THREE.Vector3(-24, -8, 15), scale: 12, color: 0xdcebfa }, // Hydra-Centaurus
      { pos: new THREE.Vector3(15, -18, 19), scale: 10, color: 0x9ec5f0 }, // Fornax
      { pos: new THREE.Vector3(-14, 19, -18), scale: 11, color: 0xf4e4c8 }, // Norma
      { pos: new THREE.Vector3(8, 17, 21), scale: 9, color: 0xb8d0ec }, // Pavo-Indus
      { pos: new THREE.Vector3(-21, 11, 5), scale: 9, color: 0x9ec5f0 }, // Coma Spur
      { pos: new THREE.Vector3(26, -10, -22), scale: 8, color: 0xb8d0ec },
      { pos: new THREE.Vector3(-10, -22, -16), scale: 8, color: 0xdcebfa },
    ];

    const clusCoreC = new THREE.Color('#FFF0D4');
    const clusMidC = new THREE.Color('#9EC5F0');
    const clusStreamC = new THREE.Color('#5A8EC9');

    const clusPositions: number[] = [];
    const clusColors: number[] = [];

    // 1. Dense cluster galaxy distributions around each supercluster node
    const perClusterPts = isMobile ? 140 : 320;
    clusCenters.forEach((c, idx) => {
      const count = idx === 0 ? Math.floor(perClusterPts * 1.6) : perClusterPts;
      const maxR = idx === 0 ? 15 : 11;
      for (let i = 0; i < count; i++) {
        const spread = Math.pow(Math.random(), 2.3) * maxR;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        clusPositions.push(
          c.pos.x + spread * Math.sin(ph) * Math.cos(th),
          c.pos.y + spread * Math.sin(ph) * Math.sin(th) * 0.82,
          c.pos.z + spread * Math.cos(ph)
        );
        const t = Math.min(1, spread / (maxR * 0.85));
        const col = clusCoreC.clone().lerp(clusMidC, t);
        clusColors.push(col.r, col.g, col.b);
      }
    });

    // 2. Curved Laniakea gravitational velocity-flow streamlines converging toward Great Attractor
    const streamLineMats: THREE.LineBasicMaterial[] = [];
    const streamCount = isMobile ? 26 : 44;
    const basinCenter = clusCenters[0].pos;

    for (let s = 0; s < streamCount; s++) {
      const startNode = clusCenters[1 + (s % (clusCenters.length - 1))].pos;
      const startPt = startNode.clone().add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 14
        )
      );
      // Curved control point sweeping perpendicular to radial vector
      const mid = startPt.clone().lerp(basinCenter, 0.5);
      const tangent = new THREE.Vector3(-startPt.z, startPt.y * 0.4, startPt.x)
        .normalize()
        .multiplyScalar(7 + Math.random() * 9);
      const ctrl = mid.add(tangent);

      const curve = new THREE.QuadraticBezierCurve3(startPt, ctrl, basinCenter);
      const curvePts = curve.getPoints(36);

      // Subtle streamline curve
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x6c9cd6,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      clusterGroup.add(new THREE.Line(lineGeo, lineMat));
      streamLineMats.push(lineMat);

      // Galaxy particles distributed along the flow streamline
      const streamParticles = isMobile ? 16 : 30;
      for (let p = 0; p < streamParticles; p++) {
        const t = Math.random();
        const pt = curve.getPoint(t);
        const jitter = 0.75 + (1 - t) * 1.1;
        clusPositions.push(
          pt.x + (Math.random() - 0.5) * jitter,
          pt.y + (Math.random() - 0.5) * jitter,
          pt.z + (Math.random() - 0.5) * jitter
        );
        const col = clusStreamC.clone().lerp(clusCoreC, Math.pow(t, 1.8));
        clusColors.push(col.r, col.g, col.b);
      }
    }

    const clusGeo = new THREE.BufferGeometry();
    clusGeo.setAttribute('position', new THREE.Float32BufferAttribute(clusPositions, 3));
    clusGeo.setAttribute('color', new THREE.Float32BufferAttribute(clusColors, 3));
    const clusMat = new THREE.PointsMaterial({
      size: 0.92,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const clusterPoints = new THREE.Points(clusGeo, clusMat);
    clusterGroup.add(clusterPoints);

    const clusGlowMats: THREE.SpriteMaterial[] = [];
    clusCenters.forEach((c) => {
      const gm = new THREE.SpriteMaterial({
        map: softTex,
        color: c.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(gm);
      sp.position.copy(c.pos);
      sp.scale.set(c.scale, c.scale, 1);
      clusterGroup.add(sp);
      clusGlowMats.push(gm);
    });

    // ------------------------------------------------------------
    // SCENE 7: THE COSMIC WEB (ORGANIC CURVED FILAMENTS & NODES)
    // ------------------------------------------------------------
    const webGroup = new THREE.Group();
    scene.add(webGroup);

    const webNodes: THREE.Vector3[] = [];
    const nodeCount = isMobile ? 26 : 46;
    for (let i = 0; i < nodeCount; i++) {
      webNodes.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 92,
          (Math.random() - 0.5) * 72,
          (Math.random() - 0.5) * 92
        )
      );
    }

    const filamentPositions: number[] = [];
    const filamentColors: number[] = [];

    const cNode = new THREE.Color('#F5E6C8');
    const cFil = new THREE.Color('#5A8EC9');

    for (let i = 0; i < webNodes.length; i++) {
      // Dense supercluster knot at each node
      const knotPts = isMobile ? 22 : 42;
      for (let k = 0; k < knotPts; k++) {
        const r = Math.pow(Math.random(), 2.0) * 3.8;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        filamentPositions.push(
          webNodes[i].x + r * Math.sin(ph) * Math.cos(th),
          webNodes[i].y + r * Math.sin(ph) * Math.sin(th),
          webNodes[i].z + r * Math.cos(ph)
        );
        filamentColors.push(cNode.r, cNode.g, cNode.b);
      }

      for (let j = i + 1; j < webNodes.length; j++) {
        const d = webNodes[i].distanceTo(webNodes[j]);
        if (d < 34) {
          // Organic curved Bezier control point for natural filamentary arc
          const mid = webNodes[i]
            .clone()
            .add(webNodes[j])
            .multiplyScalar(0.5)
            .add(
              new THREE.Vector3(
                (Math.random() - 0.5) * 9,
                (Math.random() - 0.5) * 9,
                (Math.random() - 0.5) * 9
              )
            );
          const steps = isMobile ? 30 : 54;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const omt = 1 - t;
            // Quadratic Bezier point
            const px = omt * omt * webNodes[i].x + 2 * omt * t * mid.x + t * t * webNodes[j].x;
            const py = omt * omt * webNodes[i].y + 2 * omt * t * mid.y + t * t * webNodes[j].y;
            const pz = omt * omt * webNodes[i].z + 2 * omt * t * mid.z + t * t * webNodes[j].z;

            const spread = 0.65 + Math.sin(t * Math.PI) * 1.45;
            filamentPositions.push(
              px + (Math.random() - 0.5) * spread,
              py + (Math.random() - 0.5) * spread,
              pz + (Math.random() - 0.5) * spread
            );
            const edgeFactor = Math.pow(Math.abs(t - 0.5) * 2, 1.4);
            const col = cFil.clone().lerp(cNode, edgeFactor);
            filamentColors.push(col.r, col.g, col.b);
          }
        }
      }
    }

    const webPtsGeo = new THREE.BufferGeometry();
    webPtsGeo.setAttribute('position', new THREE.Float32BufferAttribute(filamentPositions, 3));
    webPtsGeo.setAttribute('color', new THREE.Float32BufferAttribute(filamentColors, 3));
    const webPtsMat = new THREE.PointsMaterial({
      size: 0.95,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const webPoints = new THREE.Points(webPtsGeo, webPtsMat);
    webGroup.add(webPoints);

    // ------------------------------------------------------------
    // INTERACTION: WHEEL, DRAG, PINCH, CLICK RAYCAST
    // ------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let dragMoved = false;
    let lastX = 0;
    let lastY = 0;
    let pinchStartDist = 0;
    let pinchStartZoom = 0;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY * 0.0014;
      const next = Math.min(6, Math.max(0, stateRef.current.targetZoom + delta));
      stateRef.current.targetZoom = next;
      onZoomChange(next);
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
      stateRef.current.targetYaw -= dx * 0.0055;
      stateRef.current.targetPitch = Math.max(
        -1.2,
        Math.min(1.2, stateRef.current.targetPitch + dy * 0.0045)
      );
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      if (!dragMoved && stateRef.current.liveZoom > 1.3 && stateRef.current.liveZoom < 2.9) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(planetEntries.map((pe) => pe.mesh), false);
        if (hits.length > 0) {
          const pid = hits[0].object.userData.planetId as string | undefined;
          const found = SOLAR_PLANETS.find((pl) => pl.id === pid) || null;
          onSelectPlanet(found);
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist = Math.hypot(dx, dy);
        pinchStartZoom = stateRef.current.targetZoom;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const diff = (pinchStartDist - dist) * 0.008;
        const next = Math.min(6, Math.max(0, pinchStartZoom + diff));
        stateRef.current.targetZoom = next;
        onZoomChange(next);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('wheel', handleWheel, { passive: false });
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    domEl.addEventListener('touchmove', handleTouchMove, { passive: false });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // ------------------------------------------------------------
    // ANIMATION LOOP
    // ------------------------------------------------------------
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastReportedZoom = -1;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const st = stateRef.current;

      if (!st.isReducedMotion) {
        elapsed += dt;
      }

      // Smooth camera interpolation
      const k = st.isReducedMotion ? 1 : 0.08;
      st.liveZoom += (st.targetZoom - st.liveZoom) * k;
      st.yaw += (st.targetYaw - st.yaw) * k;
      st.pitch += (st.targetPitch - st.pitch) * k;

      if (Math.abs(st.liveZoom - lastReportedZoom) > 0.01) {
        lastReportedZoom = st.liveZoom;
        onLiveZoomUpdate(st.liveZoom);
      }

      const z = st.liveZoom;

      // Camera distance mapping across scales
      let camDist = 6.4;
      if (z <= 1) {
        camDist = THREE.MathUtils.lerp(6.4, 18.5, z);
      } else if (z <= 2) {
        camDist = THREE.MathUtils.lerp(18.5, 58, z - 1);
      } else if (z <= 3) {
        camDist = THREE.MathUtils.lerp(58, 72, z - 2);
      } else if (z <= 4) {
        camDist = THREE.MathUtils.lerp(72, 68, z - 3);
      } else if (z <= 5) {
        camDist = THREE.MathUtils.lerp(68, 76, z - 4);
      } else {
        camDist = THREE.MathUtils.lerp(76, 92, z - 5);
      }

      camera.position.set(
        camDist * Math.cos(st.pitch) * Math.sin(st.yaw),
        camDist * Math.sin(st.pitch),
        camDist * Math.cos(st.pitch) * Math.cos(st.yaw)
      );
      camera.lookAt(0, 0, 0);

      // Scene 1 & 2: Earth & Moon
      const earthAlpha = envelope(z, -0.5, 0, 1.15, 1.85);
      earthGroup.visible = earthAlpha > 0.01;
      if (earthGroup.visible) {
        earthMat.uniforms.uOpacity.value = earthAlpha;
        atmoMat.uniforms.uOpacity.value = earthAlpha * 0.75;
        cloudMat.uniforms.uOpacity.value = earthAlpha * 0.85;
        moonMat.opacity = earthAlpha;
        moonOrbitMat.opacity = earthAlpha * 0.22;

        if (!st.isReducedMotion) {
          earthMesh.rotation.y = elapsed * 0.045;
          cloudMesh.rotation.y = elapsed * 0.058;
        }
        const moonAngle = 0.7 + elapsed * 0.14;
        moonMesh.position.set(Math.cos(moonAngle) * 10.5, 0, Math.sin(moonAngle) * 10.5);
        moonMesh.rotation.y = -moonAngle;
      }

      // Scene 3: Solar System
      const solarAlpha = envelope(z, 1.35, 1.85, 2.35, 2.95);
      solarGroup.visible = solarAlpha > 0.01;
      if (solarGroup.visible) {
        sunMat.uniforms.uTime.value = elapsed;
        sunMat.uniforms.uOpacity.value = solarAlpha;
        sunHaloMat.opacity = solarAlpha * 0.65;

        planetEntries.forEach((pe) => {
          const angle = pe.data.initialAngle + elapsed * pe.data.orbitalSpeed;
          pe.mesh.position.set(
            Math.cos(angle) * pe.data.orbitalRadiusScene,
            0,
            Math.sin(angle) * pe.data.orbitalRadiusScene
          );
          if (!st.isReducedMotion) {
            pe.mesh.rotation.y = elapsed * 0.3;
          }
          const isSel = st.selectedPlanetId === pe.data.id;
          pe.mat.opacity = solarAlpha;
          pe.orbitMat.opacity = solarAlpha * (isSel ? 0.72 : 0.2);
          pe.orbitMat.color.setHex(isSel ? 0xe63946 : 0x6b7280);
          if (pe.ringMat) pe.ringMat.opacity = solarAlpha * 0.88;
        });
      }

      // Scene 4: Milky Way
      const milkyAlpha = envelope(z, 2.4, 2.85, 3.35, 3.95);
      milkyGroup.visible = milkyAlpha > 0.01;
      if (milkyGroup.visible) {
        galMat.opacity = milkyAlpha * 0.9;
        if (!st.isReducedMotion) {
          milkyGroup.rotation.y = elapsed * 0.025;
        }
      }

      // Scene 5: Local Group
      const localAlpha = envelope(z, 3.4, 3.85, 4.35, 4.95);
      localGroup.visible = localAlpha > 0.01;
      if (localGroup.visible) {
        lgGalaxies.forEach((g) => {
          (g.pts.material as THREE.PointsMaterial).opacity = localAlpha * 0.9;
          g.glowMat.opacity = localAlpha * 0.52;
        });
        if (!st.isReducedMotion) {
          localGroup.rotation.y = elapsed * 0.015;
        }
      }

      // Scene 6: Galaxy Clusters
      const clusAlpha = envelope(z, 4.4, 4.85, 5.35, 5.85);
      clusterGroup.visible = clusAlpha > 0.01;
      if (clusterGroup.visible) {
        clusMat.opacity = clusAlpha * 0.9;
        clusGlowMats.forEach((gm) => {
          gm.opacity = clusAlpha * 0.55;
        });
        streamLineMats.forEach((lm) => {
          lm.opacity = clusAlpha * 0.18;
        });
        if (!st.isReducedMotion) {
          clusterGroup.rotation.y = elapsed * 0.012;
        }
      }

      // Scene 7: Cosmic Web
      const webAlpha = envelope(z, 5.35, 5.75, 6.5, 7.0);
      webGroup.visible = webAlpha > 0.01;
      if (webGroup.visible) {
        webPtsMat.opacity = webAlpha * 0.92;
        if (!st.isReducedMotion) {
          webGroup.rotation.y = elapsed * 0.01;
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('wheel', handleWheel);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('touchstart', handleTouchStart);
      domEl.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      softTex.dispose();
      earthTextures.dayMap.dispose();
      earthTextures.nightMap.dispose();
      earthTextures.specularMap.dispose();
      earthTextures.cloudsMap.dispose();
      moonTex.dispose();
      saturnRingTex.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    };
  }, [onLiveZoomUpdate, onSelectPlanet, onZoomChange]);

  if (webglError) {
    return (
      <div
        role="alert"
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#05070B',
          color: '#DCEBFA',
          padding: '2rem',
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {webglError}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Infinite Universe Viewport. Drag to rotate, scroll or pinch to zoom across cosmic scales."
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        cursor: 'grab',
        touchAction: 'none',
      }}
    />
  );
}
