<script>
  import { untrack } from 'svelte';
  import './toggle-switch.css';

  let {
    label = '开启',
    defaultChecked = false,
    checked = undefined,
    disabled = false,
    size = 'default',
    onchange,
  } = $props();

  const uid = `v-toggle-${Math.random().toString(36).slice(2, 8)}`;
  let inner = $state(untrack(() => defaultChecked));
  let on = $derived(checked === undefined ? inner : checked);

  function handle(event) {
    const next = event.currentTarget.checked;
    inner = next;
    onchange?.(next);
  }
</script>

<label class="v-toggle" for={uid} data-size={size}>
  <input id={uid} type="checkbox" role="switch" checked={on} {disabled} onchange={handle} />
  <span class="v-toggle__track"><span class="v-toggle__knob"></span></span>
  {#if label}<span class="v-toggle__label">{label}</span>{/if}
</label>
