import path from 'node:path';

import { defineConfig } from '@udp/vite-config';

import { codeInspectorPlugin } from 'code-inspector-plugin';
import AutoImport from 'unplugin-auto-import/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';

export default defineConfig(async () => {
  return {
    application: {
      compress: false,
    },
    vite: {
      build: {
        outDir: 'yhdz-dist',
        rollupOptions: {
          external: ['jiti', /^node:/],
          output: {
            manualChunks: {
              'element-plus': ['element-plus'],
              'wujie': ['wujie-vue3'],
              'echarts': ['echarts'],
              'vxe-pc-ui': ['vxe-pc-ui'],
              'vue-vendor': ['vue', 'vue-router', 'pinia', '@vueuse/core'],
              'utils': ['axios', 'dayjs', 'jsencrypt'],
            },
          },
        },
        chunkSizeWarningLimit: 1000,
      },
      optimizeDeps: {
        exclude: ['jiti'],
        include: [
          'element-plus/es/components/tabs/style/css',
          'element-plus/es/components/table/style/css',
          'element-plus/es/components/tree/style/css',
          'element-plus/es/components/tab-pane/style/css',
          'element-plus/es/components/card/style/css',
          'element-plus/es/components/collapse/style/css',
          'element-plus/es/components/collapse-item/style/css',
          'element-plus/es/components/breadcrumb/style/css',
          'element-plus/es/components/breadcrumb-item/style/css',
          'element-plus/es/components/link/style/css',
          'element-plus/es/components/avatar/style/css',
          'element-plus/es/components/avatar-group/style/css',
          'vxe-pc-ui/es/vxe-tree/index.js',
          'element-plus/es/components/dropdown/style/css',
          'element-plus/es/components/dropdown-menu/style/css',
          'element-plus/es/components/dropdown-item/style/css',
          'element-plus/es/components/tabs/style/scss',
          'element-plus/es/components/breadcrumb/style/scss',
          'element-plus/es/components/breadcrumb-item/style/scss',
        ],
      },
      plugins: [
        AutoImport({
          resolvers: [ElementPlusResolver()],
        }),
        Components({
          resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
        }),
        codeInspectorPlugin({
          bundler: 'vite',
        }),
      ],
      resolve: {
        alias: {
          'element-plus/es': path.resolve(
            __dirname,
            'node_modules/element-plus/es',
          ),
          '#/': path.resolve(__dirname, 'src/') + '/', // fjl modify
        },
      },
      server: {
        port: 3000,
        proxy: {
          '/udp-dev': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/udp-dev/, ''),
            target: 'http://localhost:18080',
            ws: true,
          },
          '/udp-ws-dev': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/udp-ws-dev/, ''),
            target: 'http://localhost:9102',
            ws: true,
          },
        },
      },
    },
  };
}) as any;
