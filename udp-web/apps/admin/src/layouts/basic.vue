<script lang="ts" setup>
import type { NotificationItem } from '@udp/layouts';

import type { UdpSysMsgAccountResponse } from '#/api/msg/types';

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { useRouter, useRoute } from 'vue-router';

import { AuthenticationLoginExpiredModal } from '@udp/common-ui';
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@udp/constants';
import { useWatermark } from '@udp/hooks';
import {
  BasicLayout,
  LockScreen,
  Notification,
  UserDropdown,
} from '@udp/layouts';
import { preferences, updatePreferences } from '@udp/preferences';
import { useAccessStore, useSystemStore, useUserStore } from '@udp/stores';
import { openWindow } from '@udp/utils';

import { ElMessage } from 'element-plus';

import { checkAppAuth, refreshTokenApi } from '#/api/login';
import { getMsgByAccount, readMsg } from '#/api/msg';
import { getPreferenceConfig, savePreferenceConfig } from '#/api/preference';
import { requestClient } from '#/api/request';
import { baseList, list } from '#/api/sys-config';
import AccountSwitchDialog from '#/components/account-switch-dialog';
// 2026年7月7日 fjl modify 左下角 AI 助手抽屉入口（wujie 加载 ai-agent 子应用）
import { AiAgentDrawer } from '#/components/ai-agent-drawer';
// 2026年7月9日 fjl modify 读取 commonConfigList 中 ai.agent.assistant 开关
import { isConfigEnabled } from '#/utils/config-sync';
import { $t } from '#/locales';
import { useAuthStore } from '#/store';
import { useWebSocketStore } from '#/store/websocket';
import { getWaterMarkOptions } from '#/utils';
import LoginForm from '#/views/_core/authentication/login.vue';

const notifications = ref<NotificationItem[]>([]);

const router = useRouter();
const route = useRoute(); // fjl modify
window.__route = route;
window.__router = router; // fjl modify

const userStore = useUserStore();
const authStore = useAuthStore();
const accessStore = useAccessStore();
const systemStore = useSystemStore();
const websocketStore = useWebSocketStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const showDot = computed(() =>
  notifications.value.some((item) => !item.isRead),
);

const menus = computed(() => [
  // fjl modify
  // {
  //   handler: () => {
  //     openWindow(VBEN_DOC_URL, {
  //       target: '_blank',
  //     });
  //   },
  //   icon: 'hx-line-built-in:book-read-line',
  //   text: $t('ui.widgets.document'),
  // },
  // {
  //   handler: () => {
  //     openWindow(VBEN_GITHUB_URL, {
  //       target: '_blank',
  //     });
  //   },
  //   icon: 'hx-line-built-in:gitlab-line',
  //   text: 'GitLab',
  // },
  {
    handler: () => {
      handleOpenAccountSwitch();
    },
    icon: 'hx-line-built-in:arrow-left-right-line',
    text: '账号切换',
  },
  // {
  //   handler: () => {
  //     openWindow(`${VBEN_GITHUB_URL}/issues`, {
  //       target: '_blank',
  //     });
  //   },
  //   icon: CircleHelp,
  //   text: $t('ui.widgets.qa'),
  // },
]);

const avatar = ref(
  userStore.accountInfo?.avatar ?? preferences.app.defaultAvatar,
);
const avatarBlobUrl = ref('');
const isFileId = (val: string | undefined) => {
  if (!val) return false;
  return (
    !val.startsWith('http') &&
    !val.startsWith('/') &&
    !val.startsWith('data:') &&
    !val.includes(':')
  );
};

