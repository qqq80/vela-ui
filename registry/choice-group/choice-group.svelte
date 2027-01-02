<script>
  import { untrack } from 'svelte';
  import './choice-group.css';

  let {
    legend = '选择一项',
    type = 'radio',
    name = '',
    options = [],
    defaultValue = undefined,
    disabled = false,
    onchange,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  const groupName = $derived(name || `v-choice-${uid}`);
  let value = $state(untrack(() => (
    type === 'checkbox'
      ? Array.isArray(defaultValue) ? defaultValue : []
      : defaultValue ?? options[0]?.value ?? ''
  )));

  const isChecked = (option) =>
    type === 'checkbox' ? value.includes(option.value) : value === option.value;

  function toggle(option, checked) {
    if (type === 'checkbox') {
      value = checked
        ? [...value, option.value]
        : value.filter((item) => item !== option.value);
      onchange?.(value);
    } else {
      value = option.value;
      onchange?.(value);
    }
  }
</script>

<fieldset class="v-choice" data-type={type} data-disabled={disabled ? 'true' : 'false'}>
  <legend class="v-choice__legend">{legend}</legend>
  {#each options as option (option.value)}
    <label class="v-choice__item" data-disabled={disabled || option.disabled ? 'true' : 'false'}>
      <input
        class="v-choice__input"
        {type}
        name={groupName}
        value={option.value}
        checked={isChecked(option)}
        disabled={disabled || option.disabled}
        onchange={(event) => toggle(option, event.target.checked)}
      />
      <span class="v-choice__mark" aria-hidden="true">
        <svg class="v-choice__check" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 13 4.5 4.5L19 6.5" />
        </svg>
      </span>
      <span class="v-choice__text">
        <span class="v-choice__label">{option.label}</span>
        {#if option.hint}
          <span class="v-choice__hint">{option.hint}</span>
        {/if}
      </span>
    </label>
  {/each}
</fieldset>
