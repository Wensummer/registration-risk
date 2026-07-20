<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import WujieVue from 'wujie-vue3';

import { useAccessStore } from '@udp/stores';

import { useAuthStore } from '#/store';
// fjl modify
import { getAllApplicationsApi } from '#/api/login';
// 2026年6月15日 fjl modify 子应用字体隔离钩子
import useWujieFontIsolation from '#/hooks/useWujieFontIsolation';

defineOptions({ name: 'WujieSubmenu' });

// fjl modify
const fetchLatestUrl = import.meta.env.VITE_SUB_APP_FETCH_LATEST_URL === '1';

const route = useRoute();
const router = useRouter();

const accessStore = useAccessStore();

watch(
  () => accessStore.accessToken,
  (accessToken) => {
    console.log('token', accessToken);
    localStorage.setItem(`sub-app-token`, accessToken || '');
  },
  { immediate: true },
);

// 稳定的 plugins 和 attrs，避免每次渲染创建新引用导致 wujie 重复处理

// 2026年6月15日 fjl modify 启用子应用字体隔离（host 观察器的生命周期由 hook 内部管理）
const { wujieCssLoader } = useWujieFontIsolation();

const wujiePlugins = [
  {
    cssLoader: wujieCssLoader,
    // fjl modify 修复 Element Plus 弹出层定位问题
    // 通过 cssBeforeLoaders 注入样式，确保弹出层定位正确
    cssBeforeLoaders: [
      {
        content: `
            /* 修复 Element Plus 弹出层在微前端环境中的定位问题 */
            .el-popper, .el-dropdown__popper, .el-select__popper, .el-picker__popper {
              position: absolute !important;
            }
            /* 确保弹出层在正确的容器内 */
            .el-overlay {
              position: fixed !important;
            }
          `,
      },
    ],
  },
];

const wujieAttrs = {
  style: 'position: relative; z-index: 1;',
};

const appInfo = ref({
  url: '',
  name: '',
  props: {},
  sync: true,
  fetch: () => {},
  beforeLoad: () => {},
  beforeMount: () => {},
  afterMount: () => {},
  beforeUnmount: () => {},
  afterUnmount: () => {},
});

// 检查配置是否完整
// 注意：如果路由 meta 中没有 appCode 和 url，说明这不是微前端路由，不应该渲染 WujieVue
const isConfigValid = computed(() => {
  const hasAppCode = !!(route.meta?.appCode);
  const hasUrl = !!(route.meta?.url);
  const hasName = !!(appInfo.value.name);
  const hasUrlValue = !!(appInfo.value.url);

  // 必须同时满足：路由 meta 中有配置，且 appInfo 中有值
  return hasAppCode && hasUrl && hasName && hasUrlValue;
});

/**
 * 路由跳转
 * @param path 跳转路径
 * @param isMain 是否为主框架路由，为true时，不拼接appCode跳转主框架路由；为false时，拼接appCode跳转当前子应用路由
 */
const jump = (path: string, isMain: boolean = false) => {
  const newPath = isMain ? path : `/${route?.meta?.appCode}${path}`;
  console.log('jump', newPath);
  router.push({
    path: newPath,
  });
};

// 传递给子应用的 props（包含路由参数、权限码、路由变化回调、菜单数据）
// 注意：onSubAppRouteChange 在 watch 中赋值，因为 watch 有 immediate: true 会立即执行
const wujieProps = ref({
  jump,
  routeQuery: {},
  // 权限码 - 用于按钮权限控制（根据当前路由的 applicationId 获取对应的权限码）
  permissionCodes: accessStore.getRawAccessCodes(route.meta?.id as string),
  // 菜单数据 - 用于子应用获取主应用菜单（使用 rawAccessMenus 包含隐藏菜单）
  // 根据当前路由的 applicationId 获取对应的菜单
  menus: accessStore.getRawAccessMenus(route.meta?.id as string) || [],
  // 子应用路由变化回调（在 watch 中赋值）
  onSubAppRouteChange: undefined as ((routeInfo: { to: string }) => void) | undefined,
  // fjl modify 应用中文名（从 accessSystemNavs 中通过 appCode 匹配）
  appName: accessStore.accessSystemNavs?.find(
    (nav: any) => nav?.meta?.appCode === route.meta?.appCode,
  )?.meta?.title || '',
});

