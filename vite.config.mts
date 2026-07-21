import path from 'node:path';

import { defineConfig } from '@udp/vite-config';
import { loadEnv } from 'vite';

import { codeInspectorPlugin } from 'code-inspector-plugin';
import AutoImport from 'unplugin-auto-import/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';

export default defineConfig(async (config) => {
  const mode = config?.mode ?? 'development';
  const env = loadEnv(mode, process.cwd());

  return {
    application: {},
    vite: {
      build: {
        outDir: 'registration-risk-dist',
      },
      optimizeDeps: {
        exclude: ['jiti'],
      },
      plugins: [
        AutoImport({
          resolvers: [ElementPlusResolver()],
        }),
        Components({
          resolvers: [ElementPlusResolver()],
        }),
        codeInspectorPlugin({
          bundler: 'vite',
        }),
      ],
      resolve: {
        alias: {
          '#': path.resolve(__dirname, './src'),
          'element-plus/es': path.resolve(
            __dirname,
            'node_modules/element-plus/es',
          ),
        },
      },
      server: {
        port: Number(env.VITE_PORT || 3020),
        proxy: {
          '/api': {
            changeOrigin: true,
            target: env.VITE_GLOB_API_URL,
            ws: true,
          },
        },
      },
    },
  };
}) as any;
