// Vela UI · circular-gallery
// Framework-agnostic core: initCircularGallery(root, options) → { destroy, open, close, focus, next, prev }
// A curved, endlessly scrolling WebGL2 gallery: cards arc away from the centre, labels ride
// beneath them, the active card can open into a captioned frame.
// Ported from the ReactBits "Circular Gallery" (JS + CSS) without its Google-Fonts fetch:
// pass any CSS font shorthand via `font` instead. Zero dependencies.

const SEGMENTS_X = 32;
const SEGMENTS_Y = 24;
const WORLD_HEIGHT = 16.57;
const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

const VERTEX = `#version 300 es
in vec2 aPosition;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uAngle;
uniform float uPad;
uniform float uWave;
uniform float uWaveTime;
uniform float uFocal;
out vec2 vLocal;
void main() {
  vec2 local = aPosition * (uSize + 2.0 * uPad);
  vec2 unit = local / max(uSize, vec2(1.0));
  float z = uWave * (sin(unit.x * 4.0 + uWaveTime) + cos(unit.y * 2.0 + uWaveTime)) * 0.5;
  float depth = uFocal / max(uFocal - z, 1.0);
  float c = cos(uAngle);
  float s = sin(uAngle);
  vec2 turned = vec2(c * local.x - s * local.y, s * local.x + c * local.y);
  vLocal = local;
  gl_Position = vec4((uCenter + turned * depth) / (uResolution * 0.5), 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uSize;
uniform float uRadius;
uniform float uImageAspect;
uniform float uReady;
uniform vec3 uPlaceholder;
uniform float uGray;
uniform float uDim;
uniform float uAlpha;
uniform float uRing;
uniform vec3 uRingColor;
uniform float uRingWidth;
uniform float uRingGap;
uniform float uFade;
uniform float uShadow;
uniform float uBlur;
uniform vec2 uShadowOffset;
in vec2 vLocal;
out vec4 outColor;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

float edgeFade() {
  if (uFade <= 0.0) return 1.0;
  float u = gl_FragCoord.x / uResolution.x;
  return smoother(u / uFade) * smoother((1.0 - u) / uFade);
}

void main() {
  vec2 extent = uSize * 0.5;
  if (uShadow > 0.0) {
    float d = roundBox(vLocal - uShadowOffset, extent, uRadius);
    float a = uShadow * (1.0 - smoothstep(-uBlur, uBlur, d)) * uAlpha * edgeFade();
    outColor = vec4(0.0, 0.0, 0.0, a);
    return;
  }
  float d = roundBox(vLocal, extent, uRadius);
  float pixel = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
  float cover = clamp(0.5 - d / pixel, 0.0, 1.0);
  vec2 uv = vLocal / uSize + 0.5;
  float aspect = uSize.x / uSize.y;
  vec2 crop = aspect > uImageAspect ? vec2(1.0, uImageAspect / aspect) : vec2(aspect / uImageAspect, 1.0);
  vec3 image = texture(uTexture, (uv - 0.5) * crop + 0.5).rgb;
  vec3 color = mix(uPlaceholder, image, uReady);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(luma), uGray) * (1.0 - uDim);
  float body = cover * mix(0.08, 1.0, uReady);
  float band = abs(d - uRingGap - uRingWidth * 0.5) - uRingWidth * 0.5;
  float ring = clamp(0.5 - band / pixel, 0.0, 1.0) * uRing;
  vec4 card = vec4(color * body, body);
  vec4 outline = vec4(uRingColor * ring, ring);
  outColor = (card + outline * (1.0 - card.a)) * uAlpha * edgeFade();
}`;

