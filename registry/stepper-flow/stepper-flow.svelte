<script>
  import './stepper-flow.css';

  let { steps = [], current = 0, orientation = 'horizontal', label = '步骤' } = $props();
  let items = $derived(steps.map((step) => (typeof step === 'string' ? { label: step } : step)));

  function stateOf(index) {
    if (index < current) return 'done';
    return index === current ? 'active' : 'upcoming';
  }
</script>

<ol class="v-stepper" data-orientation={orientation} aria-label={label}>
  {#each items as step, i (i)}
    <li
      class="v-stepper__item"
      data-state={stateOf(i)}
      aria-current={stateOf(i) === 'active' ? 'step' : undefined}
    >
      <span class="v-stepper__dot" aria-hidden="true">
        {#if stateOf(i) === 'done'}
          <svg viewBox="0 0 16 16"><path d="M3.2 8.4l3.1 3.1 6.5-7" /></svg>
        {:else}
          {i + 1}
        {/if}
      </span>
      <div class="v-stepper__body">
        <span class="v-stepper__label">{step.label}</span>
        {#if step.description}
          <span class="v-stepper__desc">{step.description}</span>
        {/if}
      </div>
    </li>
  {/each}
</ol>
