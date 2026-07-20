<script lang="ts" setup>
import type { NotificationItem } from '@udp/layouts';

import { computed, onBeforeMount, onMounted, ref, watch } from 'vue';

import { useWatermark } from '@udp/hooks';
import {
  BasicLayout,
  LockScreen,
  Notification,
  UserDropdown,
} from '@udp/layouts';
import { preferences, updatePreferences } from '@udp/preferences';
import { useAccessStore, useSystemStore } from '@udp/stores';

const notifications = ref<NotificationItem[]>([]);

const accessStore = useAccessStore();
const systemStore = useSystemStore();
const { destroyWatermark, updateWatermark } = useWatermark();

const showDot = computed(() =>
  notifications.value.some((item) => !item.isRead),
);

const menus = computed(() => []);

const avatar = computed(() => {
  return preferences.app.defaultAvatar;
});

// 标记单个消息为已读
async function handleNotificationRead(_item: NotificationItem) {
  // TODO: 实现消息已读功能
}

// 标记所有消息为已读
async function handleMakeAll() {
  notifications.value = [];
}

const waterMark = computed(() => {
  return {
    open: systemStore.openWaterMark,
    options: systemStore.waterMarkOptions,
  };
});

// 查看全部消息
function handleViewAll() {
  // TODO: 跳转到消息页面
}

watch(
  () => [systemStore.openWaterMark, systemStore.waterMarkOptions],
  async () => {
    const { open, options } = waterMark.value;
    if (open) {
      await updateWatermark(options);
    } else {
      destroyWatermark();
    }
  },
  {
    deep: true,
    immediate: true,
  },
);

watch(
  () => [
    systemStore.systemName,
    systemStore.systemLogo,
    systemStore.parentLogo,
  ],
  () => {
    updatePreferences({
      app: {
        name: systemStore.systemName,
      },
      logo: {
        source: systemStore.systemLogo,
        parentLogo: systemStore.parentLogo,
      },
    });
  },
);

onBeforeMount(() => {
  // 初始化配置
});

onMounted(() => {
  // 设置WebSocket消息回调
  // websocketStore.setNotificationCallback(() => {
  //   console.log('收到WebSocket消息');
  // });

  // 初始化页面可见性监听器
  // websocketStore.initPageVisibilityListener();

  // 自动连接WebSocket
  // websocketStore.autoConnect();
});
</script>

<template>
  <BasicLayout>
    <template #user-dropdown>
      <UserDropdown
        :avatar
        :menus
      />
    </template>
    <template #notification>
      <Notification
        :dot="showDot"
        :notifications="notifications"
        @make-all="handleMakeAll"
        @read="handleNotificationRead"
        @view-all="handleViewAll"
      />
    </template>
    <template #extra>
      <AuthenticationLoginExpiredModal
        v-model:open="accessStore.loginExpired"
        :avatar
      >
        <div>登录已过期</div>
      </AuthenticationLoginExpiredModal>
    </template>
    <template #lock-screen>
      <LockScreen :avatar />
    </template>
  </BasicLayout>
</template>
