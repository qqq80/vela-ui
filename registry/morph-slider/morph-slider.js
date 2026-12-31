// Vela UI · morph-slider
// Framework-agnostic core: initMorphSlider(root, options) → { destroy, setOptions, next, prev, goTo }
// A full-screen shader slider that melts / ripples / shears / swirls into the next image.
// Ported from the ReactBits "Morph Slider": the upstream build used ogl + gsap, this core
// talks to WebGL directly and runs its own rAF tweens. Zero dependencies.

const TRANSITIONS = { melt: 0, ripple: 1, shear: 2, swirl: 3 };

const DEFAULTS = {
  items: [],
  startIndex: 0,
  transition: 'melt',
  duration: 0, // 0 = follow the --v-dur-morph token
  ease: 'power2.inOut',
  intensity: 0.55,
  scale: 2.4,
  aberration: 0.35,
  drift: 0.4,
  autoplay: false,
  autoplayDelay: 4,
  loop: true,
  radius: 16,
  overlayColor: '#000000',
  showCaptions: true,
  showControls: true,
  showIndicators: true,
  label: '变形滑块',
  slidesLabel: '选择幻灯片',
  prevLabel: '上一张',
  nextLabel: '下一张',
  onIndexChange: null,
};

const VERTEX = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `
precision highp float;

uniform sampler2D tCurrent;
uniform sampler2D tNext;
uniform vec2 uResolution;
uniform vec2 uCurrentSize;
uniform vec2 uNextSize;
uniform float uProgress;
uniform float uDir;
uniform int uMode;
uniform float uIntensity;
uniform float uScale;
uniform float uAberration;
uniform float uDrift;
uniform float uTime;
uniform float uReduce;
uniform vec2 uPointer;
uniform vec3 uOverlay;

varying vec2 vUv;

const float PI = 3.14159265359;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec2 coverUV(vec2 uv, vec2 res, vec2 img) {
  float rA = res.x / max(res.y, 1.0);
  float iA = img.x / max(img.y, 1.0);
  vec2 s = vec2(1.0);
  float ratio = rA / max(iA, 0.0001);
  if (ratio > 1.0) {
    s.y = 1.0 / ratio;
  } else {
    s.x = ratio;
  }
  return (uv - 0.5) * s + 0.5;
}

void main() {
  float p = clamp(uProgress, 0.0, 1.0);
  float env = sin(p * PI);

  vec2 uv = vUv;

  uv += vec2(sin(uTime * 0.25 + uv.y * 4.0), cos(uTime * 0.22 + uv.x * 4.0)) * uDrift * 0.008;
  uv = (uv - 0.5) * (1.0 - uDrift * 0.02 * sin(uTime * 0.4)) + 0.5;

  vec2 uvC = uv;
  vec2 uvN = uv;
  float m = smoothstep(0.0, 1.0, p);

  if (uReduce < 0.5) {
    if (uMode == 3) {
      vec2 c = uv - 0.5;
      float r = length(c);
      float ang = env * uIntensity * 3.5 * (1.0 - r);
      uvC = rot(ang) * c + 0.5;
      uvN = rot(-ang) * c + 0.5;
      m = smoothstep(0.0, 1.0, p);
    } else if (uMode == 1) {
      float d = distance(uv, uPointer);
      float ring = p * 1.6;
      float wave = sin((d - ring) * 30.0) * env;
      vec2 dir = normalize(uv - uPointer + 1e-4);
      vec2 disp = dir * wave * uIntensity * 0.25;
      uvC = uv + disp;
      uvN = uv + disp * 0.6;
      m = 1.0 - smoothstep(ring - 0.03, ring + 0.03, d);
    } else if (uMode == 2) {
      float slices = 14.0;
      float row = floor(uv.y * slices);
      float rnd = hash11(row);
      vec2 disp = vec2((rnd - 0.5) * env * uIntensity * 0.6, 0.0);
      uvC = uv + disp;
      uvN = uv + disp;
      float localX = uDir > 0.0 ? uv.x : 1.0 - uv.x;
      float th = p * 1.5 - 0.25 + (rnd - 0.5) * 0.25;
      m = 1.0 - smoothstep(th - 0.06, th + 0.06, localX);
    } else {
      float nn = fbm(uv * uScale + uTime * 0.03);
      float warp = fbm(uv * uScale * 1.7 - uTime * 0.02);
      vec2 g = vec2(nn, warp) - 0.5;
      uvC = uv + g * uIntensity * 0.5 * p;
      uvN = uv - g * uIntensity * 0.5 * (1.0 - p);
      m = smoothstep(nn - 0.15, nn + 0.15, p);
    }
  }

  vec2 sC = coverUV(uvC, uResolution, uCurrentSize);
  vec2 sN = coverUV(uvN, uResolution, uNextSize);

  float ca = uReduce < 0.5 ? uAberration * env * 0.03 : 0.0;

  vec3 colC = vec3(
    texture2D(tCurrent, sC + vec2(ca, 0.0)).r,
    texture2D(tCurrent, sC).g,
    texture2D(tCurrent, sC - vec2(ca, 0.0)).b
  );
  vec3 colN = vec3(
    texture2D(tNext, sN + vec2(ca, 0.0)).r,
    texture2D(tNext, sN).g,
    texture2D(tNext, sN - vec2(ca, 0.0)).b
  );

  vec3 col = mix(colC, colN, m);

  float vig = smoothstep(1.25, 0.25, length(uv - 0.5));
  col = mix(col, uOverlay, (1.0 - vig) * 0.28);

  gl_FragColor = vec4(col, 1.0);
}
`;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const wrapIndex = (i, n) => ((i % n) + n) % n;

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function readMs(el, name, fallback) {
  if (typeof window === 'undefined' || !window.getComputedStyle) return fallback;
  const n = parseFloat(window.getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function makeEase(name) {
  const m = /^power(\d)\.(in|out|inOut)$/.exec(String(name || 'power2.inOut'));
  const p = m ? Number(m[1]) : 2;
  const kind = m ? m[2] : 'inOut';
  if (kind === 'in') return (t) => Math.pow(t, p);
  if (kind === 'out') return (t) => 1 - Math.pow(1 - t, p);
  return (t) => (t < 0.5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 - 2 * t, p) / 2);
}

function parseColor(root, value) {
  const probe = document.createElement('canvas').getContext('2d');
  let rgb = [0, 0, 0];
  if (!probe) return rgb;
  let key = String(value == null ? '' : value).trim();
  if (!key) key = '#000000';
  if (key.startsWith('var(')) {
    const name = key.slice(4, -1).trim();
    key = getComputedStyle(root).getPropertyValue(name).trim() || '#000000';
  }
  /* Resolve any CSS colour to rgb via a 1×1 probe (same trick as the circular gallery). */
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000000';
  probe.fillStyle = key;
  probe.fillRect(0, 0, 1, 1);
  const data = probe.getImageData(0, 0, 1, 1).data;
  rgb = [data[0] / 255, data[1] / 255, data[2] / 255];
  return rgb;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function initMorphSlider(root, options = {}) {
  if (!root) return { destroy() {}, setOptions() {}, next() {}, prev() {}, goTo() {} };
  if (root.__velaMorphSlider) root.__velaMorphSlider.destroy();

  const o = Object.assign({}, DEFAULTS, options);
  if (!Array.isArray(o.items)) o.items = [];
  if (o.items != null && !Array.isArray(o.items)) o.items = [];
  let items = (o.items || []).map((it) => (typeof it === 'string' ? { image: it } : it || {}));
  let count = items.length;
  let index = count ? clamp(Math.round(o.startIndex) || 0, 0, count - 1) : 0;

  const hasCaption = items.some((it) => it.caption);
  const showCaptions = Boolean(o.showCaptions && hasCaption);
  const showControls = Boolean(o.showControls && count > 1);
  const showIndicators = Boolean(o.showIndicators && count > 1);
  const label = String(o.label || DEFAULTS.label);

  root.classList.add('v-morph');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', label);
  root.style.borderRadius = `${Number(o.radius) || 0}px`;

  const chevron = (d) =>
    `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const captionsHtml = showCaptions
    ? `<div class="v-morph__caption" aria-live="polite">${items
        .map((it, i) =>
          it.caption
            ? `<span class="v-morph__caption-text${i === index ? ' is-active' : ''}"${i === index ? '' : ' aria-hidden="true"'}>${esc(it.caption)}</span>`
            : '',
        )
        .join('')}</div>`
    : '';
  const controlsHtml = showControls
    ? `<div class="v-morph__controls"><button type="button" class="v-morph__btn v-morph__btn--prev" aria-label="${esc(o.prevLabel)}">${chevron(
        'M15 5l-7 7 7 7',
      )}</button><button type="button" class="v-morph__btn v-morph__btn--next" aria-label="${esc(o.nextLabel)}">${chevron('M9 5l7 7-7 7')}</button></div>`
    : '';
  const dotsHtml = showIndicators
    ? `<div class="v-morph__dots" role="group" aria-label="${esc(o.slidesLabel)}">${items
        .map(
          (_, i) =>
            `<button type="button" aria-current="${i === index ? 'true' : 'false'}" aria-label="第 ${i + 1} 张" class="v-morph__dot${
              i === index ? ' is-active' : ''
            }" data-dot="${i}"></button>`,
        )
        .join('')}</div>`
    : '';

  root.innerHTML = `<div class="v-morph__stage" role="group" aria-roledescription="carousel" aria-label="${esc(label)}" tabindex="0"></div>${captionsHtml}${controlsHtml}${dotsHtml}`;
  const stage = root.querySelector('.v-morph__stage');
  const captionEl = root.querySelector('.v-morph__caption');
  const captionEls = Array.from(root.querySelectorAll('.v-morph__caption-text'));
  const prevBtn = root.querySelector('.v-morph__btn--prev');
  const nextBtn = root.querySelector('.v-morph__btn--next');
  const dotEls = Array.from(root.querySelectorAll('.v-morph__dot'));

  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReduced = () =>
    (reduceQuery && reduceQuery.matches) || document.documentElement.getAttribute('data-motion') === 'reduce';
  const durToken = readMs(root, '--v-dur-morph', 1100);
  const durMs = o.duration > 0 ? Number(o.duration) * 1000 : durToken;

  const canvas = document.createElement('canvas');
  canvas.className = 'v-morph__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true });

  if (!gl) {
    /* No WebGL → plain image list fallback, controls stay inert. */
    stage.style.cursor = 'default';
    const list = document.createElement('ul');
    list.className = 'v-morph__fallback';
    list.innerHTML = items.map((it) => `<li><img src="${esc(it.image)}" alt="${esc(it.alt || it.caption || '')}" loading="lazy"></li>`).join('');
    stage.appendChild(list);
    canvas.remove();
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    const api = {
      destroy() {
        root.classList.remove('v-morph');
        root.innerHTML = '';
        root.removeAttribute('role');
        root.removeAttribute('aria-roledescription');
        root.removeAttribute('aria-label');
        root.style.removeProperty('border-radius');
        if (root.__velaMorphSlider === api) delete root.__velaMorphSlider;
      },
      setOptions(next = {}) {
        Object.assign(o, next);
      },
      next() {},
      prev() {},
      goTo() {},
    };
    root.__velaMorphSlider = api;
    return api;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    root.innerHTML = '';
    root.classList.remove('v-morph');
    return { destroy() {}, setOptions() {}, next() {}, prev() {}, goTo() {} };
  }
  gl.useProgram(program);

  const U = {};
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < uniformCount; i += 1) {
    const info = gl.getActiveUniform(program, i);
    if (info) U[info.name] = gl.getUniformLocation(program, info.name);
  }

  /* One quad (two triangles) with positions + uvs; the fragment shader does the rest. */
  const quad = new Float32Array([-1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, 1, 1, 1, 1]);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
  const aPosition = gl.getAttribLocation(program, 'position');
  const aUv = gl.getAttribLocation(program, 'uv');
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.clearColor(0.05, 0.05, 0.06, 1);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);

  const makePlaceholder = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const size = 4;
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i += 1) {
      data[i * 4] = 24;
      data[i * 4 + 1] = 24;
      data[i * 4 + 2] = 28;
      data[i * 4 + 3] = 255;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return tex;
  };

  const textures = [];
  const sizes = [];
  for (let i = 0; i < Math.max(1, count); i += 1) {
    textures.push(makePlaceholder());
    sizes.push([1, 1]);
  }
  let request = 0;
  let alive = true;

  const loadTextures = () => {
    const token = ++request;
    items.forEach((item, i) => {
      if (!item.image) return;
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.decoding = 'async';
      image.onload = () => {
        if (!alive || token !== request) return;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        const old = textures[i];
        textures[i] = tex;
        if (old) gl.deleteTexture(old);
        sizes[i] = [image.naturalWidth || 1, image.naturalHeight || 1];
        if (i === index) {
          gl.useProgram(program);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[index]);
          gl.uniform1i(U.tCurrent, 0);
          gl.uniform2f(U.uCurrentSize, sizes[index][0], sizes[index][1]);
          if (!animating && !dragging) {
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, textures[index]);
            gl.uniform1i(U.tNext, 1);
            gl.uniform2f(U.uNextSize, sizes[index][0], sizes[index][1]);
          }
        }
        needsRender = true;
        wake();
      };
      image.onerror = () => {};
      image.src = item.image;
    });
  };

  /* ---------- engine state ---------- */
  let current = index;
  let shownIndex = index;
  let animating = false;
  let dragging = false;
  let dragDir = 0;
  let progress = 0;
  let dir = 1;
  let time = 0;
  let raf = 0;
  let last = 0;
  let needsRender = true;
  let hovered = false;
  let autoTimer = 0;
  let tween = null;
  const pointer = [0.5, 0.5];

  const maxDpr = 2;
  const syncOptions = () => {
    gl.useProgram(program);
    gl.uniform1i(U.uMode, TRANSITIONS[o.transition] == null ? 0 : TRANSITIONS[o.transition]);
    gl.uniform1f(U.uIntensity, Number(o.intensity));
    gl.uniform1f(U.uScale, Number(o.scale));
    gl.uniform1f(U.uAberration, Number(o.aberration));
    gl.uniform1f(U.uDrift, Number(o.drift));
    const rgb = parseColor(root, o.overlayColor || '#000000');
    gl.uniform3f(U.uOverlay, rgb[0], rgb[1], rgb[2]);
    gl.uniform1f(U.uReduce, isReduced() ? 1 : 0);
    gl.uniform2f(U.uPointer, pointer[0], pointer[1]);
  };

  const render = () => {
    needsRender = false;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform2f(U.uResolution, canvas.width, canvas.height);
    gl.uniform1f(U.uProgress, progress);
    gl.uniform1f(U.uDir, dir);
    gl.uniform1f(U.uTime, time);
    gl.uniform2f(U.uPointer, pointer[0], pointer[1]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[current]);
    gl.uniform1i(U.tCurrent, 0);
    const nextIndex = wrapIndex(current + dir, Math.max(1, count));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[nextIndex]);
    gl.uniform1i(U.tNext, 1);
    gl.uniform2f(U.uCurrentSize, sizes[current][0], sizes[current][1]);
    gl.uniform2f(U.uNextSize, sizes[nextIndex][0], sizes[nextIndex][1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const frame = () => {
    // performance.now() rather than the rAF timestamp: some webviews pass a
    // timestamp from another time origin, which would freeze the tween.
    const now = performance.now();
    raf = 0;
    if (!alive) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    if (tween) {
      const t = clamp((now - tween.start) / tween.dur, 0, 1);
      progress = tween.from + (tween.to - tween.from) * tween.ease(t);
      if (t >= 1) {
        const done = tween.onDone;
        const end = tween.to;
        tween = null;
        progress = end;
        if (done) done();
      }
    }
    render();
    const active = Boolean(tween) || animating || dragging || (!isReduced() && Number(o.drift) > 0);
    if (active) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  const wake = () => {
    if (!alive || raf) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    raf = requestAnimationFrame(frame);
  };

  /* ---------- tween helpers ---------- */
  const cancelTween = () => {
    tween = null;
  };
  const runTween = (from, to, ms, easeName, onDone) => {
    cancelTween();
    tween = { from, to, start: performance.now(), dur: Math.max(1, ms), ease: makeEase(easeName), onDone };
    wake();
  };

  const syncDom = (idx) => {
    captionEls.forEach((el, i) => {
      const on = i === idx;
      el.classList.toggle('is-active', on);
      if (on) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', 'true');
    });
    dotEls.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === idx);
      dot.setAttribute('aria-current', i === idx ? 'true' : 'false');
    });
  };

  const announce = (idx) => {
    if (idx === shownIndex) return;
    shownIndex = idx;
    syncDom(idx);
    if (typeof o.onIndexChange === 'function') o.onIndexChange(idx, items[idx]);
    scheduleAuto();
  };

  const prepareNext = (d) => {
    const target = wrapIndex(current + d, count);
    gl.useProgram(program);
    gl.uniform1f(U.uDir, d);
    dir = d;
    return target;
  };

  const commit = (target) => {
    current = target;
    index = target;
    progress = 0;
    animating = false;
    needsRender = true;
    wake();
    announce(target);
  };

  const goTo = (d) => {
    if (animating || dragging || count < 2) return;
    const step = d < 0 ? -1 : 1;
    if (!o.loop) {
      const raw = current + step;
      if (raw < 0 || raw > count - 1) return;
    }
    syncOptions();
    const target = prepareNext(step);
    animating = true;
    announce(target);
    const ms = isReduced() ? Math.min(durMs, 200) : durMs;
    runTween(0, 1, ms, o.ease, () => commit(target));
  };

  const next = () => goTo(1);
  const prev = () => goTo(-1);

  const beginDrag = () => {
    if (animating || count < 2) return false;
    dragging = true;
    dragDir = 0;
    syncOptions();
    return true;
  };

  const drag = (ndx) => {
    if (!dragging) return;
    const step = ndx < 0 ? 1 : -1;
    if (!o.loop) {
      const raw = current + step;
      if (raw < 0 || raw > count - 1) {
        progress = 0;
        needsRender = true;
        wake();
        return;
      }
    }
    if (step !== dragDir) {
      dragDir = step;
      prepareNext(step);
    }
    progress = Math.min(Math.abs(ndx), 1);
    announce(progress > 0.5 ? wrapIndex(current + step, count) : current);
    needsRender = true;
    wake();
  };

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragDir === 0) return;
    const target = wrapIndex(current + dragDir, count);
    const reduced = isReduced();
    const ms = reduced ? 200 : durMs * 0.45;
    animating = true;
    if (progress > 0.4) {
      announce(target);
      runTween(progress, 1, ms, 'power2.out', () => commit(target));
    } else {
      announce(current);
      runTween(progress, 0, ms, 'power2.out', () => {
        animating = false;
        needsRender = true;
        wake();
      });
    }
  };

  /* ---------- autoplay ---------- */
  function clearAuto() {
    if (autoTimer) clearTimeout(autoTimer);
    autoTimer = 0;
  }
  function scheduleAuto() {
    clearAuto();
    if (!o.autoplay || hovered || count < 2 || isReduced()) return;
    const delayMs = Math.max(Number(o.autoplayDelay) || 0, 1) * 1000;
    autoTimer = setTimeout(() => {
      autoTimer = 0;
      next();
    }, delayMs);
  }

  /* ---------- sizing ---------- */
  const renderResize = () => {
    const rect = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    needsRender = true;
    wake();
  };
  const ro = new ResizeObserver(renderResize);
  ro.observe(root);

  /* ---------- events ---------- */
  let dragState = null;
  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rect = stage.getBoundingClientRect();
    pointer[0] = (e.clientX - rect.left) / Math.max(rect.width, 1);
    pointer[1] = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
    dragState = { id: e.pointerId, startX: e.clientX, width: Math.max(rect.width, 1), active: false };
    dragState.active = beginDrag();
    if (dragState.active) {
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (err) {
        /* capture is best-effort */
      }
    }
  };
  const onMove = (e) => {
    if (!dragState || e.pointerId !== dragState.id || !dragState.active) return;
    drag((e.clientX - dragState.startX) / dragState.width);
  };
  const onUp = (e) => {
    if (!dragState || e.pointerId !== dragState.id) return;
    const wasActive = dragState.active;
    dragState = null;
    if (wasActive) endDrag();
  };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };
  const onEnter = () => {
    hovered = true;
    clearAuto();
  };
  const onLeave = () => {
    hovered = false;
    scheduleAuto();
  };
  const onVisibility = () => {
    if (document.hidden) clearAuto();
    else scheduleAuto();
  };

  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('keydown', onKey);
  root.addEventListener('mouseenter', onEnter);
  root.addEventListener('mouseleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);
  dotEls.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      if (i === current) return;
      goTo(i > current ? 1 : -1);
    });
  });
  if (reduceQuery && reduceQuery.addEventListener) reduceQuery.addEventListener('change', scheduleAuto);

  renderResize();
  loadTextures();
  syncDom(index);
  scheduleAuto();
  wake();

  const api = {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      clearAuto();
      tween = null;
      ro.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('keydown', onKey);
      root.removeEventListener('mouseenter', onEnter);
      root.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      if (prevBtn) prevBtn.removeEventListener('click', prev);
      if (nextBtn) nextBtn.removeEventListener('click', next);
      if (reduceQuery && reduceQuery.removeEventListener) reduceQuery.removeEventListener('change', scheduleAuto);
      textures.forEach((tex) => gl.deleteTexture(tex));
      gl.deleteBuffer(vbo);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      root.innerHTML = '';
      root.classList.remove('v-morph');
      root.removeAttribute('role');
      root.removeAttribute('aria-roledescription');
      root.removeAttribute('aria-label');
      root.style.removeProperty('border-radius');
      if (root.__velaMorphSlider === api) delete root.__velaMorphSlider;
    },
    setOptions(nextOpts = {}) {
      Object.assign(o, nextOpts);
      root.style.borderRadius = `${Number(o.radius) || 0}px`;
      root.setAttribute('aria-label', String(o.label || DEFAULTS.label));
      syncOptions();
      needsRender = true;
      wake();
    },
    next,
    prev,
    goTo,
    get index() {
      return shownIndex;
    },
  };
  root.__velaMorphSlider = api;
  return api;
}
