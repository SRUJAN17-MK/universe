import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  LOCAL_GROUP_GALAXIES,
  SOLAR_PLANETS,
  type LocalGroupGalaxyData,
  type SolarPlanetData,
} from '../../data/infiniteUniverseData';
import {
  createCosmicHDRIEnvironment,
  createPBRSurfaceMap,
} from '../../engine/hdriEnvironment';
import { FILM_COLOR_GRADE_SHADER } from '../../engine/postShaders';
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
  selectedGalaxyId: string | null;
  onSelectGalaxy: (galaxy: LocalGroupGalaxyData | null) => void;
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
  selectedGalaxyId,
  onSelectGalaxy,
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
    selectedGalaxyId,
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
    stateRef.current.selectedGalaxyId = selectedGalaxyId;
  }, [selectedGalaxyId]);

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
    renderer.setClearColor(0x030407, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030407, 0.0018);

    // 3. HDRI Environment Lighting (PMREM)
    const hdriEnv = createCosmicHDRIEnvironment(renderer);
    scene.environment = hdriEnv;

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      2000
    );

    // 7. Film Color Grading Post-Processing Pipeline
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.28,
      0.42,
      0.88
    );
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    const filmGradePass = new ShaderPass(FILM_COLOR_GRADE_SHADER);
    composer.addPass(filmGradePass);

    const sunDirection = new THREE.Vector3(1.0, 0.32, 0.72).normalize();
    const softTex = createSoftParticleTexture();
    const pbrBumpMap = createPBRSurfaceMap(7);

    // 2. Soft Shadows & Physically Inspired Lighting
    const sunPointLight = new THREE.PointLight(0xfff4e0, 2.8, 320, 0.35);
    sunPointLight.position.set(0, 0, 0);
    sunPointLight.castShadow = true;
    sunPointLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    sunPointLight.shadow.bias = -0.0005;
    sunPointLight.shadow.radius = 4;
    scene.add(sunPointLight);

    const earthMoonDirLight = new THREE.DirectionalLight(0xfff6ea, 1.45);
    earthMoonDirLight.position.copy(sunDirection).multiplyScalar(42);
    earthMoonDirLight.castShadow = true;
    earthMoonDirLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    earthMoonDirLight.shadow.radius = 4;
    earthMoonDirLight.shadow.camera.near = 1;
    earthMoonDirLight.shadow.camera.far = 90;
    earthMoonDirLight.shadow.camera.left = -18;
    earthMoonDirLight.shadow.camera.right = 18;
    earthMoonDirLight.shadow.camera.top = 18;
    earthMoonDirLight.shadow.camera.bottom = -18;
    scene.add(earthMoonDirLight);

    const ambientLight = new THREE.AmbientLight(0x202d40, 0.38);
    scene.add(ambientLight);

    // 4. Planar Reflection Surface (subtle obsidian gravitational floor for Scales 01-03)
    const reflectionGroup = new THREE.Group();
    reflectionGroup.position.y = -4.6;
    scene.add(reflectionGroup);

    const reflector = new Reflector(new THREE.CircleGeometry(66, 64), {
      clipBias: 0.003,
      textureWidth: isMobile ? 512 : 1024,
      textureHeight: isMobile ? 512 : 1024,
      color: 0x3a4352,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflectionGroup.add(reflector);

    // Dark obsidian overlay disc so planar reflection stays subtle & cinematic
    const obsidianOverlayMat = new THREE.MeshBasicMaterial({
      color: 0x030407,
      transparent: true,
      opacity: 0.87,
      depthWrite: false,
    });
    const obsidianOverlay = new THREE.Mesh(
      new THREE.CircleGeometry(66.2, 64),
      obsidianOverlayMat
    );
    obsidianOverlay.rotation.x = -Math.PI / 2;
    obsidianOverlay.position.y = 0.02;
    reflectionGroup.add(obsidianOverlay);

    // 6. Drifting Cosmic Dust & Solar Wind Particle System
    const dustCount = isMobile ? 480 : 1200;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    const dustVel = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 140;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 70;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
      dustVel[i * 3] = (Math.random() - 0.5) * 0.45;
      dustVel[i * 3 + 1] = (Math.random() - 0.5) * 0.18;
      dustVel[i * 3 + 2] = (Math.random() - 0.5) * 0.45;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.42,
      map: softTex,
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cosmicDust = new THREE.Points(dustGeo, dustMat);
    scene.add(cosmicDust);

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
      bumpMap: pbrBumpMap,
      bumpScale: 0.05,
      roughness: 0.92,
      metalness: 0.04,
      envMapIntensity: 1.1,
      transparent: true,
      opacity: 1,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonMesh.castShadow = true;
    moonMesh.receiveShadow = true;
    earthMesh.castShadow = true;
    earthMesh.receiveShadow = true;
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
      mat: THREE.MeshPhysicalMaterial;
      orbitLine: THREE.LineLoop;
      orbitMat: THREE.LineBasicMaterial;
      ringMat?: THREE.MeshStandardMaterial;
    }> = [];

    const saturnRingTex = createSaturnRingTexture();

    // 5. Volumetric Solar Scattering Haze Disc
    const volHazeMat = new THREE.MeshBasicMaterial({
      map: softTex,
      color: 0xf4d8a8,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const volHaze = new THREE.Mesh(new THREE.PlaneGeometry(88, 88), volHazeMat);
    volHaze.rotation.x = -Math.PI / 2;
    solarGroup.add(volHaze);

    SOLAR_PLANETS.forEach((p) => {
      const mode = p.id === 'jupiter' || p.id === 'saturn' ? 'banded' : 'rocky';
      const tex = createPlanetTexture(p.colorHex, p.secondaryHex, mode);
      const geo = new THREE.SphereGeometry(p.radiusScene, 40, 40);
      const isGiant = p.id === 'jupiter' || p.id === 'saturn' || p.id === 'uranus' || p.id === 'neptune';
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        bumpMap: pbrBumpMap,
        bumpScale: isGiant ? 0.015 : 0.045,
        roughness: isGiant ? 0.58 : 0.84,
        metalness: 0.06,
        clearcoat: isGiant || p.id === 'earth-solar' ? 0.28 : 0.0,
        clearcoatRoughness: 0.42,
        envMapIntensity: 1.15,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { planetId: p.id };
      solarGroup.add(mesh);

      let ringMat: THREE.MeshStandardMaterial | undefined;
      if (p.hasRings) {
        const ringGeo = new THREE.RingGeometry(p.radiusScene * 1.35, p.radiusScene * 2.45, 64);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const dist = Math.sqrt(vx * vx + vy * vy);
          const t = (dist - p.radiusScene * 1.35) / (p.radiusScene * 1.1);
          uv.setXY(i, t, 0.5);
        }
        ringMat = new THREE.MeshStandardMaterial({
          map: saturnRingTex,
          roughness: 0.72,
          metalness: 0.08,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.castShadow = true;
        ringMesh.receiveShadow = true;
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
    // SCALE 03: OORT CLOUD (SPHERICAL COMETARY RESERVOIR)
    // ------------------------------------------------------------
    const oortGroup = new THREE.Group();
    scene.add(oortGroup);

    const oortCount = isMobile ? 1200 : 2800;
    const oortGeo = new THREE.BufferGeometry();
    const oortPos = new Float32Array(oortCount * 3);
    const oortCol = new Float32Array(oortCount * 3);
    const iceC = new THREE.Color('#DCEBFA');
    const faintIceC = new THREE.Color('#7FA8D9');
    for (let i = 0; i < oortCount; i++) {
      const isInnerDisk = i < oortCount * 0.25;
      if (isInnerDisk) {
        const r = 10 + Math.random() * 14;
        const a = Math.random() * Math.PI * 2;
        oortPos[i * 3] = Math.cos(a) * r;
        oortPos[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
        oortPos[i * 3 + 2] = Math.sin(a) * r;
      } else {
        const r = 20 + Math.random() * 20;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        oortPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        oortPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
        oortPos[i * 3 + 2] = r * Math.cos(ph);
      }
      const c = iceC.clone().lerp(faintIceC, Math.random());
      oortCol[i * 3] = c.r;
      oortCol[i * 3 + 1] = c.g;
      oortCol[i * 3 + 2] = c.b;
    }
    oortGeo.setAttribute('position', new THREE.BufferAttribute(oortPos, 3));
    oortGeo.setAttribute('color', new THREE.BufferAttribute(oortCol, 3));
    const oortMat = new THREE.PointsMaterial({
      size: 0.65,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    oortGroup.add(new THREE.Points(oortGeo, oortMat));

    const oortSunMat = new THREE.SpriteMaterial({
      map: softTex,
      color: 0xfff3d4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const oortSunSprite = new THREE.Sprite(oortSunMat);
    oortSunSprite.scale.set(5.5, 5.5, 1);
    oortGroup.add(oortSunSprite);

    // ------------------------------------------------------------
    // SCALE 04: LOCAL INTERSTELLAR CLOUD
    // ------------------------------------------------------------
    const licGroup = new THREE.Group();
    scene.add(licGroup);

    const licSprites: THREE.SpriteMaterial[] = [];
    for (let i = 0; i < (isMobile ? 16 : 30); i++) {
      const sm = new THREE.SpriteMaterial({
        map: softTex,
        color: i % 2 === 0 ? 0x6b93c4 : 0xc4927a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(sm);
      sp.position.set(
        (Math.random() - 0.5) * 34,
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 34
      );
      const s = 16 + Math.random() * 18;
      sp.scale.set(s, s * 0.75, 1);
      licGroup.add(sp);
      licSprites.push(sm);
    }

    const licStarCount = isMobile ? 250 : 600;
    const licGeo = new THREE.BufferGeometry();
    const licPos = new Float32Array(licStarCount * 3);
    for (let i = 0; i < licStarCount; i++) {
      licPos[i * 3] = (Math.random() - 0.5) * 65;
      licPos[i * 3 + 1] = (Math.random() - 0.5) * 45;
      licPos[i * 3 + 2] = (Math.random() - 0.5) * 65;
    }
    licGeo.setAttribute('position', new THREE.BufferAttribute(licPos, 3));
    const licStarMat = new THREE.PointsMaterial({
      size: 0.9,
      map: softTex,
      color: 0xf4f4f5,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    licGroup.add(new THREE.Points(licGeo, licStarMat));

    // ------------------------------------------------------------
    // SCALE 05: LOCAL BUBBLE (SUPERNOVA-CARVED CAVITY)
    // ------------------------------------------------------------
    const bubbleGroup = new THREE.Group();
    scene.add(bubbleGroup);

    const bubbleShellCount = isMobile ? 1200 : 2800;
    const bubGeo = new THREE.BufferGeometry();
    const bubPos = new Float32Array(bubbleShellCount * 3);
    const bubCol = new Float32Array(bubbleShellCount * 3);
    const bubWarm = new THREE.Color('#D98E5F');
    const bubCool = new THREE.Color('#5A8EC9');
    for (let i = 0; i < bubbleShellCount; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      // Peanut-shaped cavity wall
      const rx = 26 + Math.sin(ph * 2) * 5 + (Math.random() - 0.5) * 5;
      const ry = 20 + (Math.random() - 0.5) * 4;
      const rz = 28 + (Math.random() - 0.5) * 5;
      bubPos[i * 3] = rx * Math.sin(ph) * Math.cos(th);
      bubPos[i * 3 + 1] = ry * Math.cos(ph);
      bubPos[i * 3 + 2] = rz * Math.sin(ph) * Math.sin(th);
      const col = bubCool.clone().lerp(bubWarm, Math.random() * 0.65);
      bubCol[i * 3] = col.r;
      bubCol[i * 3 + 1] = col.g;
      bubCol[i * 3 + 2] = col.b;
    }
    bubGeo.setAttribute('position', new THREE.BufferAttribute(bubPos, 3));
    bubGeo.setAttribute('color', new THREE.BufferAttribute(bubCol, 3));
    const bubMat = new THREE.PointsMaterial({
      size: 1.35,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    bubbleGroup.add(new THREE.Points(bubGeo, bubMat));

    // ------------------------------------------------------------
    // SCALE 06: ORION ARM (SPIRAL SPUR)
    // ------------------------------------------------------------
    const orionGroup = new THREE.Group();
    scene.add(orionGroup);

    const orionCount = isMobile ? 1600 : 3800;
    const oriGeo = new THREE.BufferGeometry();
    const oriPos = new Float32Array(orionCount * 3);
    const oriCol = new Float32Array(orionCount * 3);
    const oriBlue = new THREE.Color('#9EC5F0');
    const oriPink = new THREE.Color('#D98E8E');
    for (let i = 0; i < orionCount; i++) {
      const t = (Math.random() - 0.5) * 2; // -1 to 1 along spur
      const x = t * 44;
      const z = Math.sin(t * 1.4) * 14 + (Math.random() - 0.5) * 10;
      const y = (Math.random() - 0.5) * 4.5;
      oriPos[i * 3] = x;
      oriPos[i * 3 + 1] = y;
      oriPos[i * 3 + 2] = z;
      const c = i % 7 === 0 ? oriPink : oriBlue;
      oriCol[i * 3] = c.r;
      oriCol[i * 3 + 1] = c.g;
      oriCol[i * 3 + 2] = c.b;
    }
    oriGeo.setAttribute('position', new THREE.BufferAttribute(oriPos, 3));
    oriGeo.setAttribute('color', new THREE.BufferAttribute(oriCol, 3));
    const oriMat = new THREE.PointsMaterial({
      size: 1.0,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    orionGroup.add(new THREE.Points(oriGeo, oriMat));

    // ------------------------------------------------------------
    // SCALE 07: MILKY WAY SPIRAL GALAXY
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

    const lgGalaxies: Array<{
      id: string;
      pts: THREE.Points;
      glowMat: THREE.SpriteMaterial;
      hitMesh: THREE.Mesh;
      ringMat: THREE.LineBasicMaterial;
    }> = [];
    const lgConfigs = [
      { id: 'milky-way', pos: [0, 0, 0], r: 10.5, n: 2200, c: '#9EC5F0', rot: [0.28, 0, 0.15] },
      { id: 'andromeda', pos: [26, 10, -18], r: 13.5, n: 2600, c: '#B8D0EC', rot: [0.75, 0.4, -0.3] },
      { id: 'triangulum', pos: [20, -11, -24], r: 6.5, n: 1000, c: '#8AB8E8', rot: [-0.45, 0.2, 0.5] },
      { id: 'lmc', pos: [-8, -5, 6], r: 3.4, n: 450, c: '#A8C8F0', rot: [0.3, 0.8, 0] },
      { id: 'smc', pos: [-18, 15, 14], r: 4.2, n: 450, c: '#B8D0EC', rot: [0.5, -0.2, 0.2] },
      { id: 'ngc-6822', pos: [11, -17, 20], r: 3.6, n: 400, c: '#DCEBFA', rot: [-0.2, 0.6, 0.4] },
    ];
    lgConfigs.forEach((cfg) => {
      const gal = createMiniGalaxy(cfg.r, isMobile ? Math.floor(cfg.n * 0.5) : cfg.n, cfg.c);
      gal.pts.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      gal.pts.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      localGroup.add(gal.pts);

      // Invisible hit sphere for raycasting galaxy clicks
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(4, cfg.r * 0.65), 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData = { galaxyId: cfg.id };
      gal.pts.add(hitMesh);

      // Selection ring
      const rPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        rPts.push(new THREE.Vector3(Math.cos(a) * (cfg.r * 1.05), 0, Math.sin(a) * (cfg.r * 1.05)));
      }
      const ringMat = new THREE.LineBasicMaterial({
        color: 0xe63946,
        transparent: true,
        opacity: 0,
      });
      const ringLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rPts), ringMat);
      gal.pts.add(ringLine);

      lgGalaxies.push({ id: cfg.id, pts: gal.pts, glowMat: gal.glowMat, hitMesh, ringMat });
    });

    // ------------------------------------------------------------
    // SCALE 09: VIRGO SUPERCLUSTER
    // ------------------------------------------------------------
    const virgoGroup = new THREE.Group();
    scene.add(virgoGroup);

    const virgoCount = isMobile ? 1100 : 2400;
    const virgoGeo = new THREE.BufferGeometry();
    const virgoPos = new Float32Array(virgoCount * 3);
    const virgoCol = new Float32Array(virgoCount * 3);
    const vCore = new THREE.Color('#FFF0D4');
    const vArm = new THREE.Color('#8FB8DE');
    for (let i = 0; i < virgoCount; i++) {
      const r = Math.pow(Math.random(), 1.7) * 38;
      const th = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * (8 * Math.exp(-r * 0.06) + 2.5);
      virgoPos[i * 3] = Math.cos(th) * r;
      virgoPos[i * 3 + 1] = y;
      virgoPos[i * 3 + 2] = Math.sin(th) * r * 0.78;
      const c = vCore.clone().lerp(vArm, Math.min(1, r / 30));
      virgoCol[i * 3] = c.r;
      virgoCol[i * 3 + 1] = c.g;
      virgoCol[i * 3 + 2] = c.b;
    }
    virgoGeo.setAttribute('position', new THREE.BufferAttribute(virgoPos, 3));
    virgoGeo.setAttribute('color', new THREE.BufferAttribute(virgoCol, 3));
    const virgoMat = new THREE.PointsMaterial({
      size: 1.0,
      map: softTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    virgoGroup.add(new THREE.Points(virgoGeo, virgoMat));

    const virgoGlowMat = new THREE.SpriteMaterial({
      map: softTex,
      color: 0xfff0d4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const virgoGlow = new THREE.Sprite(virgoGlowMat);
    virgoGlow.scale.set(22, 22, 1);
    virgoGroup.add(virgoGlow);

    // ------------------------------------------------------------
    // SCALE 10: LANIAKEA SUPERCLUSTER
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

    // Scale 11 & 12: Observable Universe Particle Horizon Sphere (CMB Shell)
    const horizonGeo = new THREE.SphereGeometry(56, 48, 36);
    const horizonMat = new THREE.MeshBasicMaterial({
      color: 0x3989d6,
      wireframe: true,
      transparent: true,
      opacity: 0,
    });
    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    webGroup.add(horizonMesh);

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
      const delta = e.deltaY * 0.0018;
      const next = Math.min(11, Math.max(0, stateRef.current.targetZoom + delta));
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

      if (!dragMoved && stateRef.current.liveZoom > 0.55 && stateRef.current.liveZoom < 1.65) {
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
      } else if (!dragMoved && stateRef.current.liveZoom >= 6.4 && stateRef.current.liveZoom <= 7.6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(lgGalaxies.map((g) => g.hitMesh), false);
        if (hits.length > 0) {
          const gid = hits[0].object.userData.galaxyId as string | undefined;
          const foundG = LOCAL_GROUP_GALAXIES.find((gl) => gl.id === gid) || null;
          onSelectGalaxy(foundG);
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
        const next = Math.min(11, Math.max(0, pinchStartZoom + diff));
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
      composer.setSize(container.clientWidth, container.clientHeight);
      bloomPass.setSize(container.clientWidth, container.clientHeight);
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

      // Camera distance mapping across all 12 cosmic scales (0..11)
      let camDist = 6.8;
      if (z <= 1) {
        camDist = THREE.MathUtils.lerp(6.8, 56, z);
      } else if (z <= 2) {
        camDist = THREE.MathUtils.lerp(56, 68, z - 1);
      } else if (z <= 3) {
        camDist = THREE.MathUtils.lerp(68, 54, z - 2);
      } else if (z <= 4) {
        camDist = THREE.MathUtils.lerp(54, 62, z - 3);
      } else if (z <= 5) {
        camDist = THREE.MathUtils.lerp(62, 66, z - 4);
      } else if (z <= 6) {
        camDist = THREE.MathUtils.lerp(66, 72, z - 5);
      } else if (z <= 7) {
        camDist = THREE.MathUtils.lerp(72, 68, z - 6);
      } else if (z <= 8) {
        camDist = THREE.MathUtils.lerp(68, 74, z - 7);
      } else if (z <= 9) {
        camDist = THREE.MathUtils.lerp(74, 78, z - 8);
      } else if (z <= 10) {
        camDist = THREE.MathUtils.lerp(78, 92, z - 9);
      } else {
        camDist = THREE.MathUtils.lerp(92, 150, z - 10);
      }

      camera.position.set(
        camDist * Math.cos(st.pitch) * Math.sin(st.yaw),
        camDist * Math.sin(st.pitch),
        camDist * Math.cos(st.pitch) * Math.cos(st.yaw)
      );
      camera.lookAt(0, 0, 0);

      // 01: Earth & Moon
      const earthAlpha = envelope(z, -0.5, 0, 0.35, 0.95);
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

      // 02: Solar System
      const solarAlpha = envelope(z, 0.45, 0.85, 1.35, 1.9);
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

      // 03: Oort Cloud
      const oortAlpha = envelope(z, 1.45, 1.85, 2.35, 2.9);
      oortGroup.visible = oortAlpha > 0.01;
      if (oortGroup.visible) {
        oortMat.opacity = oortAlpha * 0.85;
        oortSunMat.opacity = oortAlpha * 0.75;
        if (!st.isReducedMotion) {
          oortGroup.rotation.y = elapsed * 0.012;
        }
      }

      // 04: Local Interstellar Cloud
      const licAlpha = envelope(z, 2.45, 2.85, 3.35, 3.9);
      licGroup.visible = licAlpha > 0.01;
      if (licGroup.visible) {
        licSprites.forEach((sm) => {
          sm.opacity = licAlpha * 0.12;
        });
        licStarMat.opacity = licAlpha * 0.9;
        if (!st.isReducedMotion) {
          licGroup.rotation.y = elapsed * 0.01;
        }
      }

      // 05: Local Bubble
      const bubbleAlpha = envelope(z, 3.45, 3.85, 4.35, 4.9);
      bubbleGroup.visible = bubbleAlpha > 0.01;
      if (bubbleGroup.visible) {
        bubMat.opacity = bubbleAlpha * 0.75;
        if (!st.isReducedMotion) {
          bubbleGroup.rotation.y = elapsed * 0.012;
        }
      }

      // 06: Orion Arm
      const orionAlpha = envelope(z, 4.45, 4.85, 5.35, 5.9);
      orionGroup.visible = orionAlpha > 0.01;
      if (orionGroup.visible) {
        oriMat.opacity = orionAlpha * 0.88;
        if (!st.isReducedMotion) {
          orionGroup.rotation.y = elapsed * 0.015;
        }
      }

      // 07: Milky Way Galaxy
      const milkyAlpha = envelope(z, 5.45, 5.85, 6.35, 6.9);
      milkyGroup.visible = milkyAlpha > 0.01;
      if (milkyGroup.visible) {
        galMat.opacity = milkyAlpha * 0.9;
        if (!st.isReducedMotion) {
          milkyGroup.rotation.y = elapsed * 0.025;
        }
      }

      // 08: Local Group
      const localAlpha = envelope(z, 6.45, 6.85, 7.35, 7.9);
      localGroup.visible = localAlpha > 0.01;
      if (localGroup.visible) {
        lgGalaxies.forEach((g) => {
          const isSel = st.selectedGalaxyId === g.id;
          (g.pts.material as THREE.PointsMaterial).opacity = localAlpha * 0.9;
          g.glowMat.opacity = localAlpha * (isSel ? 0.78 : 0.52);
          g.ringMat.opacity = localAlpha * (isSel ? 0.75 : 0);
        });
        if (!st.isReducedMotion) {
          localGroup.rotation.y = elapsed * 0.015;
        }
      }

      // 09: Virgo Supercluster
      const virgoAlpha = envelope(z, 7.45, 7.85, 8.35, 8.9);
      virgoGroup.visible = virgoAlpha > 0.01;
      if (virgoGroup.visible) {
        virgoMat.opacity = virgoAlpha * 0.9;
        virgoGlowMat.opacity = virgoAlpha * 0.55;
        if (!st.isReducedMotion) {
          virgoGroup.rotation.y = elapsed * 0.014;
        }
      }

      // 10: Laniakea Supercluster
      const clusAlpha = envelope(z, 8.45, 8.85, 9.35, 9.9);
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

      // 11 & 12: Observable Universe & The Universe
      const webAlpha = envelope(z, 9.45, 9.85, 11.5, 12.5);
      webGroup.visible = webAlpha > 0.01;
      if (webGroup.visible) {
        webPtsMat.opacity = webAlpha * 0.92;
        horizonMat.opacity = z > 9.7 ? Math.min(0.24, (z - 9.7) * 0.18) : 0;
        if (!st.isReducedMotion) {
          webGroup.rotation.y = elapsed * 0.01;
        }
      }

      // Planar Reflection visibility (active in Earth & Solar System scales only)
      const reflAlpha = Math.max(earthAlpha, solarAlpha);
      reflectionGroup.visible = reflAlpha > 0.15 && z < 1.55;
      if (reflectionGroup.visible) {
        obsidianOverlayMat.opacity = 1.0 - reflAlpha * 0.12;
      }
      volHazeMat.opacity = solarAlpha * 0.12;

      // Animate Drifting Cosmic Dust Particle System
      if (!st.isReducedMotion) {
        const dArr = dustGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < dustCount; i++) {
          dArr[i * 3] += dustVel[i * 3] * dt;
          dArr[i * 3 + 1] += dustVel[i * 3 + 1] * dt;
          dArr[i * 3 + 2] += dustVel[i * 3 + 2] * dt;
          if (dArr[i * 3] > 70) dArr[i * 3] = -70;
          if (dArr[i * 3] < -70) dArr[i * 3] = 70;
          if (dArr[i * 3 + 2] > 70) dArr[i * 3 + 2] = -70;
          if (dArr[i * 3 + 2] < -70) dArr[i * 3 + 2] = 70;
        }
        dustGeo.attributes.position.needsUpdate = true;
      }

      // Film Color Grading uniforms
      filmGradePass.uniforms.uTime.value = st.isReducedMotion ? 0 : elapsed;
      filmGradePass.uniforms.uGrainIntensity.value = st.isReducedMotion ? 0.0 : 0.012;

      composer.render();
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
      pbrBumpMap.dispose();
      hdriEnv.dispose();
      earthTextures.dayMap.dispose();
      earthTextures.nightMap.dispose();
      earthTextures.specularMap.dispose();
      earthTextures.cloudsMap.dispose();
      moonTex.dispose();
      saturnRingTex.dispose();
      composer.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    };
  }, [onLiveZoomUpdate, onSelectGalaxy, onSelectPlanet, onZoomChange]);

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
