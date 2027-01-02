<script setup>
import { ref } from 'vue';
import './navbar.css';

const props = defineProps({
  brand: { type: String, default: 'Vela' },
  links: { type: Array, default: () => [] },
  actionLabel: { type: String, default: '' },
  sticky: Boolean,
  disabled: Boolean,
});
const emit = defineEmits(['action']);

const uid = Math.random().toString(36).slice(2, 7);
const open = ref(false);
const mark = props.brand.trim().slice(0, 1).toUpperCase();
</script>

<template>
  <header
    class="v-navbar"
    :data-sticky="sticky ? 'true' : 'false'"
    :data-open="open ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
  >
    <a class="v-navbar__brand" href="#top" :aria-label="`${brand} 首页`" @click.prevent>
      <span class="v-navbar__mark" aria-hidden="true">{{ mark }}</span>
      {{ brand }}
    </a>
    <nav class="v-navbar__nav" aria-label="主导航">
      <ul class="v-navbar__links">
        <li v-for="link in links" :key="link.label">
          <a
            class="v-navbar__link"
            :href="link.href || '#main'"
            :aria-current="link.active ? 'page' : undefined"
            @click.prevent="link.onClick && link.onClick()"
          >
            {{ link.label }}
          </a>
        </li>
      </ul>
    </nav>
    <div class="v-navbar__right">
      <button v-if="actionLabel" class="v-navbar__action" type="button" :disabled="disabled" @click="emit('action')">
        {{ actionLabel }}
      </button>
      <button
        class="v-navbar__toggle"
        type="button"
        :aria-label="open ? '关闭菜单' : '打开菜单'"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="`${uid}-panel`"
        :disabled="disabled"
        @click="open = !open"
      >
        <svg v-if="open" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
    </div>
    <nav class="v-navbar__panel" :id="`${uid}-panel`" aria-label="移动导航" :hidden="!open">
      <a
        v-for="link in links"
        :key="link.label"
        class="v-navbar__link"
        :href="link.href || '#main'"
        :aria-current="link.active ? 'page' : undefined"
        @click.prevent="open = false; link.onClick && link.onClick()"
      >
        {{ link.label }}
      </a>
      <button v-if="actionLabel" class="v-navbar__action" type="button" :disabled="disabled" @click="emit('action')">
        {{ actionLabel }}
      </button>
    </nav>
  </header>
</template>
