export const FILM_COLOR_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainIntensity: { value: 0.012 },
    uVignetteStrength: { value: 0.28 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrainIntensity;
    uniform float uVignetteStrength;

    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      // Clamp to [0, 1] after OutputPass so S-curve never inverts HDR highlights to black
      vec3 col = clamp(tex.rgb, 0.0, 1.0);

      // Gentle filmic S-curve contrast
      vec3 scurve = col * col * (3.0 - 2.0 * col);
      col = mix(col, scurve, 0.28);

      // Subtle cinema split-toning: cool obsidian shadows, warm tungsten highlights
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadowTint = vec3(0.95, 0.98, 1.03);
      vec3 highlightTint = vec3(1.03, 1.00, 0.95);
      col *= mix(shadowTint, highlightTint, smoothstep(0.15, 0.85, lum));

      // Optical lens vignette
      vec2 centered = vUv - 0.5;
      float dist = dot(centered, centered);
      col *= 1.0 - dist * uVignetteStrength;

      // Subtle 35mm film grain
      float grain = (rand(vUv * 420.0 + fract(uTime)) - 0.5) * uGrainIntensity;
      col = clamp(col + grain, 0.0, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};
