<script setup>
import { nextTick, ref } from 'vue';
import './input-feedback.css';

const props = defineProps({
  placeholder: { type: String, default: 'you@example.com' },
});
const emit = defineEmits(['submit']);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const uid = `v-field-${Math.random().toString(36).slice(2, 8)}`;

const value = ref('');
const state = ref('idle');
const message = ref('输入邮箱后点击「检查」');
const shaking = ref(false);

async function check() {
  shaking.value = false;
  const trimmed = value.value.trim();
  if (EMAIL.test(trimmed)) {
    state.value = 'success';
    message.value = '看起来不错，可以继续';
    emit('submit', trimmed);
    return;
  }
  state.value = 'error';
  message.value = trimmed ? '邮箱格式不太对，检查一下 @ 和域名' : '请先填写邮箱地址';
  await nextTick();
  requestAnimationFrame(() => {
    shaking.value = true;
  });
}

function onInput(event) {
  value.value = event.target.value;
  state.value = 'idle';
  message.value = '输入邮箱后点击「检查」';
}
</script>

<template>
  <form class="v-field" :data-state="state" novalidate @submit.prevent="check">
    <div class="v-field__box" :class="{ 'is-shaking': shaking }">
      <input
        class="v-field__input"
        type="email"
        :value="value"
        :placeholder="placeholder"
        :aria-describedby="uid"
        @input="onInput"
      />
      <span class="v-field__mark" aria-hidden="true">
        <svg viewBox="0 0 12 12"><path d="M2 6.2 L4.8 9 L10 3" /></svg>
      </span>
      <button class="v-field__submit" type="submit">检查</button>
    </div>
    <p :id="uid" class="v-field__hint" role="status" aria-live="polite">{{ message }}</p>
  </form>
</template>
