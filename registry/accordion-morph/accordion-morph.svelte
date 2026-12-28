<script>
  import { untrack } from 'svelte';
  import './accordion-morph.css';

  let { items = [], defaultOpen = 0 } = $props();

  const uid = `v-acc-${Math.random().toString(36).slice(2, 8)}`;
  let open = $state(untrack(() => defaultOpen));

  function toggle(index) {
    open = open === index ? -1 : index;
  }
</script>

<div class="v-accordion">
  {#each items as item, index}
    <div class={`v-accordion__item${open === index ? ' is-open' : ''}`}>
      <button
        class="v-accordion__trigger"
        type="button"
        id={`${uid}-${index}-trigger`}
        aria-expanded={open === index}
        aria-controls={`${uid}-${index}-panel`}
        onclick={() => toggle(index)}
      >
        {item.title}
        <svg class="v-accordion__icon" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M4 7 L9 12 L14 7" />
        </svg>
      </button>
      <div
        class="v-accordion__panel"
        id={`${uid}-${index}-panel`}
        role="region"
        aria-labelledby={`${uid}-${index}-trigger`}
      >
        <div class="v-accordion__inner">
          <p class="v-accordion__content">{item.content}</p>
        </div>
      </div>
    </div>
  {/each}
</div>
