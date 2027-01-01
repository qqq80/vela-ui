<script setup>
import { computed } from 'vue';
import './avatar-stack.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  max: { type: Number, default: 4 },
  size: { type: String, default: 'default' },
  label: { type: String, default: '成员' },
});

const people = computed(() => props.items.map((item) => (typeof item === 'string' ? { name: item } : item)));
const shown = computed(() => people.value.slice(0, Math.max(1, props.max)));
const rest = computed(() => people.value.length - shown.value.length);
</script>

<template>
  <ul class="v-avatars" :data-size="size" :aria-label="label">
    <li v-for="(person, index) in shown" :key="`${person.name || 'member'}-${index}`" class="v-avatars__item">
      <img v-if="person.src" class="v-avatars__img" :src="person.src" :alt="person.name || ''" />
      <span v-else class="v-avatars__initials" role="img" :aria-label="person.name || ''">
        {{ (person.name || '?').trim().slice(0, 2) }}
      </span>
      <span v-if="person.status" class="v-avatars__status" :data-status="person.status" aria-hidden="true"></span>
    </li>
    <li v-if="rest > 0" class="v-avatars__item">
      <span class="v-avatars__more" :aria-label="`还有 ${rest} 位成员`">+{{ rest }}</span>
    </li>
  </ul>
</template>