// 监听路由变化，将 query 参数传递给子应用
watch(
  () => route.query,
  (newQuery) => {
    console.log('wujie-submenu 路由参数变化:', newQuery);
    wujieProps.value = {
      jump,
      routeQuery: newQuery,
      // 权限码 - 用于按钮权限控制（根据当前路由的 applicationId 获取对应的权限码）
      permissionCodes: accessStore.getRawAccessCodes(route.meta?.id as string),
      // fjl modify 应用中文名（从 accessSystemNavs 中通过 appCode 匹配）
      appName: accessStore.accessSystemNavs?.find(
        (nav: any) => nav?.meta?.appCode === route.meta?.appCode,
      )?.meta?.title || '',
      // 菜单数据 - 用于子应用获取主应用菜单（使用 rawAccessMenus 包含隐藏菜单）
      // 根据当前路由的 applicationId 获取对应的菜单
      menus: accessStore.getRawAccessMenus(route.meta?.id as string) || [],
      // 子应用路由变化回调
      onSubAppRouteChange: (routeInfo: { to: string }) => {
        console.log('[wujie-submenu] 收到子应用路由变化:', routeInfo);
        if (routeInfo.to) {
          // 同步主应用路由，跳转 fjl modify
          const appCode = route.meta?.appCode as string;
          const prefix = appCode ? `/${appCode}` : '';
          const fullPath = routeInfo.to.startsWith(prefix) ? routeInfo.to : `${prefix}${routeInfo.to}`;
          console.log('fullPath admin', fullPath);
          router.push(fullPath);
        }
      },
    };
  },
  { immediate: true, deep: true },
);

/**
 * 构建子应用完整 URL
 * // fjl modify
 */
function buildFullUrl(baseUrl: string, subPath: string): string {
  if (baseUrl.startsWith('http')) {
    return baseUrl + subPath;
  }
  if (import.meta.env.DEV) {
    return `${import.meta.env.VITE_SUB_APP_BASE_URL}${baseUrl}${subPath}`;
  }
  return `${window.location.origin}${baseUrl}${subPath}`;
}

// 监听路由 meta 变化，更新应用配置并通知子应用导航
// 关键：alive 模式下，同一子应用内 url 不能变，否则 wujie 会重新导航 iframe 导致子应用销毁。
// 仅在切换不同子应用（appCode 变化）时才更新 url，同一子应用内仅发 route-change 事件。
watch(
  () => [route.meta?.url, route.meta?.appCode, route.meta?.path],
  async () => {
    const url = typeof route?.meta?.url === 'string' ? route.meta.url : '';
    const path = typeof route?.meta?.path === 'string' ? route.meta.path : '';
    const appCode = typeof route?.meta?.appCode === 'string' ? route.meta.appCode : '';

    // appCode 变化（切换子应用或首次加载）才更新 url，触发子应用（重新）加载
    // 同一子应用内 appCode 不变，url 保持初始值，仅通过 route-change 事件驱动导航
    if (appCode !== appInfo.value.name) {
      const targetAppCode = appCode;
      const subPath = path && path !== 'null' ? path : '';
       const baseUrl = url && url !== 'null' ? url : '';

      // fjl modify: TODO 临时本地测试映射
      // const localAppMap: Record<string, string> = {
      //   'sjcz-v3': 'http://localhost:3010',
      // };
      // const baseUrl = localAppMap[targetAppCode] || (url && url !== 'null' ? url : '');

      // 先用缓存地址加载
      const fullUrl = buildFullUrl(baseUrl, subPath);
      console.log('[wujie-submenu] 加载应用:', targetAppCode, fullUrl);
      appInfo.value = { ...appInfo.value, url: fullUrl, name: targetAppCode };

      // 开启时，后台拉取最新应用地址，发现变化则更新
      if (fetchLatestUrl && targetAppCode) {
        try {
          const apps = await getAllApplicationsApi();
          const latestApp = apps.find((app: any) => app.appCode === targetAppCode);
          if (latestApp?.url && latestApp.url !== baseUrl) {
            // alive 模式下 wujie 缓存了旧应用，必须先销毁才能用新 URL 重新加载
            try { WujieVue.destroyApp(targetAppCode); } catch (e) { /* ignore */ }
            const wujieQueue = (window as any).__WUJIE_QUEUE;
            if (wujieQueue) delete wujieQueue[targetAppCode];

            const newFullUrl = buildFullUrl(latestApp.url, subPath);
            console.log('[wujie-submenu] URL已更新:', fullUrl, '->', newFullUrl);
            appInfo.value = { ...appInfo.value, url: newFullUrl };
          }
        } catch (e) {
          console.warn('[wujie-submenu] 获取应用列表失败:', e);
        }
      }
    }

    console.log('wujie.emit route-change:', appCode, path);
    WujieVue.bus.$emit('route-change', { appCode, path });
  },
  { immediate: true, deep: true },
);

