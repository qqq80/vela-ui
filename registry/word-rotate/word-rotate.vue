<script setup>
import { computed } from 'vue';
import './word-rotate.css';

const props = defineProps({
  words: { type: Array, default: () => [] },
  size: { type: String, default: 'default' },
});

const list = computed(() => (props.words.length ? [...props.words, props.words[0]] : []));
const count = computed(() => props.words.length || 1);
</script>

<template>
  <span class="v-rotate" role="text" :aria-label="words.join('、')" :data-size="size" :style="{ '--v-rotate-n': count }">
    <span class="v-rotate__list" aria-hidden="true">
      <span v-for="(word, index) in list" :key="`${word}-${index}`" class="v-rotate__word">{{ word }}</span>
    </span>
  </span>
</template>
