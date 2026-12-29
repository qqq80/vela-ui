<script setup>
import { nextTick, ref, watch } from 'vue';
import './lightbox.css';

const props = defineProps({
  src: { type: String, default: '' },
  thumb: { type: String, default: '' },
  alt: { type: String, default: '预览图片' },
  caption: { type: String, default: '' },
  label: { type: String, default: '放大查看' },
});
const open = ref(false);
const dialog = ref(null);

watch(open, (next) => {
  nextTick(() => {
    const node = dialog.value;
    if (!node) return;
    if (next && !node.open) node.showModal();
    if (!next && node.open) node.close();
  });
});

function onBackdrop(event) {
  if (event.target === dialog.value) open.value = false;
}
</script>

<template>
  <figure class="v-lb">
    <button class="v-lb__thumb" type="button" :aria-label="`${label}：${alt}`" @click="open = true">
      <img :src="thumb || src" :alt="alt" />
    </button>
    <figcaption v-if="caption" class="v-lb__cap">{{ caption }}</figcaption>
    <dialog class="v-lb__dialog" ref="dialog" :aria-label="alt" @close="open = false" @click="onBackdrop">
      <button class="v-lb__close" type="button" aria-label="关闭预览" @click="open = false">
        <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
      </button>
      <img class="v-lb__full" :src="src" :alt="alt" />
      <p v-if="caption" class="v-lb__dialogcap">{{ caption }}</p>
    </dialog>
  </figure>
</template>
