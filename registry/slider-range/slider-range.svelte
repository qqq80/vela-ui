<script>
  import { untrack } from 'svelte';
  import './slider-range.css';

  let {
    label = '',
    min = 0,
    max = 100,
    step = 1,
    defaultValue = 50,
    suffix = '',
    disabled = false,
    onchange,
  } = $props();
  const uid = $props.id();
  let inner = $state(untrack(() => defaultValue));
  let pct = $derived.by(() => {
    const span = max - min;
    return span > 0 ? Math.min(100, Math.max(0, ((inner - min) / span) * 100)) : 0;
  });
</script>

<div class="v-range" data-disabled={disabled ? 'true' : 'false'}>
  <div class="v-range__head">
    <label class="v-range__label" for={uid}>{label}</label>
    <output class="v-range__value" for={uid}>{inner}{suffix}</output>
  </div>
  <input
    id={uid}
    class="v-range__input"
    type="range"
    {min}
    {max}
    {step}
    value={inner}
    {disabled}
    style={`--fill: ${pct}%`}
    oninput={(event) => {
      inner = Number(event.target.value);
      onchange?.(inner);
    }}
  />
</div>
