// Vela UI · tilt-gallery
// Framework-agnostic core: initTiltGallery(root, options) → { destroy, open, close, go }
// Zero dependencies. Geometry lives in --tg-* custom properties; every duration and easing
// is read from the --v-* tokens (and honours prefers-reduced-motion).
// Ported from the transitions.dev "Tilt photo gallery" recipe (Community).

const CHEVRON =
  'M4.46967 6.46967C4.76256 6.17678 5.23744 6.17678 5.53033 6.46967L8 8.93934L10.4697 6.46967C10.7626 6.17678 11.2374 6.17678 11.5303 6.46967C11.8232 6.76256 11.8232 7.23744 11.5303 7.53033L8.53033 10.5303C8.23744 10.8232 7.76256 10.8232 7.46967 10.5303L4.46967 7.53033C4.17678 7.23744 4.17678 6.76256 4.46967 6.46967Z';

const DEFAULTS = {
  items: [],
  title: '相册',
  meta: '{n} 张照片',
  start: 0,
  labels: {
    prev: '上一张照片',
    next: '下一张照片',
    open: '查看照片：{title}',
    close: '关闭照片',
    dialog: '照片',
    stack: '照片卡片堆',
  },
};

const SLOTS = {
  0: { cx: 28, cy: 18, rot: 0, dx: 0, dy: 10, drot: 3, z: 3 },
  '-1': { cx: -6, cy: 14, rot: -6, dx: -8, dy: -4, drot: -4, z: 2 },
  1: { cx: 62, cy: 14, rot: 6, dx: 8, dy: -4, drot: 4, z: 2 },
  l: { cx: -40, cy: 14, rot: -10, dx: 0, dy: 0, drot: 0, z: 0 },
  r: { cx: 96, cy: 14, rot: 10, dx: 0, dy: 0, drot: 0, z: 0 },
};

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Turn a CSS easing string (keyword or cubic-bezier) into an easing function. */
function makeBendEase(raw) {
  const kw = {
    linear: [0, 0, 1, 1],
    ease: [0.25, 0.1, 0.25, 1],
    'ease-in': [0.42, 0, 1, 1],
    'ease-out': [0, 0, 0.58, 1],
    'ease-in-out': [0.42, 0, 0.58, 1],
  };
  let c = kw[(raw || '').trim()];
  if (!c) {
    const m = (raw || '').match(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/);
    if (m) c = [+m[1], +m[2], +m[3], +m[4]];
  }
  if (!c) c = kw['ease'];
  const [x1, y1, x2, y2] = c;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i += 1) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-4) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return sy(t);
  };
}

