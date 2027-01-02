<script>
  import './spinner.css';

  let { size = 'md', tone = 'accent', label = '加载中' } = $props();
</script>

<span class="v-spinner" data-size={size} data-tone={tone} role="status" aria-live="polite">
  <svg class="v-spinner__ring" viewBox="0 0 24 24" aria-hidden="true">
    <circle class="v-spinner__track" cx="12" cy="12" r="9" />
    <circle class="v-spinner__arc" cx="12" cy="12" r="9" />
  </svg>
  <span class="v-spinner__label">{label}</span>
</span>
