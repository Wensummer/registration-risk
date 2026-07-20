<script setup lang="ts">
// 2026年7月7日 fjl modify AI 智能体抽屉入口：左下角图标点击弹出抽屉，wujie 加载 ai-agent 子应用
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import WujieVue from 'wujie-vue3';

import { useAccessStore } from '@udp/stores';

import useWujieFontIsolation from '#/hooks/useWujieFontIsolation';
import { useFabDraggable } from '#/hooks/useFabDraggable';
import { useAuthStore } from '#/store';

// 2026年7月7日 fjl modify AI 智能体图标资源
import aiAgentLogo from '#/assets/image/ai-agent-logo.png';

defineOptions({ name: 'AiAgentDrawer' });

// 2026年7月7日 fjl modify 抽屉专用独立 name，避免与 ai-agent 路由页（name='ai-agent'）的 alive 缓存冲突
// 注意：WUJIE_NAME 是 wujie 实例的技术标识（alive 缓存 key / sandbox 标识 / __WUJIE_QUEUE 键），必须用英文，
// 中文会导致 wujie 内部异常；如需展示"AI智能体"字样请放抽屉 title，不要放这里
const WUJIE_NAME = 'ai-agent-drawer';

const router = useRouter();
const accessStore = useAccessStore();

// 抽屉显隐
const drawerVisible = ref(false);
// 2026年7月7日 fjl modify 首次打开后才挂载 wujie，避免首屏加载子应用
const hasMounted = ref(false);
// 首次加载完成前显示 loading 遮罩（wujie fetch HTML + 子应用 boot 期间白屏）
const subAppLoading = ref(false);

// 子应用地址
const appInfo = ref({ url: '', name: '' });
const urlReady = computed(() => !!appInfo.value.url);

// 2026年7月7日 fjl modify token 同步到 localStorage，供子应用读取（复用 wujie-submenu 同款）
watch(
  () => accessStore.accessToken,
  (accessToken) => {
    localStorage.setItem('sub-app-token', accessToken || '');
  },
  { immediate: true },
);

// 2026年7月7日 fjl modify 复用 wujie-submenu 的字体隔离 + Element Plus 弹出层修复 plugins
const { wujieCssLoader } = useWujieFontIsolation();
const wujiePlugins = [
  {
    cssLoader: wujieCssLoader,
    cssBeforeLoaders: [
      {
        content: `
          /* 修复 Element Plus 弹出层在微前端环境中的定位问题 */
          .el-popper, .el-dropdown__popper, .el-select__popper, .el-picker__popper {
            position: absolute !important;
          }
          .el-overlay {
            position: fixed !important;
          }
        `,
      },
    ],
  },
];
const wujieAttrs = {
  style: 'position: relative; z-index: 1; width: 100%; height: 100%;',
};

// 2026年7月7日 fjl modify 传给子应用的 props（抽屉场景最小化：非路由驱动）
const wujieProps = ref({
  jump: (path: string) => router.push(path),
  routeQuery: {},
  permissionCodes: [] as string[],
  menus: [] as any[],
});

/**
 * 2026年7月7日 fjl modify 从环境变量读取 ai-agent 地址
 * 地址写死在 VITE_AI_AGENT_URL（含页面路径由 env 配置），无需查应用列表、无需 route-change
 */
function loadAppUrl() {
  const url = import.meta.env.VITE_AI_AGENT_URL;
  if (url) {
    appInfo.value = { url, name: WUJIE_NAME };
    console.log('[ai-agent-drawer] 加载应用:', WUJIE_NAME, url);
  } else {
    console.warn('[ai-agent-drawer] 未配置环境变量 VITE_AI_AGENT_URL');
  }
}

// 2026年7月7日 fjl modify 打开抽屉：首次打开才加载子应用，之后靠 alive 保活
function openDrawer() {
  drawerVisible.value = true;
  if (!hasMounted.value) {
    hasMounted.value = true;
    subAppLoading.value = true;
    loadAppUrl();
  }
}

// 2026年7月7日 fjl modify 关闭抽屉（保活，仅隐藏）：由子应用 home 页收起按钮经 bus 'ai-agent-collapse' 触发
function closeDrawer() {
  drawerVisible.value = false;
}

// 2026年7月9日 fjl modify 页面高度，子应用就绪后传递 pageHeight
const pageHeight = ref(window.innerHeight);

// 2026年7月9日 fjl modify 传递 pageHeight 给子应用
function emitPageHeight() {
  WujieVue.bus.$emit('ai-agent-page-height', pageHeight.value);
}

