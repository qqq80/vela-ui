// Vela UI · flying-posters
// Framework-agnostic core: initFlyingPosters(root, options) → { destroy, setOptions, wake }
// A WebGL2 wall of posters that loops forever and tilts in 3D while flying past.
// Ported from the ReactBits "Flying Posters" component (JS + CSS): the React shell is gone,
// the renderer stays raw WebGL2, and reveal timing follows the --v-* tokens.
// Zero dependencies.

const VERTEX = `#version 300 es
in vec2 aPosition;
in vec4 aPoster;
uniform mat4 uProjection;
uniform float uCamera;
uniform vec2 uPoster;
uniform float uDepth;
uniform float uSpacing;
uniform float uLoop;
uniform float uColumnGap;
uniform float uColumns;
uniform float uScroll;
uniform float uAlternate;
uniform float uViewHeight;
uniform float uRotation;
uniform float uDistortion;
uniform vec3 uAxis;
uniform float uLean;
out vec2 vUv;
out float vItem;
out float vFacing;
out float vScreenY;

mat4 rotationMatrix(vec3 axis, float angle) {
  axis = normalize(axis);
  float s = sin(angle);
  float c = cos(angle);
  float oc = 1.0 - c;
  return mat4(
    oc * axis.x * axis.x + c, oc * axis.x * axis.y - axis.z * s, oc * axis.z * axis.x + axis.y * s, 0.0,
    oc * axis.x * axis.y + axis.z * s, oc * axis.y * axis.y + c, oc * axis.y * axis.z - axis.x * s, 0.0,
    oc * axis.z * axis.x - axis.y * s, oc * axis.y * axis.z + axis.x * s, oc * axis.z * axis.z + c, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

vec3 rotate(vec3 v, vec3 axis, float angle) {
  return (rotationMatrix(axis, angle) * vec4(v, 1.0)).xyz;
}

float qinticInOut(float t) {
  return t < 0.5 ? 16.0 * pow(t, 5.0) : -0.5 * abs(pow(2.0 * t - 2.0, 5.0)) + 1.0;
}

void main() {
  float column = aPoster.x;
  float direction = uAlternate > 0.5 && mod(column, 2.0) > 0.5 ? -1.0 : 1.0;
  float base = -uLoop * 0.5 + (aPoster.y + 0.5) * uSpacing + column * 0.41 * uSpacing;
  float y = mod(base - uScroll * direction + uLoop * 0.5, uLoop) - uLoop * 0.5;
  float x = (column - (uColumns - 1.0) * 0.5) * uColumnGap;
  float position = 5.0 + (y + uViewHeight) / (2.0 * uViewHeight) * 10.0;
  float offset = (dot(vec2(1.0, 1.0), aPosition) + 0.25) / 0.5;
  float progress = clamp(
    (clamp(position * 0.05, 0.0, 1.0) - 0.01 * uDistortion * offset) / (1.0 - 0.01 * uDistortion),
    0.0,
    2.0
  );
  float angle = qinticInOut(progress) * uRotation;
  vec3 local = rotate(vec3(aPosition, 0.0), uAxis, angle);
  vec3 normal = rotate(vec3(0.0, 0.0, 1.0), uAxis, angle);
  local = rotate(local * vec3(uPoster, uDepth), vec3(1.0, 0.0, 0.0), uLean * direction);
  normal = rotate(normal, vec3(1.0, 0.0, 0.0), uLean * direction);
  vec3 world = local + vec3(x, y, 0.0);
  gl_Position = uProjection * vec4(world.xy, world.z - uCamera, 1.0);
  vUv = aPosition + 0.5;
  vItem = aPoster.z;
  vFacing = normal.z;
  vScreenY = gl_Position.y / gl_Position.w;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform float uCells;
uniform float uInset;
uniform vec2 uPoster;
uniform float uRadius;
uniform float uFade;
uniform float uShading;
uniform float uReveal;
in vec2 vUv;
in float vItem;
in float vFacing;
in float vScreenY;
out vec4 outColor;

void main() {
  vec2 p = (vUv - 0.5) * uPoster;
  float r = min(uRadius, 0.5 * min(uPoster.x, uPoster.y));
  vec2 q = abs(p) - (0.5 * uPoster - r);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  float aa = max(fwidth(d), 0.0001);
  float mask = r > 0.0 ? 1.0 - smoothstep(-aa, aa, d) : 1.0;
  vec2 cell = vec2(mod(vItem, uCells), floor(vItem / uCells));
  vec2 local = vec2(vUv.x, 1.0 - vUv.y);
  vec4 sampled = texture(uAtlas, (cell + uInset + local * (1.0 - 2.0 * uInset)) / uCells);
  vec3 color = sampled.rgb;
  color *= mix(1.0, 0.4 + 0.6 * abs(vFacing), uShading);
  float t = clamp((1.0 - abs(vScreenY)) / max(uFade, 0.0001), 0.0, 1.0);
  float fade = uFade > 0.0 ? t * t * t * (t * (t * 6.0 - 15.0) + 10.0) : 1.0;
  float alpha = sampled.a * mask * fade * uReveal;
  if (alpha < 0.002) discard;
  outColor = vec4(color * alpha, alpha);
}`;

