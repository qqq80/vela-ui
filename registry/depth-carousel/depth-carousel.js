// Vela UI · depth-carousel
// Framework-agnostic core: initDepthCarousel(root, options) → { destroy, goTo, next, prev }
// Cards recede into depth on a 3D rail, with drag, keyboard, wheel and optional auto-advance.
// Zero dependencies: the upstream GSAP tween is replaced by a rAF tween with the same
// named eases (power1..4 .out/.in/.inOut).

const DEFAULTS = {
  items: [],
  cardWidth: 300,
  cardHeight: 380,
  radius: 18,
  tint: 'var(--v-bg)',
  depth: 220,
  spread: 90,
  tilt: 22,
  tiltDirection: 'right',
  perspective: 1400,
  visibleCards: 4,
  falloff: 0.2,
  blur: 6,
  duration: 0, // 0 = follow the --v-dur-4 token
  ease: 'power3.out',
  autoplay: false,
  autoplayDelay: 3200,
  loop: true,
  showControls: true,
  showIndicators: true,
  label: '深度轮播',
  slidesLabel: '选择卡片',
  prevLabel: '上一张',
  nextLabel: '下一张',
  onChange: null,
};

const WHEEL_IDLE_FALLBACK = 120;

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Durations come from the motion tokens so the whole rail speeds up / slows down
   with the rest of the library (and with the crisp / ceremonial presets). */
function readMs(el, name, fallback) {
  if (typeof window === 'undefined' || !window.getComputedStyle) return fallback;
  const raw = window.getComputedStyle(el).getPropertyValue(name);
  const n = parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function makeEase(name) {
  const m = /^power(\d)\.(in|out|inOut)$/.exec(String(name || 'power3.out'));
  const p = m ? Number(m[1]) : 3;
  const kind = m ? m[2] : 'out';
  if (kind === 'in') return (t) => Math.pow(t, p);
  if (kind === 'inOut') return (t) => (t < 0.5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 - 2 * t, p) / 2);
  return (t) => 1 - Math.pow(1 - t, p);
}

