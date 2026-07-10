<script setup lang="ts">
// 扩展原始类型
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Icon } from '@udp/component-ui';
import { updatePreferences } from '@udp/preferences';

import { baseList, listByKey } from '#/api/sys-config';
import { getCurrentTemplate } from '#/api/template-config';
import { useAppConfig } from '@udp/hooks';
import { useSystemStore } from '@udp/stores';

interface TemplateConfigResponse {
  id?: string;
  templateName?: string;
  templateIcon?: string;
  templateStatus?: number;
  templateBuiltin?: number;
  createTime?: string;
  updateTime?: string;
  avatar?: string;
  // 添加新字段
  loginSlogan?: string;
  loginDescribe?: string;
  imageId?: string;
  imageData?: string; // 后端返回的 Base64 编码背景图文件流
}

// 引入router以修改meta数据
const router = useRouter();
const systemStore = useSystemStore();

// 模板信息
const templateInfo = ref<TemplateConfigResponse>({});
const portalConfig = ref<any>({});
const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

// 监听模板信息变化，将loginSlogan和loginDescribe注入到路由meta中
watch(
  () => templateInfo.value,
  (newInfo) => {
    if (newInfo) {
      // 修改当前路由的meta数据
      const currentRoute = router.currentRoute.value;
      currentRoute.meta.loginSlogan = newInfo.loginSlogan;
      currentRoute.meta.loginDescribe = newInfo.loginDescribe;
    }
  },
  { deep: true },
);

// 计算背景样式
const backgroundStyle = computed(() => {
  // 有 imageData → 用 Base64 文件流
  if (templateInfo.value.imageData) {
    return {
      background: `url(data:image/png;base64,${templateInfo.value.imageData}) no-repeat center/cover`,
    };
  }
  // 有 imageId 但无 imageData → 兼容旧数据 fallback 到 URL
  if (templateInfo.value.imageId) {
    return {
      background: `url(${apiURL}/api/common/image/queryById?id=${templateInfo.value.imageId}) no-repeat center/cover`,
    };
  }
  // 都没有 → 不设背景，回到 CSS 默认样式
  return {};
});

// 是否显示 Logo 图片
const hasLogoImage = computed(() => {
  return !!(portalConfig.value?.avatar || templateInfo.value?.templateIcon);
});

// 布局配置相关代码（下版本开发）
const currentLayout = ref('right');
const currentLayoutIcon = computed(() => {
  return (
    layoutList.find((item) => item.value === currentLayout.value)?.icon ||
    'fluent:layout-column-two-focus-right-16-filled'
  );
});
const layoutList = [
  {
    label: '居左',
    value: 'left',
    icon: 'fluent:layout-column-two-focus-left-16-filled',
  },
  {
    label: '居中',
    value: 'center',
    icon: 'material-symbols:picture-in-picture-center-outline-rounded',
  },
  {
    label: '居右',
    value: 'right',
    icon: 'fluent:layout-column-two-focus-right-16-filled',
  },
];

// 记住密码的存储key（与 login-form.vue 保持一致）
const REMEMBER_KEY = 'udp_remember_login';

// 获取记住的租户ID
const getRememberedTenantId = (): string | null => {
  try {
    const remembered = localStorage.getItem(REMEMBER_KEY);
    if (remembered) {
      const data = JSON.parse(remembered);
      return data.tenantId || null;
    }
  } catch (e) {
    console.error('读取记住的登录信息失败', e);
  }
  return null;
};

// 动态修改浏览器图标
const updateFavicon = (iconUrl: string) => {
  if (!iconUrl) return;
  // 查找现有的 favicon link 元素
  let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
  if (link) {
    link.href = iconUrl;
  } else {
    // 如果不存在，创建一个新的
    link = document.createElement('link');
    link.rel = 'icon';
    link.href = iconUrl;
    document.head.appendChild(link);
  }
};

