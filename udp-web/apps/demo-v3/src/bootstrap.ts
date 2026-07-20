import { createApp } from 'vue';

import { registerAccessDirective } from '@udp/access';
import { registerLoadingDirective } from '@udp/common-ui';
import { initStores } from '@udp/stores';
import '@udp/styles';
import '@udp/styles/ele';

import { ElLoading } from 'element-plus';

import { setupI18n } from '#/locales';
import { createThemeSync } from '#/utils/themeSync';
import { initBuiltinIcons } from '#/utils/init-icons';
import { setupWujieIntegration } from '#/utils/wujieHelper';

import { initComponentAdapter } from './adapter/component';
import App from './App.vue';
import { router } from './router';

async function bootstrap(namespace: string) {
  // 初始化组件适配器
  await initComponentAdapter();

  // 启动主题同步（监听主应用主题变化）
  const themeSync = createThemeSync();
  themeSync.start();
  console.log('[bootstrap] 主题同步已启动');

  const app = createApp(App);

  // 注册Element Plus提供的v-loading指令
  app.directive('loading', ElLoading.directive);

  // 注册Vben提供的v-loading和v-spinning指令
  registerLoadingDirective(app, {
    loading: false, // Vben提供的v-loading指令和Element Plus提供的v-loading指令二选一即可，此处false表示不注册Vben提供的v-loading指令
    spinning: 'spinning',
  });

  // 国际化 i18n 配置
  await setupI18n(app);

  // 配置 pinia-store
  await initStores(app, { namespace });

  // 设置无界微前端集成（需要在 initStores 之后，因为内部使用了 useAccessStore）
  const wujieIntegration = setupWujieIntegration(router);
  console.log('[bootstrap] 无界集成完成:', {
    isWujieMode: wujieIntegration.initialRoute !== null,
    initialRoute: wujieIntegration.initialRoute,
  });

  // 安装权限指令
  registerAccessDirective(app);

  // 初始化 tippy
  const { initTippy } = await import('@udp/common-ui/es/tippy');
  initTippy(app);

  // 配置路由及路由守卫
  app.use(router);

  // 配置Motion插件
  const { MotionPlugin } = await import('@udp/plugins/motion');
  app.use(MotionPlugin);

  // 注册内置公共图标集（离线），在 mount 前同步注册，确保纯内网环境下首屏图标可用
  initBuiltinIcons();

  app.mount('#app');
  
  // 保活模式路由监听：主应用通过 bus 事件通知子应用切换路由
  if (window.$wujie || window.__WUJIE) {
    const wujieBus = (window.$wujie || window.__WUJIE).bus;
    wujieBus.$on('route-change', ({ appCode, path }) => {
      const appCodePrefix = import.meta.env.VITE_APP_CODE;
      let targetPath = path;
      if (path && !path.startsWith(`/${appCodePrefix}/`)) {
        targetPath = `/${appCodePrefix}${path.startsWith('/') ? path : '/' + path}`;
      }
      if (targetPath && router.currentRoute.value.path !== targetPath) {
        router.push(targetPath).then((result) => {
          if (result) {
            console.warn('[sub-app] router.push 导航失败:', result);
          }
        }).catch((err) => {
          console.error('[sub-app] router.push 异常:', err);
        });
      }
    });
  }
}

export { bootstrap };
