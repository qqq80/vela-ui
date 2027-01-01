<script setup>
import './meteors.css';

defineProps({
  count: { type: Number, default: 6 },
});
</script>

<template>
  <div class="v-meteor" aria-hidden="true">
    <span v-for="i in count" :key="i" class="v-meteor__star" :style="{ '--i': i - 1 }" />
  </div>
</template>
