<script>
  import './toast-stack.css';

  function tokenMs(name, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith('ms') ? n : n * 1000;
  }

  let { max = 3, duration = null } = $props();

  let items = $state([]);
  const timers = new Map();
  let seed = 0;

  export function push({ variant = 'info', title, description } = {}) {
    const id = ++seed;
    const ttl = duration ?? tokenMs('--v-dur-4', 620) * 6;
    items = [
      ...items.slice(-(max - 1)),
      { id, variant, title, description, ttl, entering: true, leaving: false },
    ];
    timers.set(id, setTimeout(() => remove(id), ttl));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const item = items.find((entry) => entry.id === id);
        if (item) item.entering = false;
      });
    });
  }

  function remove(id) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    items = items.map((item) => (item.id === id ? { ...item, leaving: true } : item));
    const timer = setTimeout(() => {
      items = items.filter((item) => item.id !== id);
      timers.delete(`x-${id}`);
    }, tokenMs('--v-dur-2', 220) + 16);
    timers.set(`x-${id}`, timer);
  }

  $effect(() => {
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  });
</script>

<div class="v-toasts" role="region" aria-label="通知" aria-live="polite">
  {#each items as item (item.id)}
    <div
      class={`v-toast${item.entering ? ' is-entering' : ''}${item.leaving ? ' is-leaving' : ''}`}
      data-variant={item.variant}
      style={`--v-toast-ttl: ${item.ttl}ms`}
      role={item.variant === 'error' ? 'alert' : 'status'}
    >
      <span class="v-toast__dot" aria-hidden="true"></span>
      <div class="v-toast__text">
        <p class="v-toast__title">{item.title}</p>
        {#if item.description}<p class="v-toast__desc">{item.description}</p>{/if}
      </div>
      <button class="v-toast__close" type="button" aria-label="关闭通知" onclick={() => remove(item.id)}>
        ×
      </button>
      <span class="v-toast__timer" aria-hidden="true"></span>
    </div>
  {/each}
</div>
