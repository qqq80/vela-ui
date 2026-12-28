<script>
  import { untrack } from 'svelte';
  import './theme-toggle.css';

  let {
    label = '深色外观',
    defaultChecked = false,
    checked = undefined,
    disabled = false,
    size = 'default',
    onchange,
  } = $props();

  const uid = `v-theme-${Math.random().toString(36).slice(2, 8)}`;
  let inner = $state(untrack(() => defaultChecked));
  let on = $derived(checked === undefined ? inner : checked);

  function handle(event) {
    const next = event.currentTarget.checked;
    inner = next;
    onchange?.(next);
  }
</script>

<label class="v-theme" for={uid} data-size={size}>
  <input id={uid} type="checkbox" role="switch" aria-label={label} checked={on} {disabled} onchange={handle} />
  <span class="v-theme__track">
    <span class="v-theme__knob">
      <svg class="v-theme__icon v-theme__icon--sun" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="3.1" />
        <path d="M8 1.2v1.7M8 13.1v1.7M1.2 8h1.7M13.1 8h1.7M3.2 3.2l1.2 1.2M11.6 11.6l1.2 1.2M12.8 3.2l-1.2 1.2M4.4 11.6l-1.2 1.2" />
      </svg>
      <svg class="v-theme__icon v-theme__icon--moon" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M13.2 9.6A5.5 5.5 0 0 1 6.4 2.8a5.8 5.8 0 1 0 6.8 6.8Z" />
      </svg>
    </span>
  </span>
  {#if label}<span class="v-theme__label">{label}</span>{/if}
</label>
