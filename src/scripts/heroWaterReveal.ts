/**
 * Interactive WebGL fluid + shallow-water ripple reveal for the Hero section.
 * Image A sits on top as calm water; dragging a cursor/finger parts and ripples
 * the surface to reveal Image B underneath, then settles back smoothly.
 */

export interface HeroWaterConfig {
  /** Top layer image (shown by default when water is calm) */
  imageA: string;
  /** Revealed image hidden underneath Image A */
  imageB: string;
  /** CSS object-position focal point for Image A [x 0..1, y 0..1] */
  imageAFocal: readonly [number, number];
  /** CSS object-position focal point for Image B [x 0..1, y 0..1] */
  imageBFocal: readonly [number, number];
  /** Zoom factor (>= 1.0) on Image B to shift framing upward cleanly */
  imageBZoom: number;
  /** Low-res ping-pong simulation width in texels (128–256 recommended) */
  simResolution: number;
  /** Base UV radius of the cursor wake */
  cursorRadius: number;
  /** Fluid velocity injection strength */
  velocityStrength: number;
  /** Refraction displacement strength near ripples & wake edges */
  distortionStrength: number;
  /** Water settling / healing duration back to Image A (seconds) */
  decayTimeSeconds: number;
  /** Expanding wave ring propagation impulse multiplier */
  rippleSize: number;
  /** Subtle caustic / specular shimmer highlight on disturbed water */
  shimmerStrength: number;
  /** Optional gentle idle ripple wander when untouched for idleDelayMs */
  idleRippleEnabled: boolean;
  /** Delay before faint idle ripple begins (ms) */
  idleDelayMs: number;
  /** Optional callback drawing revealed-state overlay (white SAMARTH + black signature) */
  drawRevealOverlay?: (
    ctx: CanvasRenderingContext2D,
    cssWidth: number,
    cssHeight: number,
    dpr: number,
  ) => void;
}

export const HERO_WATER_CONFIG: HeroWaterConfig = {
  imageA: '/images/hero-portrait.jpg',
  imageB: '/images/hero-reveal.jpg',
  imageAFocal: [0.5, 0.22],
  imageBFocal: [0.5, 0.96],
  imageBZoom: 1.22,
  simResolution: 224,
  cursorRadius: 0.068,
  velocityStrength: 10.0,
  distortionStrength: 0.0,
  decayTimeSeconds: 2.0,
  rippleSize: 0.0,
  shimmerStrength: 0.0,
  idleRippleEnabled: false,
  idleDelayMs: 3200,
};

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  width: number;
  height: number;
  swap: () => void;
}

interface GLProgram {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

const VERT_SRC = `#version 300 es
layout(location = 0) in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const SPLAT_VEL_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform vec2 uPoint;
uniform vec2 uForce;
uniform float uRadius;
uniform float uAspect;
out vec4 fragColor;
void main() {
  vec4 base = texture(uTarget, vUv);
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float splat = exp(-dot(p, p) / max(uRadius * uRadius, 0.00001));
  fragColor = vec4(base.xy + uForce * splat, 0.0, 1.0);
}
`;

const SPLAT_STATE_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform vec2 uPoint;
uniform float uAspect;
uniform float uRadius;
uniform float uRevealAmount;
uniform float uRippleImpulse;
uniform float uSplashAmount;
out vec4 fragColor;
void main() {
  vec4 base = texture(uTarget, vUv);
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float d2 = dot(p, p);
  float r2 = max(uRadius * uRadius, 0.00001);
  float core = exp(-d2 / r2);

  // Fill center solidly to 1.0 without partial ghost opacity inside the trail
  float splatMask = smoothstep(0.18, 0.52, core) * uRevealAmount;
  float nextReveal = clamp(max(base.r, splatMask), 0.0, 1.0);
  fragColor = vec4(nextReveal, 0.0, 0.0, clamp(max(base.a, core * uSplashAmount), 0.0, 1.0));
}
`;

const CURL_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
out vec4 fragColor;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(L) - abs(R));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;

  vec2 vel = texture(uVelocity, vUv).xy;
  vel += force * uDt;
  fragColor = vec4(clamp(vel, -60.0, 60.0), 0.0, 1.0);
}
`;

const DIVERGENCE_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  vec2 C = texture(uVelocity, vUv).xy;

