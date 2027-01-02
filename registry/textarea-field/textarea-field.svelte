<script>
  import { untrack } from 'svelte';
  import './textarea-field.css';

  let {
    label = '备注',
    defaultValue = '',
    rows = 3,
    maxLength = 200,
    hint = '',
    error = '',
    disabled = false,
    onchange,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let length = $state(untrack(() => defaultValue.length));
  let message = $derived(error || hint);

  function oninput(event) {
    length = event.target.value.length;
    onchange?.(event.target.value);
  }
</script>

<label class="v-area" data-invalid={error ? 'true' : 'false'} data-disabled={disabled ? 'true' : 'false'}>
  <span class="v-area__control">
    <textarea
      class="v-area__input"
      placeholder=" "
      {rows}
      maxlength={maxLength}
      value={defaultValue}
      {disabled}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={message ? `${uid}-msg` : undefined}
      oninput={oninput}
    ></textarea>
    <span class="v-area__label">{label}</span>
  </span>
  <span class="v-area__foot">
    <span class="v-area__msg" id={`${uid}-msg`} role={error ? 'alert' : undefined}>{message}</span>
    {#if maxLength}
      <span class="v-area__count" data-limit={length >= maxLength ? 'true' : 'false'} aria-hidden="true">
        {length} / {maxLength}
      </span>
    {/if}
  </span>
</label>
