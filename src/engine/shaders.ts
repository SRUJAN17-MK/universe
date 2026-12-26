export const EARTH_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const EARTH_FRAGMENT_SHADER = `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecularMap;
  uniform vec3 uSunDir;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 normal = normalize(vNormalWorld);
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    float ndotl = dot(normal, sunDir);
    float dayFactor = smoothstep(-0.14, 0.22, ndotl);
    float nightFactor = 1.0 - smoothstep(-0.22, 0.08, ndotl);

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    float specMask = texture2D(uSpecularMap, vUv).r;

    // Ocean specular highlight
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 42.0) * specMask * 0.55 * max(ndotl, 0.0);

    // Subtle twilight atmospheric tint along terminator
    float terminator = exp(-pow(ndotl * 6.0, 2.0)) * 0.12;
    vec3 twilightTint = vec3(0.45, 0.62, 0.92) * terminator;

    vec3 litDay = dayColor * (0.04 + 0.96 * max(ndotl, 0.0)) + vec3(spec) + twilightTint;
    vec3 color = mix(nightColor * 0.95 + dayColor * 0.025, litDay, dayFactor);
    color += nightColor * nightFactor * 0.85;

    gl_FragColor = vec4(color, uOpacity);
  }
`;

export const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  uniform vec3 uGlowColor;
  uniform float uOpacity;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 normal = normalize(vNormalWorld);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDir);

    // BackSide shell: dot(-viewDir, normal) is ~1 at center, 0 at outer silhouette edge
    float edgeFade = clamp(dot(-viewDir, normal), 0.0, 1.0);
    float atmosphere = pow(edgeFade, 3.6) * 0.85;
    float sunFacing = smoothstep(-0.32, 0.52, dot(normal, sunDir));
    float intensity = atmosphere * (0.14 + 0.86 * sunFacing);

    gl_FragColor = vec4(uGlowColor, intensity * uOpacity);
  }
`;

export const CLOUD_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vNormalWorld;

  void main() {
    vUv = uv;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CLOUD_FRAGMENT_SHADER = `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDir;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalWorld;

  void main() {
    vec4 tex = texture2D(uCloudMap, vUv);
    vec3 normal = normalize(vNormalWorld);
    vec3 sunDir = normalize(uSunDir);
    float ndotl = smoothstep(-0.18, 0.25, dot(normal, sunDir));
    vec3 col = tex.rgb * (0.04 + 0.96 * ndotl);
    gl_FragColor = vec4(col, tex.a * uOpacity);
  }
`;

export const SUN_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SUN_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec3 normal = normalize(vNormalWorld);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float limb = pow(max(dot(normal, viewDir), 0.0), 0.45);

    float g1 = noise(vUv * 22.0 + vec2(uTime * 0.04, -uTime * 0.03));
    float g2 = noise(vUv * 48.0 - vec2(uTime * 0.06, uTime * 0.05));
    float gran = g1 * 0.6 + g2 * 0.4;

    vec3 coreColor = vec3(1.0, 0.96, 0.86);
    vec3 midColor = vec3(0.98, 0.78, 0.42);
    vec3 limbColor = vec3(0.86, 0.44, 0.16);

    vec3 col = mix(limbColor, midColor, limb);
    col = mix(col, coreColor, smoothstep(0.45, 0.9, limb + gran * 0.2));

    gl_FragColor = vec4(col, uOpacity);
  }
`;
