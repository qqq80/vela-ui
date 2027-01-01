<script>
  import './progress-meter.css';

  let { value = 0, max = 100, label = '进度', variant = 'bar', showValue = true } = $props();
  let safeMax = $derived(max > 0 ? max : 100);
  let display = $derived(Math.round(Math.min(100, Math.max(0, (value / safeMax) * 100))));
</script>

<div
  class="v-progress"
  data-variant={variant}
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={safeMax}
  aria-valuenow={value}
  aria-label={label}
  style={`--value: ${display}`}
>
  {#if variant === 'ring'}
    <svg class="v-progress__svg" viewBox="0 0 48 48" aria-hidden="true">
      <circle class="v-progress__track" cx="24" cy="24" r="20" pathLength="100" />
      <circle class="v-progress__fill" cx="24" cy="24" r="20" pathLength="100" />
    </svg>
    {#if showValue}
      <span class="v-progress__num" aria-hidden="true">{display}%</span>
    {/if}
  {:else}
    <span class="v-progress__bar" aria-hidden="true">
      <span class="v-progress__bar-fill" style={`width: ${display}%`}></span>
    </span>
    {#if showValue}
      <span class="v-progress__num" aria-hidden="true">{display}%</span>
    {/if}
  {/if}
</div>
