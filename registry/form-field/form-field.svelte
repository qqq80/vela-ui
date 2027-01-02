<script>
  import { untrack } from 'svelte';
  import './form-field.css';

  let {
    label = '字段名称',
    hint = '',
    error = '',
    required = false,
    type = 'text',
    placeholder = '请输入',
    defaultValue = '',
    disabled = false,
    onchange,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let value = $state(untrack(() => defaultValue));
  let message = $derived(error || hint);
</script>

<label
  class="v-field"
  data-invalid={error ? 'true' : 'false'}
  data-disabled={disabled ? 'true' : 'false'}
  data-required={required ? 'true' : 'false'}
>
  <span class="v-field__head">
    <span class="v-field__label">{label}</span>
    {#if required}
      <span class="v-field__req" aria-hidden="true">必填</span>
    {/if}
  </span>
  <input
    class="v-field__input"
    id={`${uid}-input`}
    {type}
    {placeholder}
    value={value}
    {required}
    {disabled}
    aria-invalid={error ? 'true' : undefined}
    aria-describedby={message ? `${uid}-msg` : undefined}
    oninput={(event) => {
      value = event.target.value;
      onchange?.(value);
    }}
  />
  {#if message}
    <span class="v-field__foot">
      <span class="v-field__msg" id={`${uid}-msg`} aria-live={error ? 'assertive' : 'polite'}>{message}</span>
    </span>
  {/if}
</label>