const AXES = { vertical: [0, 1, 0], horizontal: [1, 0, 0], diagonal: [1, 1, 0] };
const REFERENCE_FOV = (45 * Math.PI) / 180;
const REFERENCE_Z = 20;
const GRID_X = 100;
const GRID_Y = 1;

const DEFAULTS = {
  items: [],
  planeWidth: 320,
  planeHeight: 320,
  distortion: 3,
  scrollEase: 0.01,
  cameraFov: 45,
  cameraZ: 20,
  gap: undefined,
  columns: 1,
  columnGap: 40,
  alternate: true,
  radius: 0,
  rotation: 180,
  axis: 'vertical',
  speed: 0,
  lean: 0,
  fade: 0,
  shading: 0,
  wheel: true,
  drag: true,
  pageScroll: 0,
  label: '飞行海报',
  onItemClick: null,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const toItem = (item) => (typeof item === 'string' ? { image: item } : item || { image: '' });

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function readMs(el, name, fallback) {
  if (typeof window === 'undefined' || !window.getComputedStyle) return fallback;
  const n = parseFloat(window.getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) && n > 0 ? n : fallback;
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

function normalize(options) {
  const raw = Object.assign({}, DEFAULTS, options || {});
  const s = {
    items: Array.isArray(raw.items) ? raw.items : [],
    planeWidth: Math.max(10, raw.planeWidth),
    planeHeight: Math.max(10, raw.planeHeight),
    distortion: clamp(raw.distortion, 0, 50),
    scrollEase: clamp(raw.scrollEase, 0.001, 1),
    cameraFov: clamp(raw.cameraFov, 10, 120),
    cameraZ: Math.max(1, raw.cameraZ),
    gap: raw.gap,
    columns: clamp(Math.round(raw.columns), 1, 8),
    columnGap: Math.max(0, raw.columnGap),
    alternate: Boolean(raw.alternate),
    radius: Math.max(0, raw.radius),
    rotation: raw.rotation,
    axis: AXES[raw.axis] ? raw.axis : 'vertical',
    speed: raw.speed,
    lean: clamp(raw.lean, 0, 2),
    fade: clamp(raw.fade, 0, 1),
    shading: clamp(raw.shading, 0, 1),
    wheel: Boolean(raw.wheel),
    drag: Boolean(raw.drag),
    pageScroll: raw.pageScroll,
    label: raw.label || DEFAULTS.label,
    onItemClick: typeof raw.onItemClick === 'function' ? raw.onItemClick : null,
  };
  return s;
}

export function initFlyingPosters(root, options = {}) {
  if (!root) return { destroy() {}, setOptions() {}, wake() {} };
  if (root.__velaPosters) root.__velaPosters.destroy();

  let o = normalize(options);
  let items = o.items;
  let alive = true;
  let raf = 0;

  root.classList.add('v-posters');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', o.label);
  if (!root.hasAttribute('tabindex')) root.tabIndex = 0;
  root.innerHTML = '';

  const canvas = document.createElement('canvas');
  canvas.className = 'v-posters__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  root.appendChild(canvas);
  const syncCursor = () => {
    canvas.style.touchAction = o.drag ? 'none' : 'auto';
    canvas.style.cursor = o.drag ? '' : 'default';
    root.classList.toggle('v-posters--still', !o.drag);
  };
  syncCursor();

  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) {
    /* Graceful fallback: no WebGL2 → a plain, keyboard-friendly image list. */
    root.classList.add('v-posters--fallback');
    canvas.remove();
    const list = document.createElement('ul');
    list.className = 'v-posters__fallback';
    const renderFallback = () => {
      list.innerHTML = items
        .map((raw) => {
          const item = toItem(raw);
          return `<li><img src="${esc(item.image)}" alt="${esc(item.alt || item.text || '')}" loading="lazy"></li>`;
        })
        .join('');
    };
    renderFallback();
    root.appendChild(list);
    const api = {
      destroy() {
        root.classList.remove('v-posters', 'v-posters--fallback');
        root.removeAttribute('role');
        root.removeAttribute('aria-roledescription');
        root.removeAttribute('aria-label');
        root.removeAttribute('tabindex');
        root.innerHTML = '';
        if (root.__velaPosters === api) delete root.__velaPosters;
      },
      setOptions(next = {}) {
        o = normalize(Object.assign({}, o, next));
        items = o.items;
        root.setAttribute('aria-label', o.label);
        renderFallback();
      },
      wake() {},
    };
    root.__velaPosters = api;
    return api;
  }

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    root.innerHTML = '';
    root.classList.remove('v-posters');
    return { destroy() {}, setOptions() {}, wake() {} };
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    root.innerHTML = '';
    root.classList.remove('v-posters');
    return { destroy() {}, setOptions() {}, wake() {} };
  }
  gl.useProgram(program);

  const uniforms = {};
  for (const name of [
    'uProjection', 'uCamera', 'uPoster', 'uDepth', 'uSpacing', 'uLoop', 'uColumnGap', 'uColumns',
    'uScroll', 'uAlternate', 'uViewHeight', 'uRotation', 'uDistortion', 'uAxis', 'uLean',
    'uAtlas', 'uCells', 'uInset', 'uRadius', 'uFade', 'uShading', 'uReveal',
  ]) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  const positions = [];
  const indices = [];
  for (let y = 0; y <= GRID_Y; y += 1) {
    for (let x = 0; x <= GRID_X; x += 1) positions.push(x / GRID_X - 0.5, y / GRID_Y - 0.5);
  }
  for (let y = 0; y < GRID_Y; y += 1) {
    for (let x = 0; x < GRID_X; x += 1) {
      const i = y * (GRID_X + 1) + x;
      indices.push(i + GRID_X + 1, i, i + GRID_X + 2, i, i + 1, i + GRID_X + 2);
    }
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  const positionLocation = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  const posterBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posterBuffer);
  const posterLocation = gl.getAttribLocation(program, 'aPoster');
  gl.enableVertexAttribArray(posterLocation);
  gl.vertexAttribPointer(posterLocation, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(posterLocation, 1);
  gl.bindVertexArray(null);

  const atlasTexture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  gl.uniform1i(uniforms.uAtlas, 0);

  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReduce = () =>
    (reduceQuery && reduceQuery.matches) || document.documentElement.getAttribute('data-motion') === 'reduce';
  const revealMs = readMs(root, '--v-dur-4', 620);

  const atlas = { canvas: document.createElement('canvas'), cells: 1, cell: 512, images: [], aspect: 0, dirty: false };
  const pointer = { active: false, id: -1, origin: 0, startY: 0, startX: 0, start: 0 };
  const state = {
    width: 1, height: 1, dpr: 1, scroll: 0, target: 0, velocity: 0, lean: 0, reveal: 0,
    slots: 0, count: 0, layoutKey: '', pageY: window.scrollY,
  };
  let last = 0;
  let visible = true;
  let request = 0;

  const metrics = () => {
    const fov = (o.cameraFov * Math.PI) / 180;
    const unit = state.height / (2 * Math.tan(REFERENCE_FOV / 2) * REFERENCE_Z);
    const distance = o.cameraZ * unit;
    const spacing = o.planeHeight + (o.gap == null ? 5 * unit : o.gap);
    const scale = (2 * distance * Math.tan(fov / 2)) / state.height;
    return { fov, unit, spacing, distance, scale };
  };

  const layout = () => {
    const { spacing, scale } = metrics();
    const slots = Math.max(items.length, Math.ceil((state.height * scale + o.planeHeight) / spacing) + 1);
    const key = [slots, o.columns, items.length].join('|');
    if (key === state.layoutKey) return;
    state.layoutKey = key;
    state.slots = slots;
    state.count = slots * o.columns;
    const total = Math.max(1, items.length);
    const data = new Float32Array(state.count * 4);
    for (let column = 0; column < o.columns; column += 1) {
      for (let slot = 0; slot < slots; slot += 1) {
        data.set([column, slot, (slot + column * 2) % total, 0], (column * slots + slot) * 4);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, posterBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  };

  const paintAtlas = () => {
    const aspect = o.planeWidth / o.planeHeight;
    const ctx = atlas.canvas.getContext('2d');
    if (!ctx) return;
    atlas.aspect = aspect;
    ctx.clearRect(0, 0, atlas.canvas.width, atlas.canvas.height);
    atlas.images.forEach((image, index) => {
      if (!image) return;
      const size = atlas.cell;
      let sw = image.naturalWidth;
      let sh = image.naturalHeight;
      if (sw / sh > aspect) sw = sh * aspect;
      else sh = sw / aspect;
      const x = (index % atlas.cells) * size;
      const y = Math.floor(index / atlas.cells) * size;
      ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, x, y, size, size);
    });
    atlas.dirty = true;
  };

  const uploadAtlas = () => {
    atlas.dirty = false;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const loadItems = (list) => {
    const current = ++request;
    const entries = list.map(toItem);
    const total = Math.max(1, entries.length);
    atlas.cells = Math.ceil(Math.sqrt(total));
    atlas.cell = clamp(Math.floor(4096 / atlas.cells), 128, 1024);
    atlas.canvas.width = atlas.cells * atlas.cell;
    atlas.canvas.height = atlas.cells * atlas.cell;
    atlas.images = entries.map(() => null);
    paintAtlas();
    state.layoutKey = '';
    entries.forEach((entry, index) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.decoding = 'async';
      image.onload = () => {
        if (!alive || current !== request) return;
        atlas.images[index] = image;
        paintAtlas();
        wake();
      };
      image.src = entry.image || '';
    });
    wake();
  };

  const posterAt = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const { spacing, scale } = metrics();
    const x = (clientX - rect.left - rect.width / 2) * scale;
    const y = (rect.height / 2 - (clientY - rect.top)) * scale;
    const loop = state.slots * spacing;
    for (let column = 0; column < o.columns; column += 1) {
      const direction = o.alternate && column % 2 === 1 ? -1 : 1;
      const cx = (column - (o.columns - 1) / 2) * (o.planeWidth + o.columnGap);
      if (Math.abs(x - cx) > o.planeWidth / 2) continue;
      for (let slot = 0; slot < state.slots; slot += 1) {
        const base = -loop / 2 + (slot + 0.5) * spacing + column * 0.41 * spacing;
        const raw = base - state.scroll * direction + loop / 2;
        const cy = (((raw % loop) + loop) % loop) - loop / 2;
        if (Math.abs(y - cy) <= o.planeHeight / 2) {
          return (slot + column * 2) % Math.max(1, items.length);
        }
      }
    }
    return -1;
  };

  const render = () => {
    const { fov, unit, spacing, distance } = metrics();
    const aspect = state.width / state.height;
    const f = 1 / Math.tan(fov / 2);
    const near = Math.max(0.5, distance * 0.02);
    const far = distance * 4;
    const projection = new Float32Array(16);
    projection[0] = f / aspect;
    projection[5] = f;
    projection[10] = (far + near) / (near - far);
    projection[11] = -1;
    projection[14] = (2 * far * near) / (near - far);
    const axisVector = AXES[o.axis];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program);
    gl.uniformMatrix4fv(uniforms.uProjection, false, projection);
    gl.uniform1f(uniforms.uCamera, distance);
    gl.uniform2f(uniforms.uPoster, o.planeWidth, o.planeHeight);
    gl.uniform1f(uniforms.uDepth, unit);
    gl.uniform1f(uniforms.uSpacing, spacing);
    gl.uniform1f(uniforms.uLoop, state.slots * spacing);
    gl.uniform1f(uniforms.uColumnGap, o.planeWidth + o.columnGap);
    gl.uniform1f(uniforms.uColumns, o.columns);
    gl.uniform1f(uniforms.uScroll, state.scroll);
    gl.uniform1f(uniforms.uAlternate, o.alternate ? 1 : 0);
    gl.uniform1f(uniforms.uViewHeight, state.height);
    gl.uniform1f(uniforms.uRotation, (o.rotation * Math.PI) / 180);
    gl.uniform1f(uniforms.uDistortion, o.distortion);
    gl.uniform3f(uniforms.uAxis, axisVector[0], axisVector[1], axisVector[2]);
    gl.uniform1f(uniforms.uLean, state.lean);
    gl.uniform1f(uniforms.uCells, atlas.cells);
    gl.uniform1f(uniforms.uInset, 1.5 / atlas.cell);
    gl.uniform1f(uniforms.uRadius, o.radius);
    gl.uniform1f(uniforms.uFade, o.fade);
    gl.uniform1f(uniforms.uShading, o.shading);
    gl.uniform1f(uniforms.uReveal, state.reveal);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.bindVertexArray(vao);
    gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, state.count);
    gl.bindVertexArray(null);
  };

  const frame = () => {
    // performance.now() rather than the rAF timestamp: some webviews pass a
    // timestamp from another time origin, which would skew every delta.
    const now = performance.now();
    raf = 0;
    if (!alive || !visible) return;
    const reduce = isReduce();
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    layout();
    if (atlas.aspect !== o.planeWidth / o.planeHeight) paintAtlas();
    if (atlas.dirty) uploadAtlas();
    state.reveal = Math.min(1, state.reveal + dt / ((reduce ? 10 : revealMs) / 1000));
    if (!pointer.active && !reduce) state.target -= o.speed * dt;
    const previous = state.scroll;
    state.scroll += (state.target - state.scroll) * (1 - Math.pow(1 - o.scrollEase, dt * 60));
    state.velocity += ((state.scroll - previous) / dt - state.velocity) * (1 - Math.exp(-dt * 8));
    const leanTarget = reduce ? 0 : clamp(-state.velocity * o.lean * 0.0006, -0.5, 0.5);
    state.lean += (leanTarget - state.lean) * (1 - Math.exp(-dt * 6));
    render();
    const busy =
      o.speed !== 0 ||
      Math.abs(state.target - state.scroll) > 0.05 ||
      Math.abs(state.lean) > 0.0005 ||
      state.reveal < 1 ||
      atlas.dirty;
    if (busy) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  const wake = () => {
    if (raf || !alive || !visible) return;
    raf = requestAnimationFrame(frame);
  };

  const onWheel = (event) => {
    if (!o.wheel) return;
    event.preventDefault();
    const lines = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? state.height : 1;
    state.target += event.deltaY * lines * 0.01 * metrics().unit;
    wake();
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointer.startX = event.clientX;
    pointer.startY = event.clientY;
    pointer.start = performance.now();
    if (!o.drag) return;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    pointer.active = true;
    pointer.id = event.pointerId;
    pointer.origin = state.scroll;
    wake();
  };

  const onPointerMove = (event) => {
    if (!pointer.active || event.pointerId !== pointer.id) return;
    state.target = pointer.origin + (pointer.startY - event.clientY) * 0.1 * metrics().unit;
    wake();
  };

  const onPointerUp = (event) => {
    const tap =
      Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) < 6 &&
      performance.now() - pointer.start < 450;
    if (pointer.active && event.pointerId === pointer.id) {
      pointer.active = false;
      if (canvas.releasePointerCapture) canvas.releasePointerCapture(event.pointerId);
    }
    if (tap && o.onItemClick) {
      const index = posterAt(event.clientX, event.clientY);
      if (index >= 0) o.onItemClick(toItem(items[index]), index);
    }
    wake();
  };

  const onKeyDown = (event) => {
    const { spacing } = metrics();
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      state.target += spacing;
      wake();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      state.target -= spacing;
      wake();
    }
  };

  const onScroll = () => {
    const y = window.scrollY;
    if (o.pageScroll) {
      state.target += (y - state.pageY) * o.pageScroll;
      wake();
    }
    state.pageY = y;
  };

  const resize = () => {
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = Math.max(1, root.clientWidth);
    state.height = Math.max(1, root.clientHeight);
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    state.layoutKey = '';
    layout();
    render();
    wake();
  };

  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  root.addEventListener('keydown', onKeyDown);
  window.addEventListener('scroll', onScroll, { passive: true });
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(root);
  const visibility = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) {
      last = 0;
      wake();
    }
  });
  visibility.observe(root);
  loadItems(items);
  resize();

  const api = {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      root.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
      visibility.disconnect();
      gl.deleteTexture(atlasTexture);
      gl.deleteBuffer(positionBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteBuffer(posterBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      root.innerHTML = '';
      root.classList.remove('v-posters');
      root.removeAttribute('role');
      root.removeAttribute('aria-roledescription');
      root.removeAttribute('aria-label');
      root.removeAttribute('tabindex');
      if (root.__velaPosters === api) delete root.__velaPosters;
    },
    setOptions(next = {}) {
      const previousItems = items;
      o = normalize(Object.assign({}, o, next));
      items = o.items;
      root.setAttribute('aria-label', o.label);
      syncCursor();
      if (items !== previousItems) loadItems(items);
      state.layoutKey = '';
      layout();
      wake();
    },
    wake,
  };
  root.__velaPosters = api;
  return api;
}
