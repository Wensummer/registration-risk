import Vue from '@vitejs/plugin-vue';
import VueJsx from '@vitejs/plugin-vue-jsx';
import { codeInspectorPlugin } from 'code-inspector-plugin';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    Vue(),
    VueJsx(),
    codeInspectorPlugin({
      bundler: 'vite',
      editor: 'cursor', // 指定 IDE 为 vscode
    }),
  ],
  test: {
    environment: 'happy-dom',
    exclude: [...configDefaults.exclude, '**/e2e/**'],
  },
});
