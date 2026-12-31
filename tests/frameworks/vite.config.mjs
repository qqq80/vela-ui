import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: here,
  base: './',
  plugins: [react(), vue(), svelte()],
  build: {
    outDir: join(here, '..', '..', '.tmp', 'frameworks'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        react: join(here, 'react.html'),
        vue: join(here, 'vue.html'),
        svelte: join(here, 'svelte.html'),
      },
    },
  },
});