function onWindowResize() {
  pageHeight.value = window.innerHeight;
  // 2026年7月10日 fjl modify 视口变化后重新计算悬浮球尺寸（等比缩放）
  fabSize.value = computeFabSize();
  emitPageHeight();
}

// 子应用首页加载完成 → 隐藏 loading 遮罩 + 传递页面高度
function onSubAppReady() {
  subAppLoading.value = false;
  emitPageHeight();
}

// 2026年7月10日 fjl modify 悬浮球尺寸按设计稿基准等比缩放：1920 宽度下为 110×110px，其余分辨率按视口宽度等比缩放
// fabSize 同时绑定到 .ai-agent-fab-wrapper 的宽高与 useFabDraggable 的 size，保证 clamp 视口约束与实际尺寸始终一致
const FAB_BASE_SIZE = 110; // 1920 宽度基准边长（px）
const FAB_BASE_WIDTH = 1920; // 基准视口宽度（px）
function computeFabSize() {
  return Math.round((FAB_BASE_SIZE * window.innerWidth) / FAB_BASE_WIDTH);
}
const fabSize = ref(computeFabSize());

const { fabRef, fabX, fabY, isDragging, onClick: onFabClick } =
  useFabDraggable({
    // 初始置于右下角，距右、下边缘各 120px（按设计稿）
    initialValue: {
      x: window.innerWidth - fabSize.value - 120,
      y: window.innerHeight - fabSize.value - 120,
    },
    // 2026年7月10日 fjl modify 用 getter 传入，resize 改变尺寸后 clamp 实时跟随
    size: () => fabSize.value,
    onTap: openDrawer,
  });

// 2026年7月9日 fjl modify 子应用 401 → 触发登出；具名化便于卸载时精确 $off，避免泄漏及误伤其他组件同名监听
function onSubApp401() {
  useAuthStore().logout(true, true);
}

onMounted(() => {
  // 监听子应用首页加载完成，隐藏 loading 遮罩
  WujieVue.bus.$on('ai-agent-ready', onSubAppReady);
  // 2026年7月7日 fjl modify 收起按钮已迁移到子应用 home 页，监听其点击事件关闭抽屉
  WujieVue.bus.$on('ai-agent-collapse', closeDrawer);
  // 2026年7月7日 fjl modify 监听子应用 401，触发登出（复用 wujie-submenu 同款）
  WujieVue.bus.$on('sub-app-401', onSubApp401);

  // 2026年7月9日 fjl modify 监听页面高度和屏幕高度，挂载时先打印初始值
  onWindowResize();
  window.addEventListener('resize', onWindowResize);
});

// 2026年7月9日 fjl modify 组件卸载时清理 bus 监听 + resize 事件，并销毁 wujie 子应用（pointer / resize 已由 useFabDraggable 自动清理）
onBeforeUnmount(() => {
  WujieVue.bus.$off('ai-agent-ready', onSubAppReady);
  WujieVue.bus.$off('ai-agent-collapse', closeDrawer);
  WujieVue.bus.$off('sub-app-401', onSubApp401);
  window.removeEventListener('resize', onWindowResize);

  // 2026年7月9日 fjl modify 登出走非 reload 路径（navHome 登出 / 子应用 401）时组件被卸载，
  // 必须销毁 wujie 子应用并清理队列；否则 alive 沙箱以固定 name 'ai-agent-drawer' 残留于内存，
  // 重新登录后 wujie 复用旧沙箱、不再重新 boot，子应用不会再次 emit 'ai-agent-ready'，
  // subAppLoading 遮罩永不消失——即"退出登录再进就加载不出子应用"。对齐 wujie-submenu 卸载清理。
  try {
    WujieVue.destroyApp(WUJIE_NAME);
  } catch (e) {
    console.warn('[ai-agent-drawer] destroyApp error:', e);
  }
  const wujieQueue = (window as any).__WUJIE_QUEUE;
  if (wujieQueue) delete wujieQueue[WUJIE_NAME];
});
</script>