const DEFAULTS = {
  items: [],
  bend: 3,
  textColor: 'var(--v-text)',
  borderRadius: 0.05,
  font: 'bold 30px ui-sans-serif, system-ui, sans-serif',
  scrollSpeed: 2,
  scrollEase: 0.05,
  itemSize: 1,
  itemAspect: 0.78,
  gap: 0.26,
  wave: 1,
  fadeEdges: 0.12,
  shadow: 0.25,
  grayscale: false,
  showTitles: true,
  snap: true,
  autoScroll: 0,
  openOnClick: true,
  intro: true,
  dpr: 0,
  label: '圆环画廊',
  closeLabel: '关闭',
  onItemClick: null,
  onActiveChange: null,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (value) => value * value * (3 - 2 * value);
const wrap = (value, length) => ((value % length) + length) % length;

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function readMs(el, name, fallback) {
  if (typeof window === 'undefined' || !window.getComputedStyle) return fallback;
  const n = parseFloat(window.getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function fontScale(font) {
  const match = String(font).match(/(\d+(?:\.\d+)?)px/);
  return match ? parseFloat(match[1]) / 30 : 1;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function link(gl) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i += 1) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
}

export function initCircularGallery(root, options = {}) {
  if (!root) return { destroy() {}, open() {}, close() {}, focus() {}, next() {}, prev() {} };
  if (root.__velaCircularGallery) root.__velaCircularGallery.destroy();

  const o = Object.assign({}, DEFAULTS, options);
  if (!Array.isArray(o.items)) o.items = [];
  let list = o.items.slice();
  let font = String(o.font || DEFAULTS.font);

  root.classList.add('v-arc');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', o.label);
  if (!root.hasAttribute('tabindex')) root.tabIndex = 0;
  root.style.color = o.textColor;

  const closeLabel = o.closeLabel || DEFAULTS.closeLabel;
  const itemName = (item, i) => item.text || item.alt || `图片 ${i + 1}`;
  root.innerHTML = `<canvas class="v-arc__canvas" aria-hidden="true"></canvas>
    <div class="v-arc__labels" aria-hidden="true"></div>
    <div class="v-arc__caption" aria-hidden="true"><p class="v-arc__caption-text"></p></div>
    <button type="button" class="v-arc__close" data-arc-close aria-label="${esc(closeLabel)}" tabindex="-1"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <ul class="v-arc__list" data-arc-list>${list
      .map(
        (item, i) =>
          `<li><button type="button" class="v-arc__item" data-arc-item="${i}" tabindex="${i === 0 ? 0 : -1}" aria-label="${esc(
            `${itemName(item, i)}，第 ${i + 1} 张，共 ${list.length} 张`,
          )}">${esc(itemName(item, i))}</button></li>`,
      )
      .join('')}</ul>
    <div class="v-arc__live" aria-live="polite"></div>`;

  const container = root;
  const canvas = root.querySelector('.v-arc__canvas');
  const labelLayer = root.querySelector('.v-arc__labels');
  const caption = root.querySelector('.v-arc__caption');
  const captionText = root.querySelector('.v-arc__caption-text');
  const closeBtn = root.querySelector('.v-arc__close');
  const buttonEls = Array.from(root.querySelectorAll('.v-arc__item'));
  const liveEl = root.querySelector('.v-arc__live');

  let activeIndex = 0;
  let openState = false;

  const paintActive = (index) => {
    if (!list.length) return;
    const idx = wrap(index, list.length);
    activeIndex = idx;
    buttonEls.forEach((btn, i) => {
      btn.tabIndex = i === idx ? 0 : -1;
      if (i === idx) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    const item = list[idx] || {};
    const desc = item.description ? String(item.description) : '';
    captionText.textContent = desc;
    captionText.style.display = desc ? '' : 'none';
    if (typeof o.onActiveChange === 'function') o.onActiveChange(idx, item);
  };

  const updateLive = () => {
    if (openState && activeIndex >= 0 && list[activeIndex]) {
      liveEl.textContent = `${itemName(list[activeIndex], activeIndex)} 已打开`;
    } else {
      liveEl.textContent = '';
    }
  };

  const setOpen = (flag) => {
    openState = Boolean(flag);
    closeBtn.tabIndex = openState ? 0 : -1;
    if (openState) closeBtn.setAttribute('data-visible', '');
    else closeBtn.removeAttribute('data-visible');
    caption.setAttribute('aria-hidden', openState ? 'false' : 'true');
    updateLive();
  };

  if (!list.length) {
    setOpen(false);
    const api = {
      destroy() {
        root.innerHTML = '';
        root.classList.remove('v-arc');
        root.removeAttribute('role');
        root.removeAttribute('aria-roledescription');
        root.removeAttribute('aria-label');
        root.style.removeProperty('color');
        if (root.__velaCircularGallery === api) delete root.__velaCircularGallery;
      },
      open() {}, close() {}, focus() {}, next() {}, prev() {}, setOptions() {},
    };
    root.__velaCircularGallery = api;
    return api;
  }

  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  const program = gl ? link(gl) : null;
  if (!gl || !program) {
    /* No WebGL2 → plain grid fallback so the gallery still works. */
    labelLayer.style.position = 'absolute';
    labelLayer.style.inset = '0';
    labelLayer.style.display = 'grid';
    labelLayer.style.gridTemplateColumns = 'repeat(auto-fill, minmax(140px, 1fr))';
    labelLayer.style.gap = 'var(--v-s-3)';
    labelLayer.style.padding = 'var(--v-s-4)';
    labelLayer.style.overflow = 'auto';
    labelLayer.style.pointerEvents = 'auto';
    labelLayer.innerHTML = list
      .map((item, i) => `<img src="${esc(item.image)}" alt="${esc(itemName(item, i))}" loading="lazy" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:var(--v-r-3)">`)
      .join('');
    canvas.remove();
    const api = {
      destroy() {
        root.innerHTML = '';
        root.classList.remove('v-arc');
        root.removeAttribute('role');
        root.removeAttribute('aria-roledescription');
        root.removeAttribute('aria-label');
        root.style.removeProperty('color');
        if (root.__velaCircularGallery === api) delete root.__velaCircularGallery;
      },
      open() {}, close() {}, focus() {}, next() {}, prev() {}, setOptions() {},
    };
    root.__velaCircularGallery = api;
    return api;
  }
  const u = program.uniforms;

  const vertices = [];
  for (let y = 0; y <= SEGMENTS_Y; y += 1) {
    for (let x = 0; x <= SEGMENTS_X; x += 1) vertices.push(x / SEGMENTS_X - 0.5, y / SEGMENTS_Y - 0.5);
  }
  const indices = [];
  for (let y = 0; y < SEGMENTS_Y; y += 1) {
    for (let x = 0; x < SEGMENTS_X; x += 1) {
      const a = y * (SEGMENTS_X + 1) + x;
      const b = a + 1;
      const c = a + SEGMENTS_X + 1;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();
  const cssColor = (value) => {
    const key = String(value == null ? '' : value).trim();
    if (!key) return getComputedStyle(root).color;
    if (key.startsWith('var(')) {
      const name = key.slice(4, -1).trim();
      const found = getComputedStyle(root).getPropertyValue(name).trim();
      return found || getComputedStyle(root).color;
    }
    return key;
  };
  const parse = (value) => {
    const key = String(value);
    if (colorCache.has(key)) return colorCache.get(key);
    let rgb = [1, 1, 1];
    if (probe) {
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = '#ffffff';
      probe.fillStyle = cssColor(key);
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      rgb = [r / 255, g / 255, b / 255];
    }
    colorCache.set(key, rgb);
    return rgb;
  };

  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReduced = () =>
    (reduceQuery && reduceQuery.matches) || document.documentElement.getAttribute('data-motion') === 'reduce';
  const snapDelay = readMs(root, '--v-dur-1', 120);
  const readyMs = readMs(root, '--v-dur-4', 620);
  const introMs = readMs(root, '--v-dur-morph', 1100);
  const smoothMs = readMs(root, '--v-dur-2', 220);

  const textures = new Map();
  const view = { width: 1, height: 1, ratio: 1 };
  const state = {
    scroll: 0,
    target: 0,
    velocity: 0,
    open: 0,
    openTarget: 0,
    intro: o.intro && !isReduced() ? 0 : 1,
    waveTime: 0,
    ring: 0,
    keyboard: false,
    hovered: null,
    hover: new Map(),
    focus: new Map(),
    drag: null,
    lastInput: 0,
    active: 0,
    spacing: 1,
  };
  let cards = [];
  let pool = [];
  let raf = 0;
  let last = 0;
  let visible = true;
  let snapTimer = 0;
  let typing = false;

  const textureFor = (url) => {
    const existing = textures.get(url);
    if (existing) return existing;
    const entry = { texture: null, aspect: 1, ready: 0, loaded: false };
    textures.set(url, entry);
    if (!url) return entry;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      if (!textures.has(url)) return;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (anisotropy) {
        const max = gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max));
      }
      entry.texture = texture;
      entry.aspect = image.naturalWidth / Math.max(1, image.naturalHeight);
      entry.loaded = true;
      wake();
    };
    image.src = url;
    return entry;
  };

  const measure = () => {
    const height = 0.6 * view.height * o.itemSize;
    const width = height * o.itemAspect;
    const scale = Math.min(1, (view.width * 0.82) / width);
    return { w: width * scale, h: height * scale, spacing: width * scale * (1 + o.gap) };
  };

  const arcOf = (x) => {
    if (!o.bend) return { y: 0, angle: 0 };
    const depth = (Math.abs(o.bend) * view.height) / WORLD_HEIGHT;
    const half = Math.max(view.width, view.height * 1.9) / 2;
    const radius = (half * half + depth * depth) / (2 * depth);
    const reach = Math.min(Math.abs(x), half, radius * 0.999);
    const arc = radius - Math.sqrt(radius * radius - reach * reach);
    const angle = Math.sign(x) * Math.asin(reach / radius);
    return o.bend > 0 ? { y: -arc, angle: -angle } : { y: arc, angle };
  };

  const captionSize = () => clamp(view.height * 0.045, 15, 22);

  const ensurePool = (spacing) => {
    const size = Math.ceil(view.width / Math.max(spacing, 1)) + 8;
    if (pool.length === size) return;
    labelLayer.replaceChildren();
    pool = Array.from({ length: size }, () => {
      const el = document.createElement('span');
      el.className = 'v-arc__label';
      el.style.opacity = '0';
      labelLayer.appendChild(el);
      return { el, slot: null, font: '', text: '' };
    });
  };

  const layout = () => {
    const count = list.length;
    const { w, h, spacing } = measure();
    state.spacing = spacing;
    const introEase = 1 - Math.pow(1 - state.intro, 3);
    const scroll = state.scroll + (1 - introEase) * spacing * 1.6;
    const margin = Math.max(20, Math.min(view.width, view.height) * 0.06);
    const baseLabel = h * 0.072 * fontScale(font);
    const openFrame = (item) => {
      const aspect = textureFor(item.image).aspect || w / h;
      const titleSpace = item.text && o.showTitles ? captionSize() * 2.4 : 0;
      const captionSpace = titleSpace + (item.description ? 52 : 0);
      const width = Math.min(view.width - margin * 2, (view.height - margin * 2 - captionSpace) * aspect);
      return { width, height: width / aspect, y: captionSpace / 2, titleSpace };
    };
    const activeFrame = openFrame(list[wrap(state.active, count)]);
    const spread = Math.max(0, activeFrame.width / 2 - w / 2);
    const activeX = state.active * spacing - scroll;
    const first = Math.floor((scroll - view.width / 2 - spacing * 2) / spacing);
    const lastSlot = Math.ceil((scroll + view.width / 2 + spacing * 2) / spacing);
    const next = [];
    let lead = null;
    for (let slot = first; slot <= lastSlot; slot += 1) {
      const index = wrap(slot, count);
      const item = list[index];
      const entry = textureFor(item.image);
      const focus = ease(state.focus.get(slot) || 0);
      let x = slot * spacing - scroll;
      x += Math.sign(x - activeX) * state.open * (1 - focus) * spread;
      const arc = arcOf(x);
      const frame = focus > 0 ? openFrame(item) : activeFrame;
      const order = Math.abs(slot * spacing - state.scroll) / spacing;
      const shown = ease(clamp(state.intro * 2.2 - order * 0.22, 0, 1));
      const hover = state.hover.get(slot) || 0;
      const lift = 1 + hover * 0.04 * (1 - focus);
      const card = {
        slot,
        index,
        item,
        entry,
        x: mix(x, 0, focus),
        y: mix(arc.y, frame.y, focus) - (1 - shown) * h * 0.18,
        angle: arc.angle * (1 - focus),
        w: mix(w, frame.width, focus) * lift,
        h: mix(h, frame.height, focus) * lift,
        radius: o.borderRadius * Math.min(w, h),
        alpha: shown * mix(1, 0.12, state.open * (1 - focus)),
        dim: state.open * (1 - focus) * 0.4,
        gray: o.grayscale ? 1 - Math.max(hover, focus, slot === state.active ? state.ring : 0) : 0,
        focus,
        labelAlpha: mix(1 - state.open, 1, focus),
        labelSize: mix(baseLabel, captionSize(), focus),
        frame,
      };
      if (!lead || focus > lead.focus) lead = card;
      next.push(card);
    }
    next.sort((a, b) => a.focus - b.focus || Math.abs(b.x) - Math.abs(a.x));
    cards = next;
    const frame = lead && lead.focus > 0 ? lead.frame : activeFrame;
    return { w, h, spacing, openH: frame.height, openY: frame.y, titleSpace: frame.titleSpace };
  };

  const draw = (metrics, reduce) => {
    const ratio = view.ratio;
    const speed = Math.min(Math.abs(state.velocity) / Math.max(metrics.spacing * 4, 1), 1);
    const wavePx = reduce ? 0 : o.wave * speed * view.height * 0.08 * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program.program);
    gl.bindVertexArray(vao);
    gl.uniform2f(u.uResolution, canvas.width, canvas.height);
    gl.uniform1f(u.uFocal, view.height * 1.207 * ratio);
    gl.uniform1f(u.uWaveTime, state.waveTime);
    gl.uniform1f(u.uFade, o.fadeEdges);
    gl.uniform3fv(u.uPlaceholder, parse(o.textColor));
    gl.uniform3fv(u.uRingColor, parse(o.textColor));
    gl.uniform1f(u.uRingWidth, 2 * ratio);
    gl.uniform1f(u.uRingGap, 5 * ratio);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uTexture, 0);
    const count = SEGMENTS_X * SEGMENTS_Y * 6;
    const blur = Math.max(10, metrics.h * 0.09) * ratio;
    const place = (card) => {
      gl.uniform2f(u.uCenter, card.x * ratio, card.y * ratio);
      gl.uniform2f(u.uSize, card.w * ratio, card.h * ratio);
      gl.uniform1f(u.uAngle, card.angle);
      gl.uniform1f(u.uRadius, Math.min(card.radius, card.w / 2, card.h / 2) * ratio);
      gl.uniform1f(u.uWave, wavePx * (1 - card.focus));
      gl.uniform1f(u.uAlpha, card.alpha);
    };
    if (o.shadow > 0) {
      gl.uniform1f(u.uShadow, o.shadow);
      gl.uniform1f(u.uBlur, blur);
      gl.uniform2f(u.uShadowOffset, 0, -blur * 0.45);
      gl.uniform1f(u.uPad, blur * 1.6);
      gl.bindTexture(gl.TEXTURE_2D, blank);
      cards.forEach((card) => {
        place(card);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      });
    }
    gl.uniform1f(u.uShadow, 0);
    gl.uniform1f(u.uPad, 10 * ratio);
    cards.forEach((card) => {
      place(card);
      const entry = card.entry;
      gl.bindTexture(gl.TEXTURE_2D, entry.texture || blank);
      gl.uniform1f(u.uImageAspect, entry.aspect);
      gl.uniform1f(u.uReady, entry.ready);
      gl.uniform1f(u.uGray, card.gray);
      gl.uniform1f(u.uDim, card.dim);
      gl.uniform1f(u.uRing, card.slot === state.active ? state.ring * (1 - card.focus) : 0);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    });
  };

  const placeLabels = (metrics) => {
    ensurePool(metrics.spacing);
    const used = new Set();
    const fade = (value) => {
      if (o.fadeEdges <= 0) return 1;
      const t = clamp(value / o.fadeEdges, 0, 1);
      return t * t * t * (t * (t * 6 - 15) + 10);
    };
    if (o.showTitles) {
      cards.forEach((card) => {
        if (!card.item.text) return;
        const entry = pool[wrap(card.slot, pool.length)];
        used.add(entry);
        if (entry.slot !== card.slot || entry.text !== card.item.text) {
          entry.slot = card.slot;
          entry.text = card.item.text;
          entry.el.textContent = card.item.text;
        }
        if (entry.font !== font) {
          entry.font = font;
          entry.el.style.font = font;
        }
        const size = card.labelSize;
        const offset = card.h / 2 + size * 1.1;
        const x = card.x + Math.sin(card.angle) * offset;
        const y = card.y - Math.cos(card.angle) * offset;
        const cssX = view.width / 2 + x;
        const cssY = view.height / 2 - y;
        const edge = fade(cssX / view.width) * fade(1 - cssX / view.width);
        entry.el.style.fontSize = `${size}px`;
        entry.el.style.color = o.textColor;
        entry.el.style.transform = `translate(${cssX}px, ${cssY}px) translate(-50%, -50%) rotate(${-card.angle}rad)`;
        entry.el.style.opacity = String(card.alpha * card.labelAlpha * mix(edge, 1, card.focus));
      });
    }
    pool.forEach((entry) => {
      if (used.has(entry)) return;
      if (entry.el.style.opacity !== '0') entry.el.style.opacity = '0';
    });
    const top = view.height / 2 - (metrics.openY - metrics.openH / 2) + metrics.titleSpace + 4;
    caption.style.transform = `translate(-50%, ${top}px)`;
    caption.style.opacity = String(ease(clamp((state.open - 0.5) / 0.5, 0, 1)));
    caption.style.color = o.textColor;
    if (caption.dataset.font !== font) {
      caption.dataset.font = font;
      caption.style.font = font;
      caption.style.fontWeight = '400';
    }
    caption.style.fontSize = `${captionSize() * 0.8}px`;
  };

  const nearest = () => Math.round(state.target / Math.max(state.spacing, 1));

  const setSlot = (slot, announce = true) => {
    state.target = slot * state.spacing;
    if (slot !== state.active) {
      state.active = slot;
      const index = wrap(slot, list.length);
      if (announce) paintActive(index);
      if (typeof o.onActiveChange === 'function') o.onActiveChange(index, list[index]);
    }
    wake();
  };

  const openSlot = (slot) => {
    setSlot(slot);
    state.openTarget = 1;
    setOpen(true);
    wake();
  };

  const close = () => {
    state.openTarget = 0;
    setOpen(false);
    wake();
  };

  const frame = () => {
    // performance.now() rather than the rAF timestamp: some webviews pass a
    // timestamp from another time origin, which would skew every delta.
    const now = performance.now();
    raf = 0;
    if (resizePending) {
      resizePending = false;
      applyResize();
    }
    if (!visible || document.hidden) return;
    const reduce = isReduced();
    const dt = last ? clamp((now - last) / 1000, 0.0005, 0.05) : 1 / 60;
    last = now;
    const idle = now - state.lastInput > 1800;
    const auto =
      o.autoScroll &&
      !reduce &&
      !state.drag &&
      state.open < 0.01 &&
      state.hovered === null &&
      !state.keyboard &&
      idle;
    if (auto) state.target += o.autoScroll * state.spacing * 0.25 * dt;
    const follow = reduce ? 1 : 1 - Math.pow(1 - o.scrollEase, dt * 60);
    const before = state.scroll;
    state.scroll += (state.target - state.scroll) * follow;
    if (Math.abs(state.target - state.scroll) < 0.05) state.scroll = state.target;
    const velocity = (state.scroll - before) / dt;
    state.velocity += (velocity - state.velocity) * (1 - Math.exp(-dt / (smoothMs * 0.00036)));
    if (Math.abs(state.velocity) < 0.5) state.velocity = 0;
    state.waveTime += dt * 2.4;
    const openFollow = reduce ? 1 : 1 - Math.exp(-dt / (smoothMs * 0.00064));
    state.open += (state.openTarget - state.open) * openFollow;
    if (Math.abs(state.openTarget - state.open) < 0.001) state.open = state.openTarget;
    state.ring += ((state.keyboard ? 1 : 0) - state.ring) * (1 - Math.exp(-dt / (snapDelay * 0.00085)));
    if (Math.abs((state.keyboard ? 1 : 0) - state.ring) < 0.002) state.ring = state.keyboard ? 1 : 0;
    if (state.intro < 1) state.intro = Math.min(1, state.intro + dt / (introMs / 1000));
    let settling = false;
    state.hover.forEach((value, slot) => {
      const goal = slot === state.hovered ? 1 : 0;
      const nextValue = value + (goal - value) * (1 - Math.exp(-dt / (snapDelay / 1000)));
      if (Math.abs(goal - nextValue) < 0.002) {
        if (goal === 0) state.hover.delete(slot);
        else state.hover.set(slot, 1);
      } else {
        state.hover.set(slot, nextValue);
        settling = true;
      }
    });
    if (state.openTarget > 0 && !state.focus.has(state.active)) state.focus.set(state.active, 0);
    state.focus.forEach((value, slot) => {
      const goal = state.openTarget > 0 && slot === state.active ? 1 : 0;
      const nextValue = reduce ? goal : value + (goal - value) * (1 - Math.exp(-dt / (smoothMs * 0.00073)));
      if (Math.abs(goal - nextValue) < 0.001) {
        if (goal === 0) state.focus.delete(slot);
        else state.focus.set(slot, 1);
      } else {
        state.focus.set(slot, nextValue);
        settling = true;
      }
    });
    textures.forEach((entry) => {
      if (!entry.loaded || entry.ready >= 1) return;
      entry.ready = reduce ? 1 : Math.min(1, entry.ready + dt / (readyMs / 1000));
      settling = true;
    });
    const slot = auto ? Math.round(state.scroll / Math.max(state.spacing, 1)) : nearest();
    if (slot !== state.active && !state.drag) {
      state.active = slot;
      const index = wrap(slot, list.length);
      paintActive(index);
      if (typeof o.onActiveChange === 'function') o.onActiveChange(index, list[index]);
    }
    const metrics = layout();
    draw(metrics, reduce);
    placeLabels(metrics);
    const moving =
      (o.autoScroll && !reduce) ||
      state.scroll !== state.target ||
      state.velocity !== 0 ||
      state.open !== state.openTarget ||
      state.intro < 1 ||
      (state.ring !== 0 && state.ring !== 1) ||
      settling;
    if (moving) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  function wake() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  let resizePending = false;
  const applyResize = () => {
    view.width = Math.max(1, container.clientWidth);
    view.height = Math.max(1, container.clientHeight);
    view.ratio = Math.min(o.dpr || window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(view.width * view.ratio));
    canvas.height = Math.max(1, Math.round(view.height * view.ratio));
    const before = state.spacing;
    const { spacing } = measure();
    if (before > 1 && spacing !== before) {
      state.scroll = (state.scroll / before) * spacing;
      state.target = (state.target / before) * spacing;
    }
    state.spacing = spacing;
  };

  const resize = () => {
    resizePending = true;
    wake();
  };

  const point = (event) => {
    const rect = container.getBoundingClientRect();
    return { x: event.clientX - rect.left - rect.width / 2, y: rect.height / 2 - (event.clientY - rect.top) };
  };

  const hit = ({ x, y }) => {
    for (let i = cards.length - 1; i >= 0; i -= 1) {
      const card = cards[i];
      if (card.alpha < 0.05) continue;
      const dx = x - card.x;
      const dy = y - card.y;
      const c = Math.cos(-card.angle);
      const s = Math.sin(-card.angle);
      const lx = c * dx - s * dy;
      const ly = s * dx + c * dy;
      if (Math.abs(lx) <= card.w / 2 && Math.abs(ly) <= card.h / 2) return card;
    }
    return null;
  };

  const setPointer = (card) => {
    const slot = card ? card.slot : null;
    if (slot !== state.hovered) {
      state.hovered = slot;
      if (slot !== null && !state.hover.has(slot)) state.hover.set(slot, 0);
      wake();
    }
    if (card) container.setAttribute('data-pointer', '');
    else container.removeAttribute('data-pointer');
  };

  const snapNow = () => {
    if (!o.snap && state.open < 0.5) return;
    setSlot(nearest());
  };

  const onPointerDown = (event) => {
    if (event.button !== 0 || (event.target.closest && event.target.closest('[data-arc-close]'))) return;
    const p = point(event);
    state.drag = { id: event.pointerId, x0: event.clientX, y0: event.clientY, start: state.target, moved: false, samples: [], p };
    state.lastInput = performance.now();
    wake();
  };

  const onPointerMove = (event) => {
    const drag = state.drag;
    if (drag && drag.id === event.pointerId) {
      const dx = event.clientX - drag.x0;
      const dy = event.clientY - drag.y0;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        if (Math.abs(dy) > Math.abs(dx) && event.pointerType !== 'mouse') {
          state.drag = null;
          return;
        }
        drag.moved = true;
        if (container.setPointerCapture) container.setPointerCapture(event.pointerId);
        container.setAttribute('data-dragging', '');
        setPointer(null);
      }
      if (drag.moved) {
        state.target = drag.start - dx * (o.scrollSpeed / 2);
        drag.samples.push({ x: event.clientX, t: performance.now() });
        if (drag.samples.length > 6) drag.samples.shift();
        state.lastInput = performance.now();
        wake();
      }
      return;
    }
    if (event.pointerType === 'mouse') setPointer(hit(point(event)));
  };

  const onPointerUp = (event) => {
    const drag = state.drag;
    if (!drag || drag.id !== event.pointerId) return;
    state.drag = null;
    container.removeAttribute('data-dragging');
    if (container.hasPointerCapture && container.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
    if (drag.moved) {
      const samples = drag.samples;
      if (samples.length > 1) {
        const a = samples[0];
        const b = samples[samples.length - 1];
        const span = Math.max(b.t - a.t, 16);
        const speed = ((b.x - a.x) / span) * 1000;
        state.target -= speed * 0.18 * (o.scrollSpeed / 2);
      }
      snapNow();
      return;
    }
    const card = hit(drag.p);
    if (!card) {
      if (state.open > 0.5) close();
      return;
    }
    if (typeof o.onItemClick === 'function') o.onItemClick(card.item, card.index);
    if (!o.openOnClick) {
      setSlot(card.slot);
      return;
    }
    if (state.open > 0.5 && card.slot === state.active) close();
    else openSlot(card.slot);
  };

  const onPointerCancel = (event) => {
    if (state.drag && state.drag.id === event.pointerId) {
      state.drag = null;
      container.removeAttribute('data-dragging');
      snapNow();
    }
  };

  const onPointerLeave = () => {
    setPointer(null);
  };

  const onWheel = (event) => {
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view.height : 1;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    state.target += delta * unit * (o.scrollSpeed / 2);
    state.lastInput = performance.now();
    clearTimeout(snapTimer);
    snapTimer = setTimeout(snapNow, snapDelay);
    wake();
  };

  const onKeyDown = (event) => {
    const step = STEPS[event.key];
    state.lastInput = performance.now();
    if (step) {
      event.preventDefault();
      if (container.contains(document.activeElement) && document.activeElement !== container) state.keyboard = true;
      setSlot(nearest() + step);
      const index = wrap(state.active, list.length);
      if (container.contains(document.activeElement)) buttonEls[index].focus({ preventScroll: true });
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const base = nearest() - wrap(nearest(), list.length);
      setSlot(event.key === 'Home' ? base : base + list.length - 1);
      return;
    }
    if (event.key === 'Escape' && state.openTarget > 0) {
      event.preventDefault();
      close();
    }
  };

  const onFocusIn = (event) => {
    if (!event.target.closest || !event.target.closest('[data-arc-list]')) return;
    state.keyboard = typing || event.target.matches(':focus-visible');
    wake();
  };

  const onAnyKey = (event) => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) typing = true;
  };

  const onAnyPointer = () => {
    typing = false;
  };

  const onFocusOut = (event) => {
    if (container.contains(event.relatedTarget)) return;
    state.keyboard = false;
    wake();
  };

  const onVisibility = () => {
    last = 0;
    wake();
  };

  const slotFor = (index) => {
    const count = list.length;
    const slot = nearest();
    const base = slot - wrap(slot, count) + index;
    return [base - count, base, base + count].reduce((best, value) =>
      Math.abs(value - slot) < Math.abs(best - slot) ? value : best,
    );
  };

  buttonEls.forEach((btn, i) => {
    btn.addEventListener('focus', () => setSlot(slotFor(i), false));
    btn.addEventListener('click', () => openSlot(slotFor(i)));
  });
  closeBtn.addEventListener('click', close);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const intersection = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) {
      last = 0;
      wake();
    }
  });
  intersection.observe(container);
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointercancel', onPointerCancel);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('wheel', onWheel, { passive: false });
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusin', onFocusIn);
  container.addEventListener('focusout', onFocusOut);
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('keydown', onAnyKey, true);
  document.addEventListener('pointerdown', onAnyPointer, true);

  list.forEach((item) => textureFor(item.image));
  paintActive(0);
  setOpen(false);
  resize();

  const api = {
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(snapTimer);
      resizeObserver.disconnect();
      intersection.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerCancel);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('keydown', onKeyDown);
      container.removeEventListener('focusin', onFocusIn);
      container.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('keydown', onAnyKey, true);
      document.removeEventListener('pointerdown', onAnyPointer, true);
      labelLayer.replaceChildren();
      textures.forEach((entry) => {
        if (entry.texture) gl.deleteTexture(entry.texture);
      });
      gl.deleteTexture(blank);
      gl.deleteProgram(program.program);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteVertexArray(vao);
      if (!canvas.isConnected) {
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
      root.innerHTML = '';
      root.classList.remove('v-arc');
      container.removeAttribute('data-pointer');
      container.removeAttribute('data-dragging');
      root.removeAttribute('role');
      root.removeAttribute('aria-roledescription');
      root.removeAttribute('aria-label');
      root.style.removeProperty('color');
      if (root.__velaCircularGallery === api) delete root.__velaCircularGallery;
    },
    open(index) {
      openSlot(slotFor(clamp(Math.round(index) || 0, 0, list.length - 1)));
    },
    close,
    focus(index) {
      setSlot(slotFor(clamp(Math.round(index) || 0, 0, list.length - 1)), false);
    },
    next() {
      setSlot(nearest() + 1);
    },
    prev() {
      setSlot(nearest() - 1);
    },
    setOptions(next = {}) {
      const previousFont = font;
      Object.assign(o, next);
      if (typeof next.font === 'string') font = next.font;
      else font = previousFont;
      root.setAttribute('aria-label', o.label);
      root.style.color = o.textColor;
      wake();
    },
  };
  root.__velaCircularGallery = api;
  return api;
}
