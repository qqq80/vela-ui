<script setup>
import './aurora-bg.css';

defineProps({
  variant: { type: String, default: 'default' },
  className: { type: String, default: '' },
});
</script>

<template>
  <section :class="['v-aurora', className]" :data-variant="variant">
    <div class="v-aurora__field" aria-hidden="true">
      <span class="v-aurora__blob v-aurora__blob--a"></span>
      <span class="v-aurora__blob v-aurora__blob--b"></span>
      <span class="v-aurora__blob v-aurora__blob--c"></span>
    </div>
    <div class="v-aurora__content"><slot /></div>
  </section>
</template>
