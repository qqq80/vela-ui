<script setup>
import './timeline-rail.css';

defineProps({
  items: { type: Array, default: () => [] },
});
</script>

<template>
  <ol class="v-timeline">
    <li
      v-for="(item, index) in items"
      :key="`${item.title}-${index}`"
      class="v-timeline__item"
      :data-active="item.current ? 'true' : undefined"
    >
      <span class="v-timeline__dot" aria-hidden="true"></span>
      <div class="v-timeline__body">
        <time v-if="item.time" class="v-timeline__time">{{ item.time }}</time>
        <p class="v-timeline__title">{{ item.title }}</p>
        <p v-if="item.description" class="v-timeline__desc">{{ item.description }}</p>
      </div>
    </li>
  </ol>
</template>
