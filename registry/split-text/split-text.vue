<script setup>
import './split-text.css';

defineProps({
  text: { type: String, default: '' },
  by: { type: String, default: 'char' },
  as: { type: String, default: 'span' },
  className: { type: String, default: '' },
});

function units(text, by) {
  return by === 'word' ? text.split(/\s+/).filter(Boolean) : Array.from(text.replace(/ /g, '\u00A0'));
}
</script>

<template>
  <component :is="as" :class="['v-split', className]" :data-by="by">
    <span class="v-split__sr">{{ text }}</span>
    <span
      v-for="(unit, i) in units(text, by)"
      :key="`${unit}-${i}`"
      class="v-split__unit"
      :style="{ '--i': i }"
      aria-hidden="true"
    >{{ unit }}</span>
  </component>
</template>