const getConfig = async (tenantId?: string) => {
  try {
    // 优先使用传入的 tenantId，其次从 localStorage 获取
    const finalTenantId = tenantId || getRememberedTenantId();

    // 获取模板信息
    getCurrentTemplate({ tenantId: finalTenantId || null }).then((res) => {
      if (res) {
        templateInfo.value = res;
      }
    });

    // 先获取登录配置的标题
    const res = await listByKey({ tenantId: finalTenantId || null });
    const baseConfig = { ...res[0] };
    portalConfig.value.porProjectName = baseConfig.porProjectName;

    // 再获取门户配置
    const portalRes = await baseList({ tenantId: finalTenantId || null });
    if (portalRes && portalRes.length > 0) {
      portalConfig.value = { ...portalRes[0], porProjectName: portalRes[0].porProjectName || portalConfig.value.porProjectName };
      // 缓存租户模式状态，供登录表单和路由守卫使用
      localStorage.setItem(
        'tenantStatus',
        portalRes[0].tenantStatus || '1',
      );
      // 存储到 localStorage，供加载页使用
      localStorage.setItem('portal_config', JSON.stringify(portalRes[0]));
      // 动态修改浏览器图标
      if (portalConfig.value.avatar) {
        updateFavicon(portalConfig.value.avatar);
        // 2026年6月5日 fjl modify 缓存 favicon 地址，供刷新时立即使用
        localStorage.setItem('favicon_url', portalConfig.value.avatar);
      }
      updatePreferences({
        app: {
          name: portalConfig.value.porProjectName,
        },
        // 从接口获取 Logo 样式配置
        logo: {
          textColor: portalConfig.value.porTextColor || '#000000',
          textSize: portalConfig.value.porTextFontSize || 24, // 与 base-form.vue 保持一致
          textFont: portalConfig.value.porTextFontFormat || 'Microsoft YaHei',
        },
      });
      systemStore.setHomeRoute(portalConfig.value.homeRoute || '');
    }
  } catch (error) {
    console.error('获取登录模板或门户配置失败', error);
  }
};

// 获取当前登录模板和门户配置
onMounted(() => {
  getConfig();
});

// 布局配置相关代码（下版本开发）
const handleLayoutCommand = (value: string) => {
  currentLayout.value = value;
};
</script>

<template>
  <div
    class="login-container relative flex h-full w-full items-center justify-center px-[20px] md:pl-[200px] md:pr-[180px]"
    :class="{
      '!justify-start': currentLayout === 'left',
      '!justify-end': currentLayout === 'right',
    }"
    :style="backgroundStyle"
  >
    <!-- Logo -->
    <div class="absolute left-60 top-20 flex items-center">
      <img
        v-if="hasLogoImage"
        :src="portalConfig?.avatar || templateInfo?.templateIcon"
        alt="Logo"
        class="h-[96px]"
      />
      <!-- fjl modify 去掉默认名称 '统一开发框架' -->
      <span class="text-foreground ml-2 text-5xl font-medium leading-[54px]">{{
        portalConfig?.porProjectName ||
        templateInfo?.templateName ||
        ''
      }}</span>
      <!-- 版本 -->
      <!-- <span class="text-foreground ml-2 pt-3 text-sm">{{
        portalConfig?.porVersion
      }}</span> -->
    </div>

    <!-- 布局配置（下版本开发）-->
    <!-- <div
      class="bg-#F4F4F5 absolute right-4 top-4 flex items-center justify-center rounded-[50px] px-4 py-2"
    >
      <el-popover
        placement="bottom"
        trigger="hover"
        popper-style="min-width: 100px; width: 100px; padding: 8px 0px;"
      >
        <template #reference>
          <el-button type="primary" link>
            <Icon :name="currentLayoutIcon" :size="22" />
          </el-button>
        </template>
        <div
          class="text-muted-foreground flex cursor-pointer items-center justify-center py-2"
          :class="{
            'text-primary bg-primary-100': currentLayout === item.value,
          }"
          v-for="item in layoutList"
          :key="item.value"
          @click="handleLayoutCommand(item.value)"
        >
          <Icon :name="item.icon" size="22px" />
          <span class="text-md ml-2">{{ item.label }}</span>
        </div>
      </el-popover>
    </div> -->

    <!-- Login Card -->
    <div
      class="bg-background relative flex w-[460px] flex-col justify-center overflow-hidden px-4 py-[100px] shadow-2xl"
      :class="{
        'rounded-[50px] md:w-[500px] md:px-[50px] xl:w-[800px] xl:px-[200px]':
          currentLayout === 'center',
        'rounded-[20px] !px-[30px] py-[40px]': currentLayout !== 'center',
      }"
    >
      <!-- 使用router-view并传递参数 -->
      <router-view v-slot="{ Component }">
        <component
          :is="Component"
          :current-layout="currentLayout"
          :template-info="templateInfo"
          :portal-config="portalConfig"
          @get-config="getConfig"
        />
      </router-view>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  overflow: hidden;
  /* 默认渐变背景 - 当没有模板背景时使用 */
  background: radial-gradient(
    125% 125% at -2% 101%,
    rgb(97, 185, 241) 10.5%,
    rgba(148, 201, 233, 1) 16%,
    rgb(164, 207, 234) 17.5%,
    rgb(255, 255, 255) 100%
  );
}
</style>
