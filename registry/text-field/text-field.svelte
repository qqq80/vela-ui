<script>
  import './text-field.css';

  let {
    label = '',
    type = 'text',
    defaultValue = '',
    error = '',
    hint = '',
    disabled = false,
    variant = 'default',
    onchange,
  } = $props();
  const uid = $props.id();
</script>

<label
  class="v-field"
  data-variant={variant}
  data-invalid={error ? 'true' : 'false'}
  data-disabled={disabled ? 'true' : 'false'}
>
  <span class="v-field__control">
    <input
      class="v-field__input"
      {type}
      placeholder=" "
      value={defaultValue}
      {disabled}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error || hint ? uid : undefined}
      oninput={(event) => onchange?.(event.target.value)}
    />
    <span class="v-field__label">{label}</span>
  </span>
  {#if error || hint}
    <span class="v-field__msg" id={uid} role={error ? 'alert' : undefined}>{error || hint}</span>
  {/if}
</label>
