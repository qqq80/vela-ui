<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import './typewriter.css';

const props = defineProps({
  text: { type: String, default: '' },
  speed: { type: Number, default: 60 },
  size: { type: String, default: 'default' },
});
const emit = defineEmits(['done']);
const shown = ref('');
const done = ref(false);
let timer;

function start() {
  clearInterval(timer);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = props.text;
    done.value = true;
    emit('done');
    return;
  }
  let index = 0;
  shown.value = '';
  done.value = false;
  timer = setInterval(() => {
    index += 1;
    shown.value = props.text.slice(0, index);
    if (index >= props.text.length) {
      clearInterval(timer);
      done.value = true;
      emit('done');
    }
  }, props.speed);
}

onMounted(start);
watch(() => [props.text, props.speed], start);
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <p class="v-type" role="text" :aria-label="text" :data-size="size" :data-done="String(done)">
    <span class="v-type__text" aria-hidden="true">{{ shown }}</span>
    <span class="v-type__caret" aria-hidden="true"></span>
  </p>
</template>