onMounted(() => {
  console.log('子应用容器组件onMounted');

  const authStore = useAuthStore();
  WujieVue.bus.$on('sub-app-401', () => {
    authStore.logout(true, true);
  });

  // fjl modify 监听子应用版本更新通知，刷新整个主应用
  WujieVue.bus.$on('reload-sub-app', () => {
    window.location.reload();
  });
})

onBeforeUnmount(() => {
  // fjl modify 解决频繁快速切换应用，应用不加载的问题
  const name = appInfo.value.name;
  if (name) {
    console.log('[wujie] 组件销毁，销毁子应用:', name);
    try { WujieVue.destroyApp(name); } catch (e) { console.warn('[wujie] destroyApp error:', e); }
    const wujieQueue = (window as any).__WUJIE_QUEUE;
    if (wujieQueue) delete wujieQueue[name];
  }
})
</script>
<template>
  <div v-if="!isConfigValid" class="wujie-error">
    <el-alert
      :title="route.meta?.appCode || route.meta?.url ? '微应用配置错误' : '路由配置错误'"
      type="error"
      :closable="false"
      show-icon
    >
      <template #default>
        <p v-if="route.meta?.appCode || route.meta?.url">
          无法加载微应用：配置信息不完整
        </p>
        <p v-else>
          此路由不是微前端路由，但被错误地分配了 wujie-submenu 组件。
          <br />
          请检查路由配置，确保 applicationId 正确设置为 '1'（内置应用）。
        </p>
        <p v-if="!route.meta?.appCode">缺少路由 meta.appCode</p>
        <p v-if="!route.meta?.url">缺少路由 meta.url</p>
        <p v-if="!appInfo.name">缺少应用代码 (appInfo.name)</p>
        <p v-if="!appInfo.url">缺少应用地址 (appInfo.url)</p>
        <details style="margin-top: 10px;">
          <summary style="cursor: pointer; color: #409eff;">查看路由详情</summary>
          <pre style="margin-top: 8px; padding: 8px; background: #f5f5f5; border-radius: 4px; overflow: auto;">{{ JSON.stringify({ path: route.path, name: route.name, meta: route.meta }, null, 2) }}</pre>
        </details>
      </template>
    </el-alert>
  </div>
  <WujieVue
    v-else
    :key="appInfo.name + appInfo.url"
    width="100%"
    height="100%"
    :name="appInfo.name"
    :url="appInfo.url"
    :sync="false"
    :alive="true"
    :props="wujieProps"
    :plugins="wujiePlugins"
    :attrs="wujieAttrs"
  />
</template>
<style scoped>
.wujie-error {
  padding: 20px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
