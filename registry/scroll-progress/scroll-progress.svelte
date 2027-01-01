<script>
  import { onMount } from 'svelte';
  import './scroll-progress.css';

  let { variant = 'default' } = $props();
  let pct = $state(0);
  let ticking = false;

  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  onMount(() => {
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  });
</script>

<div
  class="v-sprog"
  data-variant={variant}
  role="progressbar"
  aria-label="页面阅读进度"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={pct}
>
  <div class="v-sprog__bar" style="transform: scaleX({pct / 100})"></div>
</div>
