<script>
  import './ripple-button.css';

  let { variant = 'solid', disabled = false, onclick, children } = $props();

  function press(event) {
    const button = event.currentTarget;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rect = button.getBoundingClientRect();
      const wave = document.createElement('span');
      wave.className = 'v-ripple__wave';
      wave.setAttribute('aria-hidden', 'true');
      wave.style.setProperty('--x', `${event.detail === 0 ? rect.width / 2 : event.clientX - rect.left}px`);
      wave.style.setProperty('--y', `${event.detail === 0 ? rect.height / 2 : event.clientY - rect.top}px`);
      button.appendChild(wave);
      wave.addEventListener('animationend', () => wave.remove());
    }
    onclick?.(event);
  }
</script>

<button class="v-ripple" type="button" data-variant={variant} {disabled} onclick={press}>
  {#if children}
    {@render children()}
  {:else}
    保存更改
  {/if}
</button>