export function initDepthCarousel(root, options = {}) {
  if (!root) return { destroy() {}, goTo() {}, next() {}, prev() {} };
  if (root.__velaDepthCarousel) root.__velaDepthCarousel.destroy();

  const o = Object.assign({}, DEFAULTS, options);
  if (o.items == null) o.items = [];
  if (o.tint == null) o.tint = DEFAULTS.tint;
  if (o.ease == null) o.ease = DEFAULTS.ease;
  const data = (Array.isArray(o.items) ? o.items : []).map((it) => (typeof it === 'string' ? { image: it, alt: '' } : it || {}));
  const n = data.length;

  const arrowSvg = (d) =>
    `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const controls =
    o.showControls && n > 1
      ? `<button type="button" class="v-depth__arrow v-depth__arrow--prev" aria-label="${esc(o.prevLabel)}">${arrowSvg('M15 5l-7 7 7 7')}</button>
    <button type="button" class="v-depth__arrow v-depth__arrow--next" aria-label="${esc(o.nextLabel)}">${arrowSvg('M9 5l7 7-7 7')}</button>`
      : '';
  const dots =
    o.showIndicators && n > 1
      ? `<div class="v-depth__dots" role="tablist" aria-label="${esc(o.slidesLabel)}">${data
          .map((_, i) => `<button type="button" role="tab" aria-selected="false" aria-label="${i + 1}" class="v-depth__dot" data-dot="${i}"></button>`)
          .join('')}</div>`
      : '';

  root.classList.add('v-depth');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', o.label);
  if (!root.hasAttribute('tabindex')) root.tabIndex = 0;
  root.style.setProperty('--dc-perspective', `${o.perspective}px`);
  root.innerHTML = `<div class="v-depth__stage">${data
    .map(
      (item, i) =>
        `<button type="button" tabindex="-1" class="v-depth__card" data-card="${i}" aria-label="${i + 1} / ${n}" style="width:${o.cardWidth}px;height:${o.cardHeight}px;border-radius:${o.radius}px"><img class="v-depth__img" src="${esc(
          item.image || '',
        )}" alt="${esc(item.alt || '')}" draggable="false"><span class="v-depth__tint"></span></button>`,
    )
    .join('')}</div>${controls}${dots}`;

  const cards = Array.from(root.querySelectorAll('.v-depth__card'));
  const tints = cards.map((el) => el.querySelector('.v-depth__tint'));
  tints.forEach((tint) => {
    tint.style.background = o.tint;
  });
  const prevBtn = root.querySelector('.v-depth__arrow--prev');
  const nextBtn = root.querySelector('.v-depth__arrow--next');
  const dotEls = Array.from(root.querySelectorAll('.v-depth__dot'));

  let pos = 0;
  let focus = 0;
  let active = -1;
  let scale = 1;
  let raf = 0;
  let wheelTimer = 0;
  let autoTimer = 0;
  let suppressClickUntil = 0;
  let hovered = false;
  let focused = false;
  let drag = null;

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => reduceQuery.matches || document.documentElement.getAttribute('data-motion') === 'reduce';

  const tweenMs = o.duration > 0 ? o.duration : readMs(root, '--v-dur-4', 620);
  const wheelIdle = readMs(root, '--v-dur-1', WHEEL_IDLE_FALLBACK);
  const clickGuard = readMs(root, '--v-dur-1', WHEEL_IDLE_FALLBACK);
  const projectMs = readMs(root, '--v-dur-2', 220);

  function layout(p) {
    if (!n) return;
    const dir = o.tiltDirection === 'left' ? -1 : 1;
    for (let i = 0; i < n; i += 1) {
      const el = cards[i];
      let d = i - p;
      if (o.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }
      const back = Math.max(0, d);
      const az = Math.abs(d);
      const shown = az <= o.visibleCards + 0.5;
      const tz = -o.depth * d;
      const tx = dir * o.spread * d;
      const ry = dir * o.tilt * Math.min(Math.max(d, 0), 1);
      let opacity = d < 0 ? Math.max(0, 1 + d) : 1;
      if (!shown) opacity = 0;
      const brightness = Math.max(0.15, 1 - back * o.falloff);
      const blurPx = o.blur > 0 ? Math.min(o.blur, (back / Math.max(1, o.visibleCards)) * o.blur) : 0;
      const zi = Math.round(2000 - az * 20);
      el.style.transform = `translate(-50%, -50%) scale(${scale}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`;
      el.style.zIndex = String(zi);
      el.style.pointerEvents = shown && opacity > 0.05 ? 'auto' : 'none';
      if (tints[i]) tints[i].style.opacity = Math.min(Math.max(back * o.falloff * 1.25, 0), 0.86).toFixed(3);
    }
  }

  function paintActive(idx) {
    active = idx;
    cards.forEach((el, i) => el.setAttribute('aria-hidden', i === idx ? 'false' : 'true'));
    dotEls.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === idx);
      dot.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
  }

  function notify(idx) {
    if (idx === active) return;
    paintActive(idx);
    if (typeof o.onChange === 'function') o.onChange(idx, data[idx]);
  }

  function killTween() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function tweenTo(target, animate) {
    killTween();
    const from = pos;
    const dur = animate && !isReduced() ? tweenMs : 0;
    if (dur <= 0) {
      pos = n ? ((target % n) + n) % n : target;
      layout(pos);
      return;
    }
    const ease = makeEase(o.ease);
    const t0 = performance.now();
    const tick = () => {
      // Read the clock here instead of trusting the rAF timestamp: some embedded
      // webviews hand rAF a timestamp from a different time origin (e.g. system
      // uptime), which makes (now - t0) hugely negative and the tween never ends.
      const t = Math.min(Math.max((performance.now() - t0) / dur, 0), 1);
      pos = from + (target - from) * ease(t);
      layout(pos);
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        pos = ((target % n) + n) % n;
        layout(pos);
      }
    };
    raf = requestAnimationFrame(tick);
  }

  function setFocus(rawIndex, animate = true) {
    if (!n) return;
    const idx = o.loop ? ((rawIndex % n) + n) % n : Math.min(Math.max(rawIndex, 0), n - 1);
    let delta = idx - pos;
    if (o.loop && n > 1) {
      delta = ((delta % n) + n) % n;
      if (delta > n / 2) delta -= n;
    }
    tweenTo(pos + delta, animate);
    if (idx !== focus) {
      focus = idx;
      notify(idx);
    }
  }

  function navigateBy(step) {
    setFocus(focus + step, true);
  }

  /* ---------- sizing ---------- */
  const ro = new ResizeObserver((entries) => {
    const w = entries[0].contentRect.width;
    const needed = o.cardWidth + Math.abs(o.spread) * 2 + 120;
    scale = Math.min(Math.max(w / needed, 0.4), 1);
    layout(pos);
  });
  ro.observe(root);

  /* ---------- wheel ---------- */
  function onWheel(e) {
    if (n < 2) return;
    e.preventDefault();
    killTween();
    const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const delta = e.deltaMode === 1 ? raw * 24 : raw;
    const step = Math.min(Math.max(delta / (o.cardWidth * 0.9), -0.6), 0.6);
    pos += step;
    layout(pos);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => setFocus(Math.round(pos), true), wheelIdle);
  }
  root.addEventListener('wheel', onWheel, { passive: false });

  /* ---------- drag ---------- */
  function onDown(e) {
    if (n < 2) return;
    killTween();
    drag = { x: e.clientX, startPos: pos, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false, id: e.pointerId };
  }
  function onMove(e) {
    if (!drag) return;
    const stepPx = Math.max(o.cardWidth * 0.55 * scale, 40);
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) {
      drag.moved = true;
      try {
        root.setPointerCapture(drag.id);
      } catch (err) {
        /* pointer capture is best-effort */
      }
    }
    if (!drag.moved) return;
    const now = performance.now();
    const dt = Math.max(now - drag.lastT, 1);
    drag.v = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastT = now;
    pos = drag.startPos - dx / stepPx;
    layout(pos);
  }
  function onUp() {
    const d = drag;
    if (!d) return;
    drag = null;
    if (!d.moved) return;
    suppressClickUntil = performance.now() + clickGuard;
    const stepPx = Math.max(o.cardWidth * 0.55 * scale, 40);
    const projected = pos - Math.max(-0.45, Math.min(0.45, (d.v * projectMs) / stepPx));
    setFocus(Math.round(projected), true);
  }
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);

  /* ---------- clicks + keys ---------- */
  cards.forEach((el, i) => {
    el.addEventListener('click', () => {
      if (performance.now() < suppressClickUntil) return;
      setFocus(i, true);
    });
  });
  if (prevBtn) prevBtn.addEventListener('click', () => navigateBy(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => navigateBy(1));
  dotEls.forEach((dot, i) => dot.addEventListener('click', () => setFocus(i, true)));

  function onKey(e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navigateBy(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigateBy(1);
    }
  }
  root.addEventListener('keydown', onKey);

  /* ---------- autoplay ---------- */
  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = 0;
  }
  function startAuto() {
    stopAuto();
    if (!o.autoplay || n < 2 || isReduced()) return;
    autoTimer = setInterval(() => {
      if (!hovered && !focused) navigateBy(1);
    }, Math.max(o.autoplayDelay, 600));
  }
  const onEnter = () => {
    hovered = true;
  };
  const onLeave = () => {
    hovered = false;
  };
  const onFocusIn = () => {
    focused = true;
  };
  const onFocusOut = () => {
    focused = false;
  };
  root.addEventListener('mouseenter', onEnter);
  root.addEventListener('mouseleave', onLeave);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  startAuto();

  paintActive(0);
  layout(pos);

  const api = {
    destroy() {
      killTween();
      clearTimeout(wheelTimer);
      stopAuto();
      ro.disconnect();
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('mouseenter', onEnter);
      root.removeEventListener('mouseleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      root.innerHTML = '';
      root.classList.remove('v-depth');
      root.removeAttribute('role');
      root.removeAttribute('aria-roledescription');
      root.removeAttribute('aria-label');
      root.style.removeProperty('--dc-perspective');
      if (root.__velaDepthCarousel === api) delete root.__velaDepthCarousel;
    },
    goTo(index, animate = true) {
      setFocus(index, animate);
    },
    next() {
      navigateBy(1);
    },
    prev() {
      navigateBy(-1);
    },
  };
  root.__velaDepthCarousel = api;
  return api;
}
