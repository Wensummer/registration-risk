/*
 * @Author: hx
 * @Date: 2025-12-16
 * @Description: 埋点 SDK Vue 插件
 */
import type { App } from 'vue';
import type { Router } from 'vue-router';
import { createTracking, type TrackingOptions } from './index';

/**
 * 埋点插件安装函数
 */
export function installTrackingPlugin(app: App, router: Router, options?: TrackingOptions): void {
  const tracking = createTracking(options);

  // 如果启用了路由自动拦截
  if (options?.autoTrackRoute !== false) {
    // 路由跳转前
    router.beforeEach((to, from, next) => {
      // 记录页面离开
      if (from.path !== '/') {
        tracking.trackPageLeave(from.path, from.meta?.title as string);
      }
      next();
    });

    // 路由跳转后
    router.afterEach((to) => {
      // 记录页面访问
      tracking.trackPageView(to.path, to.meta?.title as string);
    });
  }

  // 将 tracking 实例挂载到 app 上，方便在组件中使用
  app.config.globalProperties.$tracking = tracking;

  // 提供到全局，方便在非组件中使用
  if (typeof window !== 'undefined') {
    (window as any).$tracking = tracking;
  }
}

/**
 * Vue 插件对象
 */
export default {
  install(app: App, options?: { router: Router; trackingOptions?: TrackingOptions }): void {
    if (!options?.router) {
      console.error('[埋点] 插件安装失败：需要提供 router 实例');
      return;
    }

    installTrackingPlugin(app, options.router, options.trackingOptions);
  },
};
