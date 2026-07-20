import { createApp, watchEffect } from 'vue';

import { registerAccessDirective } from '@udp/access';
import { registerMaskDirective } from '@udp/mask';
import { registerLoadingDirective } from '@udp/common-ui';
import { preferences } from '@udp/preferences';
import { initStores } from '@udp/stores';

// 先加载首屏必需的样式
import '@udp/styles'; // 设计令牌
import 'element-plus/theme-chalk/el-overlay.css'; // 遮罩层（弹窗等必需）
import './style/font.css'; // 字体样式

// 其他样式异步加载，不阻塞首屏渲染
import('element-plus/theme-chalk/el-message.css');
import('element-plus/theme-chalk/el-notification.css');
import('element-plus/theme-chalk/el-message-box.css');
import('vxe-pc-ui/styles/cssvar.scss');

import { useTitle } from '@vueuse/core';
import { ElLoading } from 'element-plus';
import WujieVue from 'wujie-vue3';

import { $t, setupI18n } from '#/locales';

import { initComponentAdapter } from './adapter/component';
import App from './App.vue';
import { router } from './router';
import { initBuiltinIcons } from './utils/init-icons'; // 2026年6月29日 fjl modify
import { listDepartment } from '#/api/department';
import { listDepartUser } from '#/api/user';
import { requestClient } from '#/api/request';

import 'vxe-pc-ui/styles/cssvar.scss';

// TypeScript 全局类型声明
declare global {
  interface Window {
    __UDP_API__: {
      department: {
        listDepartment: typeof listDepartment;
      };
      user: {
        listDepartUser: typeof listDepartUser;
      };
      requestClient: typeof requestClient;
    };
  }
}

async function bootstrap(namespace: string) {
  // 初始化组件适配器
  await initComponentAdapter();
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

  // 配置 pinia-tore
  await initStores(app, { namespace });

  // 安装权限指令
  registerAccessDirective(app);

  // 注册脱敏指令
  registerMaskDirective(app);

  // 初始化 tippy
  const { initTippy } = await import('@udp/common-ui/es/tippy');
  initTippy(app);

  // 配置路由及路由守卫
  app.use(router);

  // 配置Motion插件
  const { MotionPlugin } = await import('@udp/plugins/motion');
  app.use(MotionPlugin);

  app.use(WujieVue);

  // 注入全局 API 供 form-create-designer 等 package 使用
  window.__UDP_API__ = {
    department: {
      listDepartment,
    },
    user: {
      listDepartUser,
    },
    requestClient,
  };

  // 动态更新标题
  watchEffect(() => {
    if (preferences.app.dynamicTitle) {
      const routeTitle = router.currentRoute.value.meta?.title;
      const isLoginPage = router.currentRoute.value.path === '/login';

      // 登录页面不添加应用名称和短横线 fjl modify
      const pageTitle = isLoginPage
        ? routeTitle
        : preferences.app.name;

      useTitle(pageTitle);
    }
  });

  // 注册内置离线公共图标，确保纯内网环境下图标可用 // 2026年6月29日 fjl modify
  initBuiltinIcons();

  app.mount('#app');
}

export { bootstrap };
