<script>
  import './copy-button.css';

  function tokenMs(name, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith('ms') ? n : n * 1000;
  }

  let { value = '', label = '复制', copiedLabel = '已复制', variant = 'default', oncopied } = $props();

  let copied = $state(false);
  let timer;

  function copy() {
    // Flip the state first so feedback is immediate; a blocked clipboard is swallowed on purpose.
    copied = true;
    oncopied?.(value);
    navigator.clipboard?.writeText(value).catch(() => {});
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), tokenMs('--v-dur-4', 620) * 3);
  }
</script>

<button class="v-copy" type="button" data-variant={variant} data-copied={copied} onclick={copy}>
  <span class="v-copy__icon" aria-hidden="true">
    <svg class="v-copy__copy" viewBox="0 0 16 16">
      <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
      <path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
    </svg>
    <svg class="v-copy__check" viewBox="0 0 16 16">
      <path d="M3 8.6 6.4 12 13 4.6" />
    </svg>
  </span>
  <span class="v-copy__label">{copied ? copiedLabel : label}</span>
  <span class="v-copy__live" role="status" aria-live="polite">{copied ? `已复制 ${value}` : ''}</span>
</button>
