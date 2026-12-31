// Vela UI · scroll-stack
// Framework-agnostic core: initScrollStack(root, options) → { destroy, refresh }
// Cards pin and stack as you scroll; optional smooth wheel glide + snap, blur/tilt/rotation
// while a card is covered. Zero dependencies. Ported from ReactBits "ScrollStack".

const DEFAULTS = {
  items: [],
  itemDistance: 100,
  itemStackDistance: 24,
  stackPosition: '15%',
  itemScale: 0.05,
  baseScale: 0.8,
  dimAmount: 0.2,
  blurAmount: 0,
  tiltAmount: 0,
  rotationAmount: 0,
  holdDistance: 200,
  smoothScroll: true,
  snap: false,
  windowScroll: false,
  label: '堆叠滚动卡片',
  onStackComplete: null,
};

const resolveOffset = (value, size) => {
  if (typeof value === 'number') return value;
  const text = String(value).trim();
  if (text.endsWith('%')) return (parseFloat(text) / 100) * size;
  return parseFloat(text) || 0;
};

const toLength = (value) => (typeof value === 'number' ? `${value}px` : value);

function scrollsInside(node, stop, delta) {
  for (let el = node; el && el !== stop; el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight + 1) continue;
    const overflow = getComputedStyle(el).overflowY;
    if (overflow !== 'auto' && overflow !== 'scroll') continue;
    if (delta > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
  }
  return false;
}