<template>
  <!-- 2026年7月7日 fjl modify 左下角 AI 智能体悬浮图标，支持拖拽到任意位置 -->
  <span
    class="ai-agent-fab-wrapper"
    :style="{
      transform: `translate3d(${fabX}px, ${fabY}px, 0)`,
      width: `${fabSize}px`,
      height: `${fabSize}px`,
    }"
  >
    <button
      ref="fabRef"
      class="ai-agent-fab"
      :class="{ 'is-dragging': isDragging }"
      title="AI 智能体"
      @click="onFabClick"
    >
      <!-- 2026年7月7日 fjl modify draggable="false" 禁用浏览器原生图片拖拽（否则按住 img 会触发拖图鬼影，吞掉 pointer 事件导致 useDraggable 收不到 pointermove） -->
      <img :src="aiAgentLogo" alt="AI 智能体" draggable="false" />
    </button>
  </span>

  <!-- 2026年7月7日 fjl modify AI 智能体抽屉：右侧滑出，保活（destroy-on-close=false），无标题栏让子应用占满 -->
  <el-drawer
    v-model="drawerVisible"
    direction="rtl"
    size="84.5%"
    :destroy-on-close="false"
    :with-header="false"
    class="ai-agent-drawer"
  >
    <div class="ai-agent-drawer__body">
      <WujieVue
        v-if="hasMounted && urlReady"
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
      <!-- 首次加载遮罩：wujie 拉取 HTML + 子应用 boot 期间显示 spinner -->
      <div v-if="subAppLoading" class="ai-agent-loading-overlay">
        <div class="ai-agent-loading-spinner" />
        <p>正在加载 AI 智能体，首次加载请稍候…</p>
      </div>
      <!-- URL 未配置时的提示 -->
      <div v-if="hasMounted && !urlReady" class="ai-agent-loading">
        AI 智能体地址未配置
      </div>
    </div>
  </el-drawer>
</template>

<style scoped>
/* 2026年7月7日 fjl modify 悬浮图标定位容器：用 transform 平移，走合成层，拖拽更流畅 */
.ai-agent-fab-wrapper {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 999;
  display: inline-block;
  /* 2026年7月10日 fjl modify 宽高改由 inline style（fabSize）按视口等比缩放：1920 宽度下 110×110px */
  /* 2026年7月7日 fjl modify 提示浏览器为 transform 开启独立合成层，减少拖拽时的回流 */
  will-change: transform;
}

/* 2026年7月7日 fjl modify 悬浮图标本体：负责点击与 hover 缩放，与定位容器分离避免 transform 冲突 */
.ai-agent-fab {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  user-select: none;
  /* 2026年7月7日 fjl modify 触摸拖拽时禁止页面滚动 */
  touch-action: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.ai-agent-fab:hover {
  transform: scale(1.08);
  box-shadow: 0 4px 14px rgb(0 0 0 / 22%);
}

/* 2026年7月7日 fjl modify 拖拽中：切换为抓取手型，并禁用 hover 缩放避免视觉跳动 */
.ai-agent-fab.is-dragging {
  cursor: grabbing;
}

.ai-agent-fab.is-dragging:hover {
  transform: none;
}

.ai-agent-fab img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 50%;
  /* 2026年7月7日 fjl modify 让指针事件穿透到 button，避免 img 抢走 pointerdown；配合 HTML draggable="false" 彻底禁用原生拖图 */
  pointer-events: none;
  /* 2026年7月7日 fjl modify Safari 仍会触发原生图片拖拽，需单独禁用 -webkit-user-drag */
  -webkit-user-drag: none;
}

.ai-agent-drawer__body {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 0;
}

/* 首次加载遮罩：盖在 wujie iframe 之上，afterMount 后移除 */
.ai-agent-loading-overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: #f5f7fa;

  p {
    font-size: 14px;
    color: #909399;
  }
}

.ai-agent-loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #dcdfe6;
  border-top-color: #409eff;
  border-radius: 50%;
  animation: ai-agent-spin 0.8s linear infinite;
}

@keyframes ai-agent-spin {
  to {
    transform: rotate(360deg);
  }
}

.ai-agent-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #909399;
}
</style>

<!--
  2026年7月7日 fjl modify el-drawer 默认 append-to-body（teleport 到 <body>），scoped 的 data-v 属性
  不会 fallthrough 到 .el-drawer__body，导致 :deep(.el-drawer__body) 选择器落空、padding 改不掉。
  这里用全局样式 + 唯一 .ai-agent-drawer class 限定作用域，确保 padding 生效。
-->
<style>
.ai-agent-drawer .el-drawer__body {
  display: flex;
  flex-direction: column;
  padding: 0 !important;
  /* 2026年7月7日 fjl modify 允许收起按钮跨在左边缘外侧，不被 body 裁剪 */
  overflow: visible !important;
}
</style>

