<script>
  import './toast-stack.css';

  let { max = 3, duration = 3720 } = $props();

  let items = $state([]);
  const timers = new Map();
  let seed = 0;

  export function push({ variant = 'info', title, description } = {}) {
    const id = ++seed;
    items = [
      ...items.slice(-(max - 1)),
      { id, variant, title, description, entering: true, leaving: false },
    ];
    timers.set(id, setTimeout(() => remove(id), duration));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const item = items.find((entry) => entry.id === id);
        if (item) item.entering = false;
      });
    });
  }

  function remove(id) {
    items = items.map((item) => (item.id === id ? { ...item, leaving: true } : item));
    const timer = setTimeout(() => {
      items = items.filter((item) => item.id !== id);
      timers.delete(`x-${id}`);
    }, 240);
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
