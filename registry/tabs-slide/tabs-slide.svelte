<script>
  import { tick, untrack } from 'svelte';
  import './tabs-slide.css';

  let { tabs = [], defaultIndex = 0, size = 'default' } = $props();

  const uid = `v-tabs-${Math.random().toString(36).slice(2, 8)}`;
  let index = $state(untrack(() => defaultIndex));
  let pill = $state();
  let tabEls = $state([]);

  function place() {
    const active = tabEls[index];
    if (!active || !pill) return;
    pill.style.setProperty('--x', `${active.offsetLeft}px`);
    pill.style.setProperty('--w', `${active.offsetWidth}px`);
  }

  function select(i) {
    index = i;
  }

  function onKeydown(event) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key) || !tabs.length) return;
    event.preventDefault();
    const len = tabs.length;
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % len;
    if (event.key === 'ArrowLeft') next = (index - 1 + len) % len;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = len - 1;
    select(next);
    tick().then(() => tabEls[next]?.focus());
  }

  $effect(() => {
    index;
    tabs.length;
    tick().then(place);
  });

  $effect(() => {
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  });
</script>

<div class="v-tabs" data-size={size}>
  <div class="v-tabs__list" role="tablist" tabindex="-1" onkeydown={onKeydown}>
    <span class="v-tabs__pill" aria-hidden="true" bind:this={pill}></span>
    {#each tabs as tab, i (tab.id ?? tab.label)}
      <button
        bind:this={tabEls[i]}
        class="v-tabs__tab"
        type="button"
        role="tab"
        id={`${uid}-tab-${i}`}
        aria-selected={i === index}
        aria-controls={`${uid}-panel-${i}`}
        tabindex={i === index ? 0 : -1}
        onclick={() => select(i)}
      >
        {tab.label}
      </button>
    {/each}
  </div>
  <div class="v-tabs__panels">
    {#each tabs as tab, i (tab.id ?? tab.label)}
      <div
        class={`v-tabs__panel${i === index ? ' is-active' : ''}`}
        role="tabpanel"
        id={`${uid}-panel-${i}`}
        aria-labelledby={`${uid}-tab-${i}`}
        hidden={i !== index}
      >
        <strong>{tab.label}</strong>{tab.content}
      </div>
    {/each}
  </div>
</div>
