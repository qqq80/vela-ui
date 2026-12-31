<script>
  import './text-scramble.css';

  const GLYPHS = '!<>-_\\/[]{}=+*^?#';

  function tokenMs(name, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith('ms') ? n : n * 1000;
  }

  let { text = '', size = 'default', duration = null } = $props();

  let root;
  let out;
  let busy = false;

  function run() {
    if (busy || !out) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busy = true;
    root.classList.add('is-scrambling');
    const chars = Array.from(text);
    const total = duration ?? tokenMs('--v-dur-4', 620);
    const start = performance.now();

    function tick(now) {
      const t = now - start;
      let frame = '';
      for (let i = 0; i < chars.length; i += 1) {
        const revealAt = (i / chars.length) * total;
        frame += t >= revealAt ? chars[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      out.textContent = frame;
      if (t < total) {
        requestAnimationFrame(tick);
      } else {
        out.textContent = text;
        root.classList.remove('is-scrambling');
        busy = false;
      }
    }
    requestAnimationFrame(tick);
  }
</script>

<!-- svelte-ignore a11y_unknown_role, a11y_no_noninteractive_tabindex, a11y_no_static_element_interactions -->
<span class="v-scramble" bind:this={root} role="text" tabindex="0" aria-label={text} data-size={size} onpointerenter={run} onfocus={run}>
  <span class="v-scramble__inner" bind:this={out} aria-hidden="true">{text}</span>
</span>
