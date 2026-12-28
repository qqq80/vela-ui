<script setup>
import './magnetic-button.css';

const props = defineProps({
  variant: { type: String, default: 'solid' },
  pull: { type: Number, default: 10 },
});

function move(event) {
  const root = event.currentTarget;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = root.querySelector('.v-magnet__btn');
  const box = root.getBoundingClientRect();
  const dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
  const dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
  root.classList.add('is-active');
  button.style.setProperty('--mx', `${(dx * props.pull).toFixed(1)}px`);
  button.style.setProperty('--my', `${(dy * props.pull).toFixed(1)}px`);
}

function reset(event) {
  const root = event.currentTarget;
  root.classList.remove('is-active');
  const button = root.querySelector('.v-magnet__btn');
  button.style.setProperty('--mx', '0px');
  button.style.setProperty('--my', '0px');
}
</script>

<template>
  <span class="v-magnet" @pointermove="move" @pointerleave="reset">
    <button class="v-magnet__btn" type="button" :data-variant="variant">
      <slot>开始使用</slot>
    </button>
  </span>
</template>
