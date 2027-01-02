<script>
  import { untrack } from 'svelte';
  import './select-field.css';

  let {
    label = '选择一项',
    options = [],
    defaultValue = '',
    disabled = false,
    onchange,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let open = $state(false);
  let value = $state(untrack(() => defaultValue));
  let active = $state(0);
  let rootEl = $state(null);
  let buttonEl = $state(null);
  let selected = $derived(options.find((option) => option.value === value) || null);

  $effect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (rootEl && !rootEl.contains(event.target)) open = false;
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  });

  function openList() {
    const index = options.findIndex((option) => option.value === value);
    active = index >= 0 ? index : 0;
    open = true;
  }

  function commit(index) {
    const option = options[index];
    if (!option) return;
    value = option.value;
    open = false;
    onchange?.(option.value);
    buttonEl?.focus();
  }

  function onKeydown(event) {
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return openList();
      const step = key === 'ArrowDown' ? 1 : -1;
      active = Math.min(options.length - 1, Math.max(0, active + step));
    } else if (key === 'Home' || key === 'End') {
      if (!open) return;
      event.preventDefault();
      active = key === 'Home' ? 0 : options.length - 1;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) commit(active);
      else openList();
    } else if (key === 'Escape') {
      if (!open) return;
      event.preventDefault();
      open = false;
    } else if (key.length === 1 && /\S/.test(key)) {
      const char = key.toLowerCase();
      const start = open ? active + 1 : 0;
      const hit = options.findIndex((option, offset) => {
        const index = (start + offset) % options.length;
        return String(options[index].label).toLowerCase().startsWith(char);
      });
      if (hit === -1) return;
      const index = (start + hit) % options.length;
      if (open) active = index;
      else commit(index);
    }
  }
</script>

<div
  bind:this={rootEl}
  class="v-select"
  data-open={open ? 'true' : 'false'}
  data-filled={selected ? 'true' : 'false'}
  data-disabled={disabled ? 'true' : 'false'}
>
  <button
    bind:this={buttonEl}
    class="v-select__control"
    type="button"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded={open ? 'true' : 'false'}
    aria-controls={`${uid}-list`}
    aria-labelledby={`${uid}-label`}
    aria-activedescendant={open ? `${uid}-opt-${active}` : undefined}
    {disabled}
    onclick={() => (open ? (open = false) : openList())}
    onkeydown={onKeydown}
  >
    <span class="v-select__value">{selected ? selected.label : ''}</span>
    <span class="v-select__label" id={`${uid}-label`}>{label}</span>
    <svg class="v-select__chevron" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </button>
  <ul class="v-select__list" id={`${uid}-list`} role="listbox" aria-labelledby={`${uid}-label`} hidden={!open}>
    {#each options as option, index (option.value)}
      <!-- svelte-ignore a11y_click_events_have_key_events (keyboard is handled on the combobox, per ARIA listbox pattern) -->
      <li
        id={`${uid}-opt-${index}`}
        class="v-select__opt"
        role="option"
        aria-selected={option.value === value ? 'true' : 'false'}
        data-active={index === active ? 'true' : 'false'}
        onpointermove={() => (active = index)}
        onclick={() => commit(index)}
      >
        <span>{option.label}</span>
        <svg class="v-select__check" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12 5 5 9-10" />
        </svg>
      </li>
    {/each}
  </ul>
</div>