export function initScrollStack(root, options = {}) {
  if (!root) return { destroy() {}, refresh() {} };
  if (root.__velaScrollStack) root.__velaScrollStack.destroy();

  const settings = Object.assign({}, DEFAULTS, options);
  if (settings.label == null) settings.label = DEFAULTS.label;
  const items = (settings.items || []).map((it) => (typeof it === 'string' ? { html: it } : it || {}));
  const windowed = Boolean(settings.windowScroll);

  root.classList.add('v-scroll', windowed ? 'v-scroll--window' : 'v-scroll--contained');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', settings.label);

  const innerHtml = items
    .map((item, index) => {
      const gap = settings.itemDistance - (items.length - index) * settings.itemStackDistance;
      const spacer =
        index > 0 ? `<div aria-hidden="true" style="height:${Math.max(0, gap)}px;margin-top:${Math.min(0, gap)}px"></div>` : '';
      const top = toLength(settings.stackPosition);
      return `${spacer}<div data-stack-slot class="v-scroll__slot" style="top:calc(${top} + ${index * settings.itemStackDistance}px);margin-bottom:${(items.length - 1 - index) * settings.itemStackDistance}px;z-index:${index + 1}"><article class="v-scroll__card${
        item.className ? ` ${item.className}` : ''
      }">${item.html || ''}<span class="v-scroll__shade" aria-hidden="true"></span></article></div>`;
    })
    .join('');
  root.innerHTML = `<div class="v-scroll__inner">${innerHtml}<div class="v-scroll__end" aria-hidden="true"></div></div>`;

  const inner = root.querySelector('.v-scroll__inner');
  const end = root.querySelector('.v-scroll__end');
  const target = windowed ? window : root;
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dur1 = parseFloat(getComputedStyle(root).getPropertyValue('--v-dur-1'));
  const settleDelay = Number.isFinite(dur1) && dur1 > 0 ? dur1 : 120;
  const cache = new Map();
  let frame = 0;
  let glide = 0;
  let rest = 0;
  let complete = false;
  let gliding = false;
  let pressed = false;
  let current = 0;
  let goal = 0;
  let written = 0;
  let last = 0;
  let points = [];
  let reach = 0;

  const readScroll = () => (windowed ? window.scrollY : root.scrollTop);
  const maxScroll = () =>
    windowed ? document.documentElement.scrollHeight - window.innerHeight : root.scrollHeight - root.clientHeight;
  const writeScroll = (value) => {
    written = value;
    window.scrollTo({ top: value, behavior: 'instant' });
  };
  const write = (key, value, apply) => {
    if (cache.get(key) === value) return false;
    cache.set(key, value);
    apply(value);
    return true;
  };

  function update() {
    frame = 0;
    const slots = Array.from(inner.children).filter((child) => child.hasAttribute('data-stack-slot'));
    if (!slots.length) return;

    const viewHeight = windowed ? window.innerHeight : root.clientHeight;
    const viewTop = windowed ? 0 : root.getBoundingClientRect().top + root.clientTop;
    const stackTop = resolveOffset(settings.stackPosition, viewHeight);
    const offset = settings.itemStackDistance;
    const heights = slots.map((slot) => slot.offsetHeight);
    const tops = slots.map((slot) => slot.getBoundingClientRect().top);
    const lastPin = stackTop + (slots.length - 1) * offset;
    const padTop = windowed ? 0 : stackTop;
    const endHeight = settings.holdDistance + (windowed ? 0 : Math.max(0, viewHeight - lastPin - heights[heights.length - 1]));

    let moved = write('padTop', padTop, (value) => {
      inner.style.paddingTop = `${value}px`;
    });
    moved =
      write('endHeight', endHeight, (value) => {
        end.style.height = `${value}px`;
      }) || moved;

    let flow = inner.getBoundingClientRect().top - viewTop + readScroll() + padTop;
    points = heights.map((height, i) => {
      const point = flow - stackTop - i * offset;
      flow += height + settings.itemDistance;
      return point;
    });
    reach = Math.max(40, (heights[0] + settings.itemDistance - offset) / 2);

    const depths = slots.map(() => 0);
    let lastCover = 0;
    for (let j = 1; j < slots.length; j += 1) {
      const pinBefore = viewTop + stackTop + (j - 1) * offset;
      const start = pinBefore + heights[j - 1];
      const span = Math.max(1, start - pinBefore - offset);
      const cover = Math.min(1, Math.max(0, (start - tops[j]) / span));
      for (let i = 0; i < j; i += 1) depths[i] += cover;
      lastCover = cover;
    }

    const dimStep = Math.min(Math.max(settings.dimAmount, 0), 1);
    slots.forEach((slot, i) => {
      const card = slot.firstElementChild;
      if (!card) return;
      const depth = depths[i];
      const lean = Math.min(depth, 1);
      const scale = Math.max(Math.min(settings.baseScale, 1), 1 - depth * settings.itemScale);
      const tilt = -lean * settings.tiltAmount;
      const turn = lean * settings.rotationAmount * (i % 2 ? -1 : 1);
      const blur = depth * settings.blurAmount;
      const dim = 1 - Math.pow(1 - dimStep, depth);
      const transform =
        depth < 0.0005 ? '' : `perspective(1200px) rotateX(${tilt.toFixed(2)}deg) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      write(`transform${i}`, transform, (value) => {
        card.style.transform = value;
      });
      write(`filter${i}`, blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : '', (value) => {
        card.style.filter = value;
      });
      write(`dim${i}`, dim.toFixed(3), (value) => {
        card.style.setProperty('--scroll-dim', value);
      });
    });

    const done = slots.length > 1 && lastCover >= 0.999;
    if (done !== complete) {
      complete = done;
      if (done && typeof settings.onStackComplete === 'function') settings.onStackComplete();
    }
    if (moved) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function step() {
    // performance.now() rather than the rAF timestamp: glideTo seeds `last` from
    // performance.now(), so mixing in a rAF clock from another origin breaks dt.
    const now = performance.now();
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    if (Math.abs(readScroll() - written) > 2) {
      gliding = false;
      glide = 0;
      settleSoon();
      return;
    }
    current += (goal - current) * (1 - Math.pow(0.9, dt * 60));
    if (Math.abs(goal - current) < 0.5) current = goal;
    writeScroll(current);
    if (current === goal) {
      gliding = false;
      glide = 0;
      settleSoon();
      return;
    }
    glide = requestAnimationFrame(step);
  }

  function glideTo(value) {
    goal = Math.min(Math.max(value, 0), maxScroll());
    if (reduceQuery.matches) {
      writeScroll(goal);
      return;
    }
    if (gliding) return;
    gliding = true;
    current = readScroll();
    written = current;
    last = performance.now();
    glide = requestAnimationFrame(step);
  }

  function settle() {
    rest = 0;
    if (!settings.snap || gliding || pressed || !points.length) return;
    const now = readScroll();
    const nearest = points.reduce((best, point) => (Math.abs(point - now) < Math.abs(best - now) ? point : best));
    const gap = Math.abs(nearest - now);
    if (gap > 1 && gap < reach) glideTo(nearest);
  }

  function settleSoon() {
    window.clearTimeout(rest);
    rest = window.setTimeout(settle, settleDelay);
  }

  function onScroll() {
    schedule();
    if (!gliding) settleSoon();
  }

  function onWheel(event) {
    if (!settings.smoothScroll || reduceQuery.matches || event.defaultPrevented || event.ctrlKey) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const page = windowed ? window.innerHeight : root.clientHeight;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? page : 1);
    if (!delta || scrollsInside(event.target, windowed ? document.body : root, delta)) return;
    const base = gliding ? goal : readScroll();
    if ((delta < 0 && base <= 0) || (delta > 0 && base >= maxScroll() - 0.5)) return;
    event.preventDefault();
    window.clearTimeout(rest);
    glideTo(base + delta);
  }

  function onPress() {
    pressed = true;
    window.clearTimeout(rest);
  }
  function onRelease() {
    if (!pressed) return;
    pressed = false;
    settleSoon();
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(root);
  observer.observe(inner);
  target.addEventListener('scroll', onScroll, { passive: true });
  target.addEventListener('wheel', onWheel, { passive: false });
  target.addEventListener('pointerdown', onPress, { passive: true });
  window.addEventListener('pointerup', onRelease, { passive: true });
  window.addEventListener('pointercancel', onRelease, { passive: true });
  window.addEventListener('resize', schedule);
  update();

  const api = {
    refresh: schedule,
    destroy() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glide);
      window.clearTimeout(rest);
      observer.disconnect();
      target.removeEventListener('scroll', onScroll);
      target.removeEventListener('wheel', onWheel);
      target.removeEventListener('pointerdown', onPress);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      window.removeEventListener('resize', schedule);
      root.innerHTML = '';
      root.classList.remove('v-scroll', 'v-scroll--window', 'v-scroll--contained');
      root.removeAttribute('role');
      root.removeAttribute('aria-label');
      if (root.__velaScrollStack === api) delete root.__velaScrollStack;
    },
  };
  root.__velaScrollStack = api;
  return api;
}
