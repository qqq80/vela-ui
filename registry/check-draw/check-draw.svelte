<script>
  import { untrack } from 'svelte';
  import './check-draw.css';

  let { label, defaultChecked = false, size = 'default', onchange } = $props();

  const uid = `v-check-${Math.random().toString(36).slice(2, 8)}`;
  let checked = $state(untrack(() => defaultChecked));

  function handle(event) {
    checked = event.currentTarget.checked;
    onchange?.(checked);
  }
</script>

<label class="v-check" for={uid} data-size={size}>
  <input id={uid} type="checkbox" {checked} onchange={handle} />
  <span class="v-check__box">
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2.2 7.4 L5.6 10.8 L11.8 3.4" />
    </svg>
  </span>
  <span class="v-check__label">{label}</span>
</label>