watch(
  () => userStore.accountInfo?.avatar,
  async (val) => {
    if (userStore.accountInfo?.loginCode === 'admin') {
      avatar.value = '/admin-avatar.png';
      return;
    }
    const raw = val ?? preferences.app.defaultAvatar;
    if (avatarBlobUrl.value.startsWith('blob:'))
      URL.revokeObjectURL(avatarBlobUrl.value);
    avatarBlobUrl.value = '';
    if (!isFileId(raw)) {
      avatar.value = raw;
      return;
    }
    avatar.value = raw;
    try {
      const res = await requestClient.get(
        `/api/common/preview/file?id=${encodeURIComponent(raw)}`,
        {
          responseType: 'blob',
          responseReturn: 'raw',
        },
      );
      avatarBlobUrl.value = URL.createObjectURL(res.data);
      avatar.value = avatarBlobUrl.value;
    } catch {
      /* 回退到原始值 */
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (avatarBlobUrl.value.startsWith('blob:'))
    URL.revokeObjectURL(avatarBlobUrl.value);
});

// 账号切换弹窗状态
const accountSwitchVisible = ref(false);

// 打开账号切换弹窗
function handleOpenAccountSwitch() {
  accountSwitchVisible.value = true;
}

async function handleLogout() {
  await authStore.logout(false);
  destroyWatermark();
  window.location.reload();
}

// 获取消息数据
async function loadNotifications() {
  try {
    const response = await getMsgByAccount();
    notifications.value = response.map((msg: UdpSysMsgAccountResponse) => ({
      id: msg.id,
      avatar: `https://avatar.vercel.sh/vercel.svg?text=${
        msg.sendAccountName?.charAt(0) || 'M'
      }`,
      date: msg.msgAcceptTime,
      isRead: false, // getMsgByAccount只返回未读消息
      message: msg.msgTitle,
      title: msg.sendAccountName || '系统消息',
    }));
  } catch (error) {
    console.error('获取消息失败:', error);
  }
}

// 标记单个消息为已读
async function handleNotificationRead(item: NotificationItem) {
  try {
    if (item.id) {
      console.log('点击通知，准备标记为已读:', item);
      await readMsg(item.id);

      // 从列表中移除已读消息
      const index = notifications.value.findIndex((n) => n.id === item.id);
      if (index !== -1) {
        notifications.value.splice(index, 1);

        // 跳转到消息列表页面并打开详情弹窗
        // 注意：id是消息账户关联ID，而msgId才是真正的消息ID
        router.push({
          path: '/sys/my-msg',
          query: {
            id: item.id, // 消息账户关联ID (用于在列表中查找)
            openDetail: 'true',
          },
        });
      }
    }
  } catch (error) {
    console.error('标记消息已读失败:', error);
  }
}

// 标记所有消息为已读
async function handleMakeAll() {
  try {
    const readPromises = notifications.value
      .filter((item) => item.id)
      .map((item: NotificationItem) => readMsg(item.id!));

    await Promise.all(readPromises);
    notifications.value = [];
  } catch (error) {
    console.error('标记所有消息已读失败:', error);
  }
}

const waterMark = computed(() => {
  return {
    open: systemStore.openWaterMark,
    options: systemStore.waterMarkOptions,
  };
});

const TOP_BACKGROUND_CACHE_KEY = 'udp:sys-config:top-background';

const getCachedTopBackground = () => {
  try {
    return JSON.parse(localStorage.getItem(TOP_BACKGROUND_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
};

// 2026年6月5日 fjl modify 动态更新地址栏图标
const updateFavicon = (iconUrl: string) => {
  if (!iconUrl) return;
  let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
  if (link) {
    link.href = iconUrl;
  } else {
    link = document.createElement('link');
    link.rel = 'icon';
    link.href = iconUrl;
    document.head.appendChild(link);
  }
};

const initSystemConfig = () => {
  baseList({ tenantId: null }).then(async (res) => {
    const topBackgroundCache = getCachedTopBackground();
    const config = {
      ...res[0],
      ...topBackgroundCache,
    };
    // 2026年6月26日 fjl modify 归一化图片地址：null/undefined/空串/字面量 "null" 一律视为无图，
    // 避免 "null" 被当成 logo/favicon 的 src 渲染，触发 .../yhdz-dist/null 的 404
    const normImg = (val) => (!val || val === 'null' ? '' : val);
    config.avatar = normImg(config.avatar);
    config.topAvatar = normImg(config.topAvatar);
    config.parentLogoUrl = normImg(config.parentLogoUrl);

    systemStore.setSystemName(config.porProjectName);
    systemStore.setSystemLogo(config.avatar);
    // 2026年6月5日 fjl modify 刷新页面后同步更新地址栏图标
    updateFavicon(config.avatar);
    localStorage.setItem('favicon_url', config.avatar);
    systemStore.setSystemVersion(config.porVersion);
    systemStore.setTopAvatar(config.topAvatar); // 兼容旧 URL 直接存
    // topAvatar 如果是文件 ID（非 http/data: 开头），则 fetch blob URL 再存
    const topAvatarVal = config.topAvatar;
    if (
      topAvatarVal &&
      !topAvatarVal.startsWith('http') &&
      !topAvatarVal.startsWith('data:')
    ) {
      requestClient
        .get(
          `/api/common/preview/file?id=${encodeURIComponent(topAvatarVal)}`,
          {
            responseType: 'blob',
            responseReturn: 'raw',
          },
        )
        .then((blobRes) => {
          systemStore.setTopAvatar(URL.createObjectURL(blobRes.data));
        })
        .catch(() => {
          systemStore.setTopAvatar('');
        });
    }
    systemStore.setTopBackgroundType(config.topBackgroundType || '1');
    systemStore.setTopBackgroundPosition(
      config.topBackgroundPosition || 'center',
    );
    systemStore.setTopBackgroundImage(config.topBackgroundImage || '');
    const topBackgroundImageVal = config.topBackgroundImage;
    if (
      topBackgroundImageVal &&
      !topBackgroundImageVal.startsWith('http') &&
      !topBackgroundImageVal.startsWith('data:')
    ) {
      requestClient
        .get(
          `/api/common/preview/file?id=${encodeURIComponent(topBackgroundImageVal)}`,
          {
            responseType: 'blob',
            responseReturn: 'raw',
          },
        )
        .then((blobRes) => {
          systemStore.setTopBackgroundImage(URL.createObjectURL(blobRes.data));
        })
        .catch(() => {
          systemStore.setTopBackgroundImage('');
        });
    }
    systemStore.setParentLogo(config.parentLogoUrl);

    // 设置 Logo 文字样式配置
    const logoTextColor = config.porTextColor || '#000000';
    const logoTextSize = config.porTextFontSize || 24; // 与 base-form.vue 保持一致
    const logoTextFont = config.porTextFontFormat || 'Microsoft YaHei';
    const topMenuTextColor = config.topMenuTextColor || '#333333';
    const topMenuActiveTextColor = config.topMenuActiveTextColor || '#1677ff';
    const topMenuTextFont = config.topMenuTextFontFormat || 'Microsoft YaHei';
    const sideMenuTextColor = config.sideMenuTextColor || '#333333';
    const sideMenuTextFont = config.sideMenuTextFontFormat || 'Microsoft YaHei';
    const sideMenuBackgroundColor = config.sideMenuBackgroundColor || '';

    systemStore.setLogoTextColor(logoTextColor);
    systemStore.setLogoTextSize(logoTextSize);
    systemStore.setLogoTextFont(logoTextFont);
    systemStore.setTopMenuTextColor(topMenuTextColor);
    systemStore.setTopMenuActiveTextColor(topMenuActiveTextColor);
    systemStore.setTopMenuTextFont(topMenuTextFont);
    systemStore.setSideMenuTextColor(sideMenuTextColor);
    systemStore.setSideMenuTextFont(sideMenuTextFont);
    systemStore.setSideMenuBackgroundColor(sideMenuBackgroundColor);

    const sideMenuBgImage = res[0].sideMenuBackgroundImage;
    systemStore.setSideMenuBackgroundImage(sideMenuBgImage || '');
    if (
      sideMenuBgImage &&
      !sideMenuBgImage.startsWith('http') &&
      !sideMenuBgImage.startsWith('data:')
    ) {
      requestClient
        .get(
          `/api/common/preview/file?id=${encodeURIComponent(sideMenuBgImage)}`,
          {
            responseType: 'blob',
            responseReturn: 'raw',
          },
        )
        .then((blobRes) => {
          systemStore.setSideMenuBackgroundImage(
            URL.createObjectURL(blobRes.data),
          );
        })
        .catch(() => {
          systemStore.setSideMenuBackgroundImage('');
        });
    }

    systemStore.setSideMenuActiveTextColor(
      res[0].sideMenuActiveTextColor || '#409EFF',
    );
    systemStore.setSideMenuActiveBgColor(
      res[0].sideMenuActiveBgColor || '#ecf5ff',
    );
    systemStore.setSideMenuActiveConfigs(res[0].menuActiveStyleList || []);

    // 同步更新 preferences，让 Logo 组件能读取到
    updatePreferences({
      logo: {
        textColor: logoTextColor,
        textSize: logoTextSize,
        textFont: logoTextFont,
      },
    });

    // 水印配置
    const { open, options } = getWaterMarkOptions(res[0]);
    systemStore.setOpenWaterMark(open);
    systemStore.setWaterMarkOptions(options);
  });

  list({ configType: 'login' }).then(async (res) => {
    // 初始密码
    const initPassword = res?.find(
      (item: { configKey: string; configValue: string }) =>
        item.configKey === 'initPassword',
    )?.configValue;
    systemStore.setInitPassword(initPassword);
  });
  list({ configType: 'desensitization' }).then((res) => {
    // 脱敏配置
    console.log('脱敏配置======', res);
    const maskConfig = {
      bankCard: false,
      email: false,
      idCard: false,
      phone: false,
    };
    res?.forEach((item: { configKey: string; configStatus: string }) => {
      switch (item.configKey) {
        case 'BankCard': {
          maskConfig.bankCard = !!+item.configStatus;
          break;
        }
        case 'Email': {
          maskConfig.email = !!+item.configStatus;
          break;
        }
        case 'IdentityCard': {
          maskConfig.idCard = !!+item.configStatus;
          break;
        }
        case 'Mobile': {
          maskConfig.phone = !!+item.configStatus;
          break;
        }
        // No default
      }
    });
    systemStore.setMaskConfig(maskConfig);
  });
};

// 查看全部消息
function handleViewAll() {
  router.push('/sys/my-msg');
}

const refreshTokenInterval = ref<NodeJS.Timeout | null>(null);

const refreshToken = () => {
  refreshTokenInterval.value = setInterval(
    () => {
      refreshTokenApi().then((res) => {
        accessStore.setAccessToken(res.token);
        accessStore.setLoginId(res.loginId);
      });
    },
    1000 * 60 * 60 * 24,
  );
};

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

// 初始化偏好设置
const initConfig = async () => {
  const { configType = 1, configValue } = await getPreferenceConfig();
  systemStore.setConfigType(configType);
  if (configValue) {
    const preferencesConfig = JSON.parse(configValue);
    preferencesConfig.app.model = configType;
    preferencesConfig.app.name =
      systemStore.systemName || preferencesConfig.app.name;
    preferencesConfig.logo.source =
      systemStore.systemLogo || preferencesConfig.logo.source;
    updatePreferences(preferencesConfig);
  } else {
    updatePreferences({
      app: {
        model: configType || 1,
      },
    });
  }
  systemStore.setConfig(JSON.stringify(preferences));
};

// 保存偏好设置
const savePreferencesAndClose = async (callback: () => void) => {
  try {
    await savePreferenceConfig({
      configType: preferences.app.model,
      configValue: JSON.stringify(preferences),
    });
    systemStore.setConfig(JSON.stringify(preferences));
    callback();
    ElMessage.success('保存偏好设置成功');
  } catch (error) {
    console.error('保存偏好设置失败:', error);
  }
};

const onBeforeMenuSelect = async ({
  key,
  mode,
  cb,
}: {
  cb?: (key: string, mode?: string) => void;
  key: string;
  mode?: string;
}) => {
  const applicationList = accessStore.accessRoutes;
  console.log(
    'basic-onBeforeMenuSelect======',
    key,
    mode,
    accessStore.accessRoutes,
    applicationList,
  );
  const rootMenu = applicationList?.find((item: any) =>
    key.includes(item.path),
  );
  if (rootMenu && rootMenu?.meta?.openInNewWindow) {
    // 在此处校验, 系统外的应用是否存在账号授权
    try {
      const appId = (rootMenu?.meta?.id as string) || '1';
      const accountId = userStore.accountInfo?.id || '';
      const authResult = await checkAppAuth({ appId, accountId });
      if (!authResult?.allowed) {
        ElMessage.warning(authResult?.reason || '无访问权限');
        return;
      }
    } catch (error) {
      console.error('检查应用授权失败:', error);
      ElMessage.error('检查应用授权失败');
      return;
    }
  }
  cb && cb(key, mode);
};

onBeforeMount(() => {
  initConfig();
});

onMounted(() => {
  loadNotifications();
  initSystemConfig();
  refreshToken();

  // 设置WebSocket消息回调，收到消息时刷新通知
  websocketStore.setNotificationCallback(() => {
    console.log('收到WebSocket消息，刷新通知列表');
    loadNotifications();
  });

  // 初始化页面可见性监听器
  websocketStore.initPageVisibilityListener();

  // 自动连接WebSocket（处理页面刷新的情况）
  websocketStore.autoConnect();
});

onBeforeUnmount(() => {
  if (refreshTokenInterval.value) {
    clearInterval(refreshTokenInterval.value);
  }

  // 移除WebSocket通知回调
  websocketStore.setNotificationCallback(null);
});
</script>

<template>
  <BasicLayout
    @clear-preferences-and-logout="handleLogout"
    @click-logo="router.push({ name: 'NavHome' })"
    @save-preferences-and-close="savePreferencesAndClose"
    @before-menu-select="onBeforeMenuSelect"
  >
   <!-- fjl modify -->
    <!-- 顶部应用菜单左边的首页按钮 -->
    <!-- 首页按钮已隐藏 -->
    <template #menu-prefix />
    <template #header-right-65>
      <el-tooltip content="返回大屏" placement="bottom">
        <button
          class="mr-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-primary/20"
          @click="router.push('/screen')"
        >
          <img src="../views/navHome/images/back.png" alt="返回大屏" />
        </button>
      </el-tooltip>
    </template>
    <template #user-dropdown>
      <UserDropdown
        :avatar
        :menus
        :text="userStore.accountInfo?.nickname"
        :description="userStore.userInfo?.mobile"
        @logout="handleLogout"
      />
    </template>
    <template #notification>
      <Notification
        :dot="showDot"
        :notifications="notifications"
        @make-all="handleMakeAll"
        @read="handleNotificationRead"
        @view-all="handleViewAll"
        @refresh="loadNotifications"
      />
    </template>
    <template #extra>
      <AuthenticationLoginExpiredModal
        v-model:open="accessStore.loginExpired"
        :avatar
      >
        <LoginForm />
      </AuthenticationLoginExpiredModal>
      <!-- 2026年7月7日 fjl modify 左下角 AI 助手抽屉入口 -->
      <AiAgentDrawer v-if="isConfigEnabled('ai.agent.assistant')" />
    </template>
    <template #lock-screen>
      <LockScreen :avatar @to-login="handleLogout" />
    </template>
  </BasicLayout>

  <!-- 账号切换弹窗 -->
  <AccountSwitchDialog v-model:open="accountSwitchVisible" />
</template>
