<script setup>
import './ripple-button.css';

defineProps({
  variant: { type: String, default: 'solid' },
  disabled: { type: Boolean, default: false },
});

function press(event) {
  const button = event.currentTarget;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = button.getBoundingClientRect();
  const wave = document.createElement('span');
  wave.className = 'v-ripple__wave';
  wave.setAttribute('aria-hidden', 'true');
  wave.style.setProperty('--x', `${event.detail === 0 ? rect.width / 2 : event.clientX - rect.left}px`);
  wave.style.setProperty('--y', `${event.detail === 0 ? rect.height / 2 : event.clientY - rect.top}px`);
  button.appendChild(wave);
  wave.addEventListener('animationend', () => wave.remove());
}
</script>

<template>
  <button class="v-ripple" type="button" :data-variant="variant" :disabled="disabled" @click="press">
    <slot>保存更改</slot>
  </button>
</template>