  if (vUv.x - uTexelSize.x < 0.0) L = -C.x;
  if (vUv.x + uTexelSize.x > 1.0) R = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) T = -C.y;
  if (vUv.y - uTexelSize.y < 0.0) B = -C.y;

  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CLEAR_PRESSURE_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform float uValue;
out vec4 fragColor;
void main() {
  fragColor = vec4(texture(uPressure, vUv).x * uValue, 0.0, 0.0, 1.0);
}
`;

const PRESSURE_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture(uDivergence, vUv).x;
  float p = (L + R + B + T - div) * 0.25;
  fragColor = vec4(p, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUB_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel -= vec2(R - L, T - B) * 0.5;
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const ADVECT_VEL_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
out vec4 fragColor;
void main() {
  vec2 coord = clamp(vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize, 0.0, 1.0);
  vec2 res = texture(uVelocity, coord).xy * uDissipation;
  fragColor = vec4(res, 0.0, 1.0);
}
`;

const STEP_STATE_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uState;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uRevealDecay;
out vec4 fragColor;
void main() {
  vec2 vel = texture(uVelocity, vUv).xy;
  vec2 advUv = clamp(vUv - uDt * vel * uTexelSize * 0.75, 0.0, 1.0);

  vec4 c = texture(uState, advUv);
  vec4 l = texture(uState, clamp(advUv - vec2(uTexelSize.x, 0.0), 0.0, 1.0));
  vec4 r = texture(uState, clamp(advUv + vec2(uTexelSize.x, 0.0), 0.0, 1.0));
  vec4 u = texture(uState, clamp(advUv + vec2(0.0, uTexelSize.y), 0.0, 1.0));
  vec4 d = texture(uState, clamp(advUv - vec2(0.0, uTexelSize.y), 0.0, 1.0));

  // Smooth inward contraction + decay so solid edges close cleanly without ghost mixing
  float neighborMin = min(min(l.r, r.r), min(u.r, d.r));
  float diffused = mix(c.r, 0.25 * (l.r + r.r + u.r + d.r), 0.18);
  float eroded = mix(diffused, neighborMin, 0.08);
  float nextReveal = max(0.0, eroded * uRevealDecay - uDt * 0.34);

  fragColor = vec4(nextReveal, 0.0, 0.0, c.a * exp(-uDt * 2.5));
}
`;

const COMPOSITE_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImageB;
uniform sampler2D uOverlayB;
uniform float uHasOverlay;
uniform sampler2D uState;
uniform float uCanvasAspect;
uniform float uAspectB;
uniform vec2 uFocalB;
uniform float uZoomB;
out vec4 fragColor;

vec2 coverUv(vec2 uv, float imgAspect, float boxAspect, vec2 focal, float zoom) {
  float topY = 1.0 - uv.y;
  float scaleX = boxAspect < imgAspect ? boxAspect / imgAspect : 1.0;
  float scaleY = boxAspect > imgAspect ? imgAspect / boxAspect : 1.0;
  float spanX = scaleX / max(zoom, 1.0);
  float spanY = scaleY / max(zoom, 1.0);
  float u = (1.0 - spanX) * focal.x + uv.x * spanX;
  float v = (1.0 - spanY) * focal.y + topY * spanY;
  return vec2(u, 1.0 - v);
}

void main() {
  float revealRaw = texture(uState, vUv).r;
  // Crisp solid reveal mask: transparent outside wake (0), solid 100% Image B inside wake (1)
  float revealMask = smoothstep(0.46, 0.62, revealRaw);
  if (revealMask <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  vec2 uvB = clamp(coverUv(vUv, uAspectB, uCanvasAspect, uFocalB, uZoomB), 0.001, 0.999);
  vec3 colB = texture(uImageB, uvB).rgb;

  if (uHasOverlay > 0.5) {
    vec4 ovB = texture(uOverlayB, vUv);
    colB = colB * (1.0 - ovB.a) + ovB.rgb;
  }

  // Premultiplied alpha output so edges composite cleanly over Image A and red SAMARTH text
  fragColor = vec4(colB * revealMask, revealMask);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  fragSource: string,
  uniformNames: string[],
): GLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create WebGL program');

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Unknown program link error';
    gl.deleteProgram(program);
    throw new Error(info);
  }

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of uniformNames) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

function createFBO(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  internalFormat: number,
  format: number,
  type: number,
): FBO | null {
  const texture = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!texture || !fbo) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(fbo);
    return null;
  }

  return { texture, fbo, width, height };
}

function createDoubleFBO(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  internalFormat: number,
  format: number,
  type: number,
): DoubleFBO | null {
  const first = createFBO(gl, width, height, internalFormat, format, type);
  const second = createFBO(gl, width, height, internalFormat, format, type);
  if (!first || !second) {
    if (first) {
      gl.deleteTexture(first.texture);
      gl.deleteFramebuffer(first.fbo);
    }
    if (second) {
      gl.deleteTexture(second.texture);
      gl.deleteFramebuffer(second.fbo);
    }
    return null;
  }
  return {
    read: first,
    write: second,
    width,
    height,
    swap() {
      const tmp = this.read;
      this.read = this.write;
      this.write = tmp;
    },
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

export interface HeroWaterController {
  destroy: () => void;
  syncOverlay: (onlyIfActive?: boolean) => void;
}

/**
 * Mounts the interactive WebGL fluid-reveal engine onto `[data-hero-section]`.
 * Falls back cleanly to CSS crossfade if WebGL2/float FBOs are unsupported or
 * when `prefers-reduced-motion: reduce` is enabled.
 */
export function initHeroWaterReveal(
  heroSection: HTMLElement,
  canvas: HTMLCanvasElement,
  overrides: Partial<HeroWaterConfig> = {},
): HeroWaterController {
  const cfg: HeroWaterConfig = { ...HERO_WATER_CONFIG, ...overrides };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const enableCssFallback = () => {
    heroSection.classList.add('is-water-fallback');
    canvas.style.display = 'none';
  };

  if (reducedMotion.matches) {
    enableCssFallback();
    return {
      destroy: () => heroSection.classList.remove('is-water-fallback'),
      syncOverlay: () => {},
    };
  }

  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
  } catch {
    gl = null;
  }

  const hasFloatTarget = Boolean(
    gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')),
  );

  if (!gl || !hasFloatTarget) {
    enableCssFallback();
    return {
      destroy: () => heroSection.classList.remove('is-water-fallback'),
      syncOverlay: () => {},
    };
  }

  let destroyed = false;
  let rafId = 0;
  let idleTimer = 0;
  let isHeroVisible = true;
  let texturesReady = false;
  let activeEnergy = 0;
  let aspectB = 16 / 9;
  let lastTime = performance.now();
  let startTime = lastTime;

  const programs: GLProgram[] = [];
  const textures: WebGLTexture[] = [];
  const fbos: WebGLFramebuffer[] = [];
  let quadVao: WebGLVertexArrayObject | null = null;
  let quadVbo: WebGLBuffer | null = null;

  let texB: WebGLTexture | null = null;
  let texOverlayB: WebGLTexture | null = null;
  let hasOverlayTex = false;
  let overlayCanvas: HTMLCanvasElement | null = null;
  let overlayCtx: CanvasRenderingContext2D | null = null;
  let cssWidth = 1280;
  let cssHeight = 720;
  let currentDpr = 1;
  let velocity: DoubleFBO | null = null;
  let divergence: FBO | null = null;
  let curl: FBO | null = null;
  let pressure: DoubleFBO | null = null;
  let state: DoubleFBO | null = null;

  const deleteFbo = (f: FBO | null) => {
    if (!gl || !f) return;
    gl.deleteTexture(f.texture);
    gl.deleteFramebuffer(f.fbo);
  };
  const deleteDouble = (df: DoubleFBO | null) => {
    if (!df) return;
    deleteFbo(df.read);
    deleteFbo(df.write);
  };

  let pSplatVel: GLProgram;
  let pSplatState: GLProgram;
  let pCurl: GLProgram;
  let pVorticity: GLProgram;
  let pDivergence: GLProgram;
  let pClearPressure: GLProgram;
  let pPressure: GLProgram;
  let pGradientSub: GLProgram;
  let pAdvectVel: GLProgram;
  let pStepState: GLProgram;
  let pComposite: GLProgram;

  try {
    pSplatVel = createProgram(gl, SPLAT_VEL_SRC, ['uTarget', 'uPoint', 'uForce', 'uRadius', 'uAspect']);
    pSplatState = createProgram(gl, SPLAT_STATE_SRC, [
      'uTarget',
      'uPoint',
      'uAspect',
      'uRadius',
      'uRevealAmount',
      'uRippleImpulse',
      'uSplashAmount',
    ]);
    pCurl = createProgram(gl, CURL_SRC, ['uVelocity', 'uTexelSize']);
    pVorticity = createProgram(gl, VORTICITY_SRC, [
      'uVelocity',
      'uCurl',
      'uTexelSize',
      'uCurlStrength',
      'uDt',
    ]);
    pDivergence = createProgram(gl, DIVERGENCE_SRC, ['uVelocity', 'uTexelSize']);
    pClearPressure = createProgram(gl, CLEAR_PRESSURE_SRC, ['uPressure', 'uValue']);
    pPressure = createProgram(gl, PRESSURE_SRC, ['uPressure', 'uDivergence', 'uTexelSize']);
    pGradientSub = createProgram(gl, GRADIENT_SUB_SRC, ['uPressure', 'uVelocity', 'uTexelSize']);
    pAdvectVel = createProgram(gl, ADVECT_VEL_SRC, ['uVelocity', 'uTexelSize', 'uDt', 'uDissipation']);
    pStepState = createProgram(gl, STEP_STATE_SRC, [
      'uState',
      'uVelocity',
      'uTexelSize',
      'uDt',
      'uRevealDecay',
    ]);
    pComposite = createProgram(gl, COMPOSITE_SRC, [
      'uImageB',
      'uOverlayB',
      'uHasOverlay',
      'uState',
      'uCanvasAspect',
      'uAspectB',
      'uFocalB',
      'uZoomB',
    ]);
    programs.push(
      pSplatVel,
      pSplatState,
      pCurl,
      pVorticity,
      pDivergence,
      pClearPressure,
      pPressure,
      pGradientSub,
      pAdvectVel,
      pStepState,
      pComposite,
    );
  } catch {
    enableCssFallback();
    return {
      destroy: () => heroSection.classList.remove('is-water-fallback'),
      syncOverlay: () => {},
    };
  }

  // Fullscreen quad geometry
  quadVao = gl.createVertexArray();
  quadVbo = gl.createBuffer();
  gl.bindVertexArray(quadVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const blit = (target: FBO | null) => {
    if (!gl) return;
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.width, target.height);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.bindVertexArray(quadVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let simW = cfg.simResolution;
  let simH = Math.max(96, Math.round(cfg.simResolution * 0.6));
  let canvasAspect = 16 / 9;

  const initSimTargets = (): boolean => {
    if (!gl) return false;
    deleteDouble(velocity);
    deleteFbo(divergence);
    deleteFbo(curl);
    deleteDouble(pressure);
    deleteDouble(state);

    const rect = heroSection.getBoundingClientRect();
    const cssW = Math.max(rect.width, 320);
    const cssH = Math.max(rect.height, 420);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    cssWidth = cssW;
    cssHeight = cssH;
    currentDpr = dpr;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvasAspect = cssW / cssH;

    simW = cfg.simResolution;
    simH = Math.max(96, Math.round(cfg.simResolution / Math.max(canvasAspect, 0.45)));

    const fmt = gl.RGBA16F;
    const type = gl.HALF_FLOAT;
    velocity = createDoubleFBO(gl, simW, simH, fmt, gl.RGBA, type);
    divergence = createFBO(gl, simW, simH, fmt, gl.RGBA, type);
    curl = createFBO(gl, simW, simH, fmt, gl.RGBA, type);
    pressure = createDoubleFBO(gl, simW, simH, fmt, gl.RGBA, type);
    state = createDoubleFBO(gl, simW, simH, fmt, gl.RGBA, type);

    return Boolean(velocity && divergence && curl && pressure && state);
  };

  if (!initSimTargets()) {
    enableCssFallback();
    return {
      destroy: () => heroSection.classList.remove('is-water-fallback'),
      syncOverlay: () => {},
    };
  }

  const syncOverlay = (onlyIfActive = false) => {
    if (destroyed || !gl || !cfg.drawRevealOverlay) return;
    if (onlyIfActive && activeEnergy <= 0.0015 && !rafId) return;

    if (!overlayCanvas) {
      overlayCanvas = document.createElement('canvas');
      overlayCtx = overlayCanvas.getContext('2d');
    }
    if (!overlayCanvas || !overlayCtx) return;

    if (overlayCanvas.width !== canvas.width || overlayCanvas.height !== canvas.height) {
      overlayCanvas.width = canvas.width;
      overlayCanvas.height = canvas.height;
    }

    overlayCtx.setTransform(1, 0, 0, 1, 0, 0);
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    cfg.drawRevealOverlay(overlayCtx, cssWidth, cssHeight, currentDpr);

    if (!texOverlayB) {
      texOverlayB = gl.createTexture();
      if (!texOverlayB) return;
      gl.bindTexture(gl.TEXTURE_2D, texOverlayB);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures.push(texOverlayB);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, texOverlayB);
    }

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, overlayCanvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    hasOverlayTex = true;

    if (texturesReady && activeEnergy > 0.0015 && !rafId) {
      renderComposite((performance.now() - startTime) / 1000);
    }
  };

  const createImageTexture = (img: HTMLImageElement): WebGLTexture | null => {
    if (!gl) return null;
    const t = gl.createTexture();
    if (!t) return null;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.bindTexture(gl.TEXTURE_2D, null);
    textures.push(t);
    return t;
  };

  // Pointer & splash state
  let pointerX = 0.5;
  let pointerY = 0.5;
  let prevPointerX = 0.5;
  let prevPointerY = 0.5;
  let hasPointerHistory = false;
  let pointerMoved = false;
  let idleMode = false;
  let idleAngle = 0.35;

  const scheduleIdleStart = () => {
    window.clearTimeout(idleTimer);
    if (!cfg.idleRippleEnabled) return;
    idleTimer = window.setTimeout(() => {
      if (destroyed || !isHeroVisible || document.hidden) return;
      idleMode = true;
      startLoop();
    }, cfg.idleDelayMs);
  };

  const applySplat = (u: number, v: number, dx: number, dy: number, intensityScale = 1) => {
    if (!gl || !velocity || !state) return;

    const speed = Math.hypot(dx * canvasAspect, dy);
    const speedFactor = Math.min(2.4, Math.max(0.3, speed * 58)) * intensityScale;
    const dynamicRadius = cfg.cursorRadius * (0.85 + speedFactor * 0.25);

    // 1. Inject fluid velocity impulse
    gl.useProgram(pSplatVel.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pSplatVel.uniforms.uTarget, 0);
    gl.uniform2f(pSplatVel.uniforms.uPoint, u, v);
    gl.uniform2f(
      pSplatVel.uniforms.uForce,
      dx * cfg.velocityStrength * 52 * intensityScale,
      dy * cfg.velocityStrength * 52 * intensityScale,
    );
    gl.uniform1f(pSplatVel.uniforms.uRadius, dynamicRadius);
    gl.uniform1f(pSplatVel.uniforms.uAspect, canvasAspect);
    blit(velocity.write);
    velocity.swap();

    // 2. Inject water reveal dye + expanding ripple wave impulse + splash turbulence
    gl.useProgram(pSplatState.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.read.texture);
    gl.uniform1i(pSplatState.uniforms.uTarget, 0);
    gl.uniform2f(pSplatState.uniforms.uPoint, u, v);
    gl.uniform1f(pSplatState.uniforms.uAspect, canvasAspect);
    gl.uniform1f(pSplatState.uniforms.uRadius, dynamicRadius * 1.15);
    gl.uniform1f(pSplatState.uniforms.uRevealAmount, 1.0);
    gl.uniform1f(pSplatState.uniforms.uRippleImpulse, 0.0);
    gl.uniform1f(pSplatState.uniforms.uSplashAmount, Math.min(1.0, speedFactor * 0.45 * intensityScale));
    blit(state.write);
    state.swap();

    activeEnergy = Math.min(1.0, activeEnergy + 0.4 * intensityScale);
  };

  const renderComposite = (_elapsedSec: number) => {
    if (!gl || !texturesReady || !texB || !state) return;
    gl.useProgram(pComposite.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(pComposite.uniforms.uImageB, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.read.texture);
    gl.uniform1i(pComposite.uniforms.uState, 1);

    if (hasOverlayTex && texOverlayB) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texOverlayB);
      gl.uniform1i(pComposite.uniforms.uOverlayB, 2);
      gl.uniform1f(pComposite.uniforms.uHasOverlay, 1.0);
    } else {
      gl.uniform1f(pComposite.uniforms.uHasOverlay, 0.0);
    }

    gl.uniform1f(pComposite.uniforms.uCanvasAspect, canvasAspect);
    gl.uniform1f(pComposite.uniforms.uAspectB, aspectB);
    gl.uniform2f(pComposite.uniforms.uFocalB, cfg.imageBFocal[0], cfg.imageBFocal[1]);
    gl.uniform1f(pComposite.uniforms.uZoomB, cfg.imageBZoom);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(quadVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const stepFluid = (dt: number) => {
    if (!gl || !velocity || !divergence || !curl || !pressure || !state) return;

    const tx = 1 / simW;
    const ty = 1 / simH;

    // 1. Curl
    gl.useProgram(pCurl.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pCurl.uniforms.uVelocity, 0);
    gl.uniform2f(pCurl.uniforms.uTexelSize, tx, ty);
    blit(curl);

    // 2. Vorticity confinement for fluid eddies
    gl.useProgram(pVorticity.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pVorticity.uniforms.uVelocity, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, curl.texture);
    gl.uniform1i(pVorticity.uniforms.uCurl, 1);
    gl.uniform2f(pVorticity.uniforms.uTexelSize, tx, ty);
    gl.uniform1f(pVorticity.uniforms.uCurlStrength, 22.0);
    gl.uniform1f(pVorticity.uniforms.uDt, dt);
    blit(velocity.write);
    velocity.swap();

    // 3. Divergence
    gl.useProgram(pDivergence.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pDivergence.uniforms.uVelocity, 0);
    gl.uniform2f(pDivergence.uniforms.uTexelSize, tx, ty);
    blit(divergence);

    // 4. Clear pressure lightly & solve Jacobi pressure
    gl.useProgram(pClearPressure.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
    gl.uniform1i(pClearPressure.uniforms.uPressure, 0);
    gl.uniform1f(pClearPressure.uniforms.uValue, 0.8);
    blit(pressure.write);
    pressure.swap();

    gl.useProgram(pPressure.program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, divergence.texture);
    gl.uniform1i(pPressure.uniforms.uDivergence, 1);
    gl.uniform2f(pPressure.uniforms.uTexelSize, tx, ty);
    for (let i = 0; i < 12; i++) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
      gl.uniform1i(pPressure.uniforms.uPressure, 0);
      blit(pressure.write);
      pressure.swap();
    }

    // 5. Subtract pressure gradient from velocity
    gl.useProgram(pGradientSub.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
    gl.uniform1i(pGradientSub.uniforms.uPressure, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pGradientSub.uniforms.uVelocity, 1);
    gl.uniform2f(pGradientSub.uniforms.uTexelSize, tx, ty);
    blit(velocity.write);
    velocity.swap();

    // 6. Advect velocity
    gl.useProgram(pAdvectVel.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pAdvectVel.uniforms.uVelocity, 0);
    gl.uniform2f(pAdvectVel.uniforms.uTexelSize, tx, ty);
    gl.uniform1f(pAdvectVel.uniforms.uDt, dt);
    gl.uniform1f(pAdvectVel.uniforms.uDissipation, Math.exp(-dt * 1.9));
    blit(velocity.write);
    velocity.swap();

    // 7. Step reveal healing + shallow-water ripple rings
    const tau = Math.max(0.45, cfg.decayTimeSeconds * 0.44);
    const revealDecay = Math.exp(-dt / tau);

    gl.useProgram(pStepState.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.read.texture);
    gl.uniform1i(pStepState.uniforms.uState, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.uniform1i(pStepState.uniforms.uVelocity, 1);
    gl.uniform2f(pStepState.uniforms.uTexelSize, tx, ty);
    gl.uniform1f(pStepState.uniforms.uDt, dt);
    gl.uniform1f(pStepState.uniforms.uRevealDecay, revealDecay);
    blit(state.write);
    state.swap();
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (now: number) => {
    rafId = 0;
    if (destroyed || !isHeroVisible || document.hidden || !texturesReady) return;

    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (pointerMoved) {
      const dx = pointerX - prevPointerX;
      const dy = pointerY - prevPointerY;
      // Sub-step long fast pointer jumps so trails remain silky continuous wakes
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(6, Math.max(1, Math.ceil(dist / 0.018)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        applySplat(prevPointerX + dx * t, prevPointerY + dy * t, dx / steps, dy / steps, 1.0);
      }
      prevPointerX = pointerX;
      prevPointerY = pointerY;
      pointerMoved = false;
    } else if (idleMode && cfg.idleRippleEnabled) {
      idleAngle += dt * 0.68;
      const nextIdleX = 0.5 + Math.cos(idleAngle) * 0.19 + Math.sin(idleAngle * 1.7) * 0.05;
      const nextIdleY = 0.48 + Math.sin(idleAngle * 1.25) * 0.14;
      const ix = (nextIdleX - pointerX) * 0.45;
      const iy = (nextIdleY - pointerY) * 0.45;
      pointerX = nextIdleX;
      pointerY = nextIdleY;
      applySplat(pointerX, pointerY, ix, iy, 0.36);
    }

    stepFluid(dt);
    renderComposite((now - startTime) / 1000);

    // Decay energy tracker safely past configurable settling time before sleeping RAF
    activeEnergy *= Math.exp(-dt / Math.max(0.6, cfg.decayTimeSeconds * 0.65));
    if (activeEnergy > 0.0015 || (idleMode && cfg.idleRippleEnabled)) {
      rafId = requestAnimationFrame(tick);
    } else {
      activeEnergy = 0;
    }
  };

  const startLoop = () => {
    if (destroyed || !isHeroVisible || document.hidden || !texturesReady) return;
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const feedClientPosition = (clientX: number, clientY: number, isTouchOrClick = false) => {
    if (destroyed) return;
    const rect = heroSection.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const u = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    // Flip Y for GL texture coordinates (0 bottom -> 1 top)
    const v = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height));

    idleMode = false;
    scheduleIdleStart();

    if (!hasPointerHistory) {
      pointerX = u;
      pointerY = v;
      prevPointerX = u;
      prevPointerY = v;
      hasPointerHistory = true;
      // Inject crisp initial reveal on touch/hover entry
      applySplat(u, v, 0.002, 0.002, isTouchOrClick ? 1.0 : 0.85);
    } else {
      pointerX = u;
      pointerY = v;
      pointerMoved = true;
      if (isTouchOrClick) {
        applySplat(u, v, (u - prevPointerX) * 0.8 + 0.004, (v - prevPointerY) * 0.8 + 0.004, 0.95);
      }
    }

    startLoop();
  };

  const onPointerMove = (e: PointerEvent) => feedClientPosition(e.clientX, e.clientY, false);
  const onPointerDown = (e: PointerEvent) => feedClientPosition(e.clientX, e.clientY, true);
  const onPointerLeave = () => {
    hasPointerHistory = false;
    pointerMoved = false;
  };
  const onTouchMove = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (touch) feedClientPosition(touch.clientX, touch.clientY, false);
  };
  const onTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (touch) {
      hasPointerHistory = false;
      feedClientPosition(touch.clientX, touch.clientY, true);
    }
  };
  const onTouchEnd = () => {
    hasPointerHistory = false;
    pointerMoved = false;
  };

  heroSection.addEventListener('pointermove', onPointerMove, { passive: true });
  heroSection.addEventListener('pointerdown', onPointerDown, { passive: true });
  heroSection.addEventListener('pointerleave', onPointerLeave, { passive: true });
  heroSection.addEventListener('touchstart', onTouchStart, { passive: true });
  heroSection.addEventListener('touchmove', onTouchMove, { passive: true });
  heroSection.addEventListener('touchend', onTouchEnd, { passive: true });

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    } else if (isHeroVisible && texturesReady) {
      renderComposite((performance.now() - startTime) / 1000);
      if (activeEnergy > 0.0015 || idleMode) startLoop();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onReducedChange = (ev: MediaQueryListEvent) => {
    if (ev.matches) {
      stopLoop();
      window.clearTimeout(idleTimer);
      enableCssFallback();
    }
  };
  reducedMotion.addEventListener('change', onReducedChange);

  let resizeRaf = 0;
  const ro = new ResizeObserver(() => {
    if (destroyed) return;
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      if (destroyed) return;
      if (initSimTargets() && texturesReady) {
        activeEnergy = 0;
        syncOverlay(false);
        renderComposite((performance.now() - startTime) / 1000);
      }
    });
  });
  ro.observe(heroSection);

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isHeroVisible = Boolean(entry?.isIntersecting);
      if (!isHeroVisible) {
        stopLoop();
      } else if (texturesReady) {
        renderComposite((performance.now() - startTime) / 1000);
        if (activeEnergy > 0.0015 || idleMode) startLoop();
      }
    },
    { threshold: 0.01 },
  );
  io.observe(heroSection);

  // Load Image B texture cleanly and clear canvas (transparent over Image A + SAMARTH)
  loadImage(cfg.imageB)
    .then((imgB) => {
      if (destroyed || !gl) return;
      aspectB = (imgB.naturalWidth || 16) / (imgB.naturalHeight || 9);
      texB = createImageTexture(imgB);
      if (!texB) {
        enableCssFallback();
        return;
      }
      texturesReady = true;
      syncOverlay(false);
      renderComposite(0);
      canvas.style.opacity = '1';
      heroSection.classList.add('has-water-webgl');
      scheduleIdleStart();
    })
    .catch(() => {
      if (!destroyed) enableCssFallback();
    });

  return {
    syncOverlay,
    destroy() {
      destroyed = true;
      stopLoop();
      cancelAnimationFrame(resizeRaf);
      window.clearTimeout(idleTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotion.removeEventListener('change', onReducedChange);
      heroSection.removeEventListener('pointermove', onPointerMove);
      heroSection.removeEventListener('pointerdown', onPointerDown);
      heroSection.removeEventListener('pointerleave', onPointerLeave);
      heroSection.removeEventListener('touchstart', onTouchStart);
      heroSection.removeEventListener('touchmove', onTouchMove);
      heroSection.removeEventListener('touchend', onTouchEnd);

      heroSection.classList.remove('has-water-webgl', 'is-water-fallback');

      if (gl) {
        deleteDouble(velocity);
        deleteFbo(divergence);
        deleteFbo(curl);
        deleteDouble(pressure);
        deleteDouble(state);
        textures.forEach((t) => gl?.deleteTexture(t));
        fbos.forEach((f) => gl?.deleteFramebuffer(f));
        programs.forEach((p) => gl?.deleteProgram(p.program));
        if (quadVbo) gl.deleteBuffer(quadVbo);
        if (quadVao) gl.deleteVertexArray(quadVao);
      }
    },
  };
}