export function initTiltGallery(root, options = {}) {
  if (!root) return { destroy() {}, open() {}, close() {}, go() {} };
  if (root.__velaTiltGallery) root.__velaTiltGallery.destroy();

  const opts = Object.assign({}, DEFAULTS, options);
  if (opts.title == null) opts.title = DEFAULTS.title;
  if (opts.meta == null) opts.meta = DEFAULTS.meta;
  if (opts.start == null) opts.start = DEFAULTS.start;
  const labels = Object.assign({}, DEFAULTS.labels, options.labels || {});
  const items = (opts.items || []).filter((it) => it && it.src);
  const n = items.length;
  const fill = (tpl, title) => tpl.replace('{title}', title || '');

  const chevron = (rot) =>
    `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="${CHEVRON}" transform="rotate(${rot} 8 8)"/></svg>`;
  const cardsHtml = items
    .map(
      (it, i) =>
        `<button type="button" class="v-gallery__card" data-index="${i}" data-title="${esc(it.title || '')}" aria-label="${esc(fill(labels.open, it.title))}"><img src="${esc(it.src)}" alt="" width="128" height="160" draggable="false"></button>`,
    )
    .join('');

  root.classList.add('v-gallery');
  root.setAttribute('aria-label', opts.title);
  root.innerHTML = `<header class="v-gallery__head">
      <h2 class="v-gallery__title">${esc(opts.title)}</h2>
      <p class="v-gallery__meta">${esc(opts.meta.replace('{n}', String(n)))}</p>
    </header>
    <div class="v-gallery__viewport">
      <button type="button" class="v-gallery__nav v-gallery__nav--prev" aria-label="${esc(labels.prev)}">${chevron(90)}</button>
      <div class="v-gallery__stack" role="group" aria-label="${esc(labels.stack)}">${cardsHtml}</div>
      <button type="button" class="v-gallery__nav v-gallery__nav--next" aria-label="${esc(labels.next)}">${chevron(-90)}</button>
    </div>
    <div class="v-gallery__lb" aria-hidden="true" inert hidden>
      <div class="v-gallery__stage" role="dialog" aria-modal="true" aria-label="${esc(labels.dialog)}">
        <button type="button" class="v-gallery__photo" aria-expanded="false" aria-label="${esc(labels.close)}">
          <img class="v-gallery__img" alt="" width="192" height="240" draggable="false">
          <canvas class="v-gallery__canvas" aria-hidden="true"></canvas>
        </button>
      </div>
    </div>`;

  const stack = root.querySelector('.v-gallery__stack');
  const lb = root.querySelector('.v-gallery__lb');
  const stage = root.querySelector('.v-gallery__stage');
  const card = root.querySelector('.v-gallery__photo');
  const img = root.querySelector('.v-gallery__img');
  const canvas = root.querySelector('.v-gallery__canvas');
  const cctx = canvas ? canvas.getContext('2d') : null;
  const cards = Array.from(stack.querySelectorAll('.v-gallery__card'));
  const prevBtn = root.querySelector('.v-gallery__nav--prev');
  const nextBtn = root.querySelector('.v-gallery__nav--next');
  img.crossOrigin = 'anonymous';

  /* ---------- tokens ---------- */
  const rootStyle = () => getComputedStyle(root);
  function readNum(name, fallback) {
    const raw = rootStyle().getPropertyValue(name).trim();
    if (!raw) return fallback;
    let v;
    if (raw.slice(-2) === 'ms') v = parseFloat(raw);
    else if (raw.slice(-1) === 's') v = parseFloat(raw) * 1000;
    else v = parseFloat(raw);
    return isNaN(v) ? fallback : v;
  }
  function readStr(name) {
    return rootStyle().getPropertyValue(name).trim();
  }
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => reduceQuery.matches || document.documentElement.getAttribute('data-motion') === 'reduce';
  const canHover = window.matchMedia('(hover: hover)').matches;

  /* ---------- stack ---------- */
  let front = n ? ((opts.start % n) + n) % n : 0;
  let openCard = null;
  let closeTimer = null;
  let pointerInside = false;

  function layout() {
    if (!n) return;
    cards.forEach((el, i) => {
      const rel = ((i - front) % n + n) % n;
      /* 0 = front, 1 = right neighbour, -1 = left neighbour, ±2 = parked off-stack.
         Works for 1–2 photos too (the original formula parked the only cards out). */
      const k = rel === 0 ? 0 : rel === 1 ? 1 : rel === n - 1 ? -1 : rel < n / 2 ? 2 : -2;
      const out = Math.abs(k) > 1;
      const s = SLOTS[out ? (k < 0 ? 'l' : 'r') : String(k)];
      const prevSlot = el._slot;
      if (prevSlot !== undefined && Math.abs(k - prevSlot) > 2) {
        el.style.transition = 'none';
        void el.offsetWidth;
        el.style.transition = '';
      }
      el._slot = k;
      el.style.setProperty('--cx', s.cx + 'px');
      el.style.setProperty('--cy', s.cy + 'px');
      el.style.setProperty('--rot', s.rot + 'deg');
      el.style.setProperty('--dx', s.dx + 'px');
      el.style.setProperty('--dy', s.dy + 'px');
      el.style.setProperty('--drot', s.drot + 'deg');
      el.style.setProperty('--z', String(out ? 0 : s.z));
      el.classList.toggle('is-front', k === 0);
      el.classList.toggle('is-out', out);
      el.tabIndex = k === 0 ? 0 : -1;
      if (k === 0) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', 'true');
    });
  }

  function go(step) {
    if (!n) return;
    const hadFocus = cards.indexOf(document.activeElement) !== -1;
    front = (front + step + n) % n;
    layout();
    if (hadFocus) cards[front].focus({ preventScroll: true });
  }

  function onEnter(e) {
    if (e.pointerType !== 'mouse') return;
    pointerInside = true;
    if (!openCard) stack.classList.add('is-fanned');
  }
  function onLeave(e) {
    if (e.pointerType !== 'mouse') return;
    pointerInside = false;
    if (!openCard) stack.classList.remove('is-fanned');
  }
  stack.addEventListener('pointerenter', onEnter);
  stack.addEventListener('pointerleave', onLeave);
  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));

  /* ---------- canvas bend (photo bends while it flies) ---------- */
  let bendRaf = null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const NZ = 64;
  const nzR = new Float32Array(NZ * NZ);
  const nzG = new Float32Array(NZ * NZ);
  (function seed() {
    let s = 11;
    for (let i = 0; i < NZ * NZ; i += 1) {
      s = (s * 1664525 + 1013904223) >>> 0;
      nzR[i] = s / 2147483648 - 1;
      s = (s * 1664525 + 1013904223) >>> 0;
      nzG[i] = s / 2147483648 - 1;
    }
  })();
  function grid(g, x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let fx = x - xi;
    let fy = y - yi;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % NZ) + NZ) % NZ;
    const x1 = (x0 + 1) % NZ;
    const y0 = ((yi % NZ) + NZ) % NZ;
    const y1 = (y0 + 1) % NZ;
    const top = g[y0 * NZ + x0] + (g[y0 * NZ + x1] - g[y0 * NZ + x0]) * fx;
    const bot = g[y1 * NZ + x0] + (g[y1 * NZ + x1] - g[y1 * NZ + x0]) * fx;
    return top + (bot - top) * fy;
  }
  function noise(g, px, py) {
    return (grid(g, px / 110, py / 70) + 0.5 * grid(g, px / 55 + 37.7, py / 35 + 11.3)) / 1.5;
  }

  const LAT = 8;
  let snapData = null;
  let outData = null;
  let latFX = null;
  let latFY = null;
  let latW = 0;
  let latH = 0;
  let pad = 0;
  let padDev = 0;
  let sw = 0;
  let sh = 0;

  function prepareBend(strength) {
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    sw = Math.max(2, Math.round(cw * dpr));
    sh = Math.max(2, Math.round(ch * dpr));
    pad = Math.ceil(Math.abs(strength) * 0.32) + 4;
    padDev = Math.round(pad * dpr);
    canvas.style.left = -pad + 'px';
    canvas.style.top = -pad + 'px';
    canvas.style.width = cw + pad * 2 + 'px';
    canvas.style.height = ch + pad * 2 + 'px';
    canvas.width = sw + padDev * 2;
    canvas.height = sh + padDev * 2;
    outData = cctx.createImageData(canvas.width, canvas.height);
    const sc = document.createElement('canvas');
    sc.width = sw;
    sc.height = sh;
    const scx = sc.getContext('2d');
    if (img.naturalWidth) {
      const k = Math.max(sw / img.naturalWidth, sh / img.naturalHeight);
      const dw = img.naturalWidth * k;
      const dh = img.naturalHeight * k;
      scx.drawImage(img, (sw - dw) / 2, (sh - dh) / 2, dw, dh);
    }
    snapData = scx.getImageData(0, 0, sw, sh).data;
    latW = Math.ceil(canvas.width / LAT) + 2;
    latH = Math.ceil(canvas.height / LAT) + 2;
    latFX = new Float32Array(latW * latH);
    latFY = new Float32Array(latW * latH);
    for (let ly = 0; ly < latH; ly += 1) {
      const py = (ly * LAT - padDev) / dpr;
      for (let lx = 0; lx < latW; lx += 1) {
        const px = (lx * LAT - padDev) / dpr;
        const q = (2 * px - cw) / (1.4 * cw);
        const li = ly * latW + lx;
        latFX[li] = 0.0016 + 0.09 * noise(nzR, px, py);
        latFY[li] = 0.4116 * (1 - q * q) - 0.41 + 0.09 * noise(nzG, px, py);
      }
    }
  }

  function renderBend(s, rCss) {
    const rr = rCss * dpr;
    const W = canvas.width;
    const H = canvas.height;
    const src = snapData;
    const dst = outData.data;
    const sDev = s * dpr;
    const invLat = 1 / LAT;
    let di = 0;
    for (let y = 0; y < H; y += 1) {
      const gy = y * invLat;
      const gy0 = gy | 0;
      const fyL = gy - gy0;
      const row0 = gy0 * latW;
      const row1 = row0 + latW;
      for (let x = 0; x < W; x += 1, di += 4) {
        const gx = x * invLat;
        const gx0 = gx | 0;
        const fxL = gx - gx0;
        const a = row0 + gx0;
        const b = row1 + gx0;
        const Fx = (latFX[a] + (latFX[a + 1] - latFX[a]) * fxL) * (1 - fyL) + (latFX[b] + (latFX[b + 1] - latFX[b]) * fxL) * fyL;
        const Fy = (latFY[a] + (latFY[a + 1] - latFY[a]) * fxL) * (1 - fyL) + (latFY[b] + (latFY[b + 1] - latFY[b]) * fxL) * fyL;
        const sxf = x - padDev + sDev * Fx;
        const syf = y - padDev + sDev * Fy;
        const dx1 = Math.min(sxf, sw - sxf);
        const dy1 = Math.min(syf, sh - syf);
        let d;
        if (dx1 < rr && dy1 < rr) {
          const ax = rr - dx1;
          const ay = rr - dy1;
          d = rr - Math.sqrt(ax * ax + ay * ay);
        } else {
          d = Math.min(dx1, dy1);
        }
        if (d <= 0) {
          dst[di + 3] = 0;
          continue;
        }
        let sx0 = Math.floor(sxf);
        let sy0 = Math.floor(syf);
        if (sx0 < 0) sx0 = 0;
        else if (sx0 > sw - 2) sx0 = sw - 2;
        if (sy0 < 0) sy0 = 0;
        else if (sy0 > sh - 2) sy0 = sh - 2;
        const u = Math.min(Math.max(sxf - sx0, 0), 1);
        const v = Math.min(Math.max(syf - sy0, 0), 1);
        const w00 = (1 - u) * (1 - v);
        const w10 = u * (1 - v);
        const w01 = (1 - u) * v;
        const w11 = u * v;
        const i00 = (sy0 * sw + sx0) * 4;
        const i10 = i00 + 4;
        const i01 = i00 + sw * 4;
        const i11 = i01 + 4;
        dst[di] = src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11;
        dst[di + 1] = src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11;
        dst[di + 2] = src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11;
        dst[di + 3] = d >= 1 ? 255 : 255 * d;
      }
    }
    cctx.putImageData(outData, 0, 0);
  }

  function runBend(sign, flightMs) {
    if (!canvas || !cctx || isReduced()) return;
    const strength = readNum('--tg-bend', 0);
    if (!strength) return;
    const explicit = readNum('--v-dur-bend', 0);
    const durMs = explicit > 0 ? explicit : flightMs;
    if (durMs <= 0) return;
    const ease = makeBendEase(readStr('--v-ease-out-quad'));
    const flightEase = makeBendEase(readStr('--v-ease-out'));
    const rFrom = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0;
    const rTo = sign > 0 ? readNum('--tg-r-open', 18) : readNum('--tg-r-closed', 26);
    if (bendRaf) cancelAnimationFrame(bendRaf);
    try {
      prepareBend(strength);
    } catch (err) {
      return; // cross-origin image taints the canvas — CSS flight still plays
    }
    card.classList.add('is-bending');
    const t0 = performance.now();
    (function tick() {
      const now = performance.now();
      const p = Math.min(Math.max((now - t0) / durMs, 0), 1);
      const e = Math.min(Math.max(ease(p), 0), 1);
      const env = Math.sin(Math.PI * e);
      const p2 = Math.min(Math.max((now - t0) / Math.max(flightMs, 1), 0), 1);
      try {
        renderBend(strength * sign * env, rFrom + (rTo - rFrom) * flightEase(p2));
      } catch (err) {
        /* keep the flight going even if a frame cannot be painted */
      }
      if (p < 1) bendRaf = requestAnimationFrame(tick);
      else {
        bendRaf = null;
        card.classList.remove('is-bending');
      }
    })();
  }

  function bendWhenReady(sign, flightMs, thumb) {
    if (!img.complete || !img.naturalWidth) {
      const onLoad = () => {
        img.removeEventListener('load', onLoad);
        if (openCard === thumb || sign < 0) runBend(sign, flightMs);
      };
      img.addEventListener('load', onLoad);
    } else runBend(sign, flightMs);
  }

  /* ---------- open / close ---------- */
  function openPhoto(thumb) {
    clearTimeout(closeTimer);
    if (openCard && openCard !== thumb) openCard.classList.remove('is-lifted');
    const thumbImg = thumb.querySelector('img');
    img.src = thumbImg.currentSrc || thumbImg.src || '';
    img.alt = thumb.dataset.title || '';
    stage.setAttribute('aria-label', thumb.dataset.title || labels.dialog);
    card.setAttribute('aria-label', labels.close);

    lb.hidden = false;
    const c = thumb.getBoundingClientRect();
    const l = lb.getBoundingClientRect();
    const fx = c.left + c.width / 2 - (l.left + l.width / 2);
    const fy = c.top + c.height / 2 - (l.top + l.height / 2);
    const fs = card.offsetWidth ? thumb.offsetWidth / card.offsetWidth : 0.67;

    card.classList.add('is-prep');
    card.classList.remove('is-closing', 'is-open');
    card.style.setProperty('--from-x', fx + 'px');
    card.style.setProperty('--from-y', fy + 'px');
    card.style.setProperty('--tg-closed-scale', String(fs));
    const tr = getComputedStyle(thumb).rotate;
    card.style.setProperty('--from-rot', tr && tr !== 'none' ? tr : '0deg');
    void card.offsetWidth;
    card.classList.remove('is-prep');

    openCard = thumb;
    stack.classList.add('is-held');
    lb.removeAttribute('inert');
    lb.setAttribute('aria-hidden', 'false');
    lb.classList.add('is-open');
    thumb.classList.add('is-lifted');
    card.classList.add('is-open');
    card.setAttribute('aria-expanded', 'true');
    bendWhenReady(1, readNum('--v-dur-4', 620), thumb);
    card.focus({ preventScroll: true });
  }

  function closePhoto() {
    if (!openCard || !card.classList.contains('is-open')) return;
    const thumb = openCard;
    const dur = readNum('--v-dur-tilt-close', 420);
    /* Keep the fan in place and read the thumbnail's live position + rotation, so the
       photo flies back already rotated and lands on the thumbnail with no jump. */
    const c2 = thumb.getBoundingClientRect();
    const l2 = lb.getBoundingClientRect();
    card.style.setProperty('--from-x', c2.left + c2.width / 2 - (l2.left + l2.width / 2) + 'px');
    card.style.setProperty('--from-y', c2.top + c2.height / 2 - (l2.top + l2.height / 2) + 'px');
    const tr = getComputedStyle(thumb).rotate;
    card.style.setProperty('--from-rot', tr && tr !== 'none' ? tr : '0deg');
    card.classList.remove('is-open');
    card.classList.add('is-closing');
    card.setAttribute('aria-expanded', 'false');
    lb.classList.remove('is-open');
    runBend(-0.6, dur);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      card.classList.remove('is-closing');
      thumb.style.setProperty('transition', 'none');
      thumb.classList.remove('is-lifted');
      void thumb.offsetWidth;
      thumb.style.removeProperty('transition');
      lb.setAttribute('aria-hidden', 'true');
      lb.setAttribute('inert', '');
      lb.hidden = true;
      openCard = null;
      stack.classList.remove('is-held');
      if (!pointerInside && canHover) stack.classList.remove('is-fanned');
      if (thumb.classList.contains('is-front')) thumb.focus({ preventScroll: true });
    }, dur);
  }

  cards.forEach((el) => {
    el.addEventListener('click', () => {
      if (!el.classList.contains('is-front')) {
        if (el.classList.contains('is-out')) return;
        go(el._slot || 0);
        return;
      }
      openPhoto(el);
    });
  });

  card.addEventListener('click', closePhoto);
  lb.addEventListener('click', (e) => {
    if (e.target === lb) closePhoto();
  });

  function onKey(e) {
    if (e.key === 'Escape') {
      if (openCard) {
        e.preventDefault();
        closePhoto();
      }
      return;
    }
    if (openCard) {
      if (e.key === 'Tab') {
        e.preventDefault();
        card.focus({ preventScroll: true });
      }
      return;
    }
    if (stack.contains(document.activeElement)) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      }
    }
  }
  document.addEventListener('keydown', onKey);

  /* Touch: a tap holds .is-pressed for at least --v-dur-press so the press shows in full. */
  const pressMs = readNum('--v-dur-press', 150);
  function onPress(e) {
    if (e.pointerType === 'mouse') return;
    const el = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!el || el.disabled || !root.contains(el)) return;
    const t0 = performance.now();
    clearTimeout(el._tgPress);
    el.classList.add('is-pressed');
    const up = () => {
      document.removeEventListener('pointerup', up, true);
      document.removeEventListener('pointercancel', up, true);
      el._tgPress = setTimeout(() => el.classList.remove('is-pressed'), Math.max(0, pressMs - (performance.now() - t0)));
    };
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
  }
  root.addEventListener('pointerdown', onPress, { passive: true });

  if (!canHover) stack.classList.add('is-fanned');
  layout();

  const api = {
    destroy() {
      clearTimeout(closeTimer);
      if (bendRaf) cancelAnimationFrame(bendRaf);
      document.removeEventListener('keydown', onKey);
      root.removeEventListener('pointerdown', onPress);
      root.innerHTML = '';
      root.classList.remove('v-gallery');
      if (root.__velaTiltGallery === api) delete root.__velaTiltGallery;
    },
    go,
    open(index) {
      const el = cards[((index % n) + n) % n];
      if (el) {
        front = ((index % n) + n) % n;
        layout();
        openPhoto(el);
      }
    },
    close: closePhoto,
  };
  root.__velaTiltGallery = api;
  return api;
}
