<script setup lang="ts">
import type { FileInfo } from '@udp/ui/components/upload/types';

import type { MenuActiveConfig } from '#/api/sys-config';

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { Dialog, Icon } from '@udp/component-ui';
import { preferences } from '@udp/preferences';
import { useAccessStore, useSystemStore, useUserStore } from '@udp/stores';
import { UdpUpload } from '@udp/ui';

import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { Watermark } from 'watermark-js-plus'; // 引入水印插件

import { requestClient } from '#/api/request';
import { baseList, updateBaseConfig } from '#/api/sys-config';
import { AvatarCropper } from '#/components/avatar-cropper';
import { getWaterMarkOptions } from '#/utils';

const watermark = ref();
// 水印颜色
let waterMarkTextColorStr = 'gray';
// 水印密度
let height = 100;

const userStore = useUserStore();
let contentStr = `${userStore.userInfo?.name}`;
const NameStr = `${userStore.userInfo?.name}`;
const userNameStr = `${userStore.accountInfo?.loginCode}`;
const tenantNameStr = `${userStore.accountInfo?.tenantName}`;
const ipStr = `${userStore.accountInfo?.ip}`;
// 是否为平台管理员（租户ID为0），仅平台管理员可操作租户模式开关
const isPlatformAdmin = userStore.accountInfo?.tenantId === '0';

const fontOptions = [
  { label: '微软雅黑', value: 'Microsoft YaHei' },
  { label: '宋体', value: 'SimSun' },
  { label: '黑体', value: 'SimHei' },
  { label: '楷体', value: 'KaiTi' },
  { label: '仿宋', value: 'FangSong' },
  { label: '华文中宋', value: 'STZhongsong' },
  { label: '华文楷体', value: 'STKaiti' },
  { label: '华文黑体', value: 'STHeiti' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Times New Roman', value: 'Times New Roman' },
];

const topBackgroundTypeOptions = [
  { label: '原顶栏背景', value: '1' },
  { label: '延展背景栏', value: '2' },
];

const topBackgroundPositionOptions = [
  { label: '居左', value: 'left' },
  { label: '居中', value: 'center' },
  { label: '居右', value: 'right' },
];

const TOP_BACKGROUND_CACHE_KEY = 'udp:sys-config:top-background';

const getCachedTopBackground = (): Partial<BaseConfig> => {
  try {
    return JSON.parse(localStorage.getItem(TOP_BACKGROUND_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
};

const setCachedTopBackground = (config: BaseConfig) => {
  localStorage.setItem(
    TOP_BACKGROUND_CACHE_KEY,
    JSON.stringify({
      topBackgroundImage: config.topBackgroundImage || '',
      topBackgroundPosition: config.topBackgroundPosition || 'center',
      topBackgroundType: config.topBackgroundType || '1',
    }),
  );
};

const accessStore = useAccessStore();
const menuTreeOptions = computed(() => accessStore.accessMenus);

const addWatermarkPreview = () => {
  watermark.value = new Watermark({
    parent: '.waterReview',
    fontSize: '16px',
    fontColor: waterMarkTextColorStr,
    content: contentStr,
    contentType: 'text',
    globalAlpha: 0.25,
    gridLayoutOptions: {
      cols: 2,
      gap: [20, 20],
      matrix: [
        [1, 0],
        [0, 1],
      ],
      rows: 2,
    },
    height,
    layout: 'grid',
    rotate: 30,
    width: 160,
  });

  watermark.value.create(); // 添加水印
};

const delWatermarkPreview = () => {
  watermark.value && watermark.value.destroy(); // 删除水印
};

// 组件状态
const loading = ref(false);

const systemStore = useSystemStore();

export interface BaseConfig {
  id?: string;
  porLogoUrl?: string;
  porProjectName?: string;
  porVersion?: string;
  homeRoute?: string;
  waterMarkStatus?: string;
  waterMarkText?: string;
  waterMarkTextColor?: string;
  waterMarkTextSize?: string;
  avatar?: string;
  topAvatar?: string; // 顶部菜单背景图片
  topBackgroundType?: string; // 顶部背景类型 1 原顶栏 2 延展背景栏
  topBackgroundImage?: string; // 顶部延展背景图片
  topBackgroundPosition?: string; // 顶部延展背景位置
  topMenuActiveTextColor?: string; // 顶部一级菜单激活颜色
  mobileVersion?: string; // 移动端版本号
  /**
   * Logo文本颜色
   */
  porTextColor?: string;
  /**
   * Logo文本字体
   */
  porTextFontFormat?: string;
  /**
   * Logo文本字体大小
   */
  porTextFontSize?: number | string;
  /**
   * 顶部一级菜单文本颜色
   */
  topMenuTextColor?: string;
  /**
   * 顶部一级菜单文本字体
   */
  topMenuTextFontFormat?: string;
  /**
   * 侧边菜单文本颜色
   */
  sideMenuTextColor?: string;
  /**
   * 侧边菜单文本字体
   */
  sideMenuTextFontFormat?: string;
  /**
   * 侧边菜单背景色
   */
  sideMenuBackgroundColor?: string;
  /**
   * 侧边菜单背景图片
   */
  sideMenuBackgroundImage?: string;
  /**
   * 侧边菜单激活文字颜色
   */
  sideMenuActiveTextColor?: string;
  /**
   * 侧边菜单激活背景色
   */
  sideMenuActiveBgColor?: string;
  /**
   * 侧边菜单各级菜单激活配置
   */
  menuActiveStyleList?: MenuActiveConfig[];
  /**
   * 创建时间
   */
  crateTime?: string;
  /**
   * 创建者ID
   */
  createUser?: string;
  /**
   * 0:未删除 1:删除
   */
  delFlag?: number;

  /**
   * 更新日期
   */
  updateUser?: string;
  /**
   * 更新者ID
   */
  updaterId?: string;
  /**
   * 租户模式状态 0：关闭 1：开启
   */
  tenantStatus?: string;
  [property: string]: any;
}

const waterMarkTexOptions = [
  { label: '账号', value: '1' },
  { label: '姓名', value: '2' },
  { label: 'IP', value: '3' },
  { label: '当前时间', value: '4' },
  { label: '租户名', value: '5' },
];

const waterMarkTextColorOptions = [
  { label: '浅色', value: '1' },
  { label: '标准', value: '2' },
  { label: '深色', value: '3' },
];

const waterMarkTextSizeOptions = [
  { label: '稀疏', value: '1' },
  { label: '标准', value: '2' },
  { label: '密集', value: '3' },
];

const data = ref<BaseConfig>([]);
const originalData = ref<BaseConfig>({}); // 保存原始数据

// ---- topAvatar blob URL 管理 ----
const topAvatarBlobUrl = ref('');
let currentTopAvatarId = '';

async function fetchTopAvatarBlob(imageId: string): Promise<string> {
  const res = await requestClient.get(
    `/api/common/preview/file?id=${encodeURIComponent(imageId)}`,
    { responseType: 'blob', responseReturn: 'raw' },
  );
  return URL.createObjectURL(res.data);
}

watch(
  () => data.value?.topAvatar,
  async (newId) => {
    if (!newId || newId.startsWith('data:') || newId.startsWith('http')) return;
    if (newId === currentTopAvatarId && topAvatarBlobUrl.value) return;
    if (topAvatarBlobUrl.value) URL.revokeObjectURL(topAvatarBlobUrl.value);
    currentTopAvatarId = newId;
    try {
      topAvatarBlobUrl.value = await fetchTopAvatarBlob(newId);
    } catch (error) {
      console.error('获取顶部菜单背景图失败', error);
      topAvatarBlobUrl.value = '';
    }
  },
);

onBeforeUnmount(() => {
  if (topAvatarBlobUrl.value) URL.revokeObjectURL(topAvatarBlobUrl.value);
});

// UdpUpload 上传成功回调
const handleTopAvatarSuccess = (fileInfo: FileInfo) => {
  if (fileInfo?.id) {
    data.value.topAvatar = fileInfo.id;
  }
};

const handleRemoveTopAvatar = () => {
  data.value.topAvatar = '';
  if (topAvatarBlobUrl.value) URL.revokeObjectURL(topAvatarBlobUrl.value);
  topAvatarBlobUrl.value = '';
  currentTopAvatarId = '';
};

const topAvatarIsFileId = computed(() => {
  const val = data.value?.topAvatar;
  return !!val && !val.startsWith('data:') && !val.startsWith('http');
});

const topAvatarSrc = computed(() => {
  if (topAvatarIsFileId.value) return topAvatarBlobUrl.value;
  return data.value?.topAvatar || '';
});
// ---- END topAvatar blob URL 管理 ----

// ---- topBackgroundImage blob URL 管理 ----
const topBackgroundBlobUrl = ref('');
let currentTopBackgroundId = '';

watch(
  () => data.value?.topBackgroundImage,
  async (newId) => {
    if (!newId || newId.startsWith('data:') || newId.startsWith('http')) return;
    if (newId === currentTopBackgroundId && topBackgroundBlobUrl.value) return;
    if (topBackgroundBlobUrl.value) {
      URL.revokeObjectURL(topBackgroundBlobUrl.value);
    }
    currentTopBackgroundId = newId;
    try {
      topBackgroundBlobUrl.value = await fetchTopAvatarBlob(newId);
    } catch (error) {
      console.error('获取顶部延展背景图失败', error);
      topBackgroundBlobUrl.value = '';
    }
  },
);

onBeforeUnmount(() => {
  if (topBackgroundBlobUrl.value) {
    URL.revokeObjectURL(topBackgroundBlobUrl.value);
  }
});

const handleTopBackgroundSuccess = (fileInfo: FileInfo) => {
  if (fileInfo?.id) {
    data.value.topBackgroundImage = fileInfo.id;
  }
};

const handleRemoveTopBackground = () => {
  data.value.topBackgroundImage = '';
  if (topBackgroundBlobUrl.value) {
    URL.revokeObjectURL(topBackgroundBlobUrl.value);
  }
  topBackgroundBlobUrl.value = '';
  currentTopBackgroundId = '';
};

const topBackgroundIsFileId = computed(() => {
  const val = data.value?.topBackgroundImage;
  return !!val && !val.startsWith('data:') && !val.startsWith('http');
});

const topBackgroundSrc = computed(() => {
  if (topBackgroundIsFileId.value) return topBackgroundBlobUrl.value;
  return data.value?.topBackgroundImage || '';
});
// ---- END topBackgroundImage blob URL 管理 ----

// ---- sideMenuBgImage blob URL 管理 ----
const sideMenuBgBlobUrl = ref('');
let currentSideMenuBgId = '';

watch(
  () => data.value?.sideMenuBackgroundImage,
  async (newId) => {
    if (!newId || newId.startsWith('data:') || newId.startsWith('http')) return;
    if (newId === currentSideMenuBgId && sideMenuBgBlobUrl.value) return;
    if (sideMenuBgBlobUrl.value) URL.revokeObjectURL(sideMenuBgBlobUrl.value);
    currentSideMenuBgId = newId;
    try {
      sideMenuBgBlobUrl.value = await fetchTopAvatarBlob(newId);
    } catch (error) {
      console.error('获取侧边菜单背景图失败', error);
      sideMenuBgBlobUrl.value = '';
    }
  },
);

onBeforeUnmount(() => {
  if (sideMenuBgBlobUrl.value) URL.revokeObjectURL(sideMenuBgBlobUrl.value);
});

const handleSideMenuBgSuccess = (fileInfo: FileInfo) => {
  if (fileInfo?.id) {
    data.value.sideMenuBackgroundImage = fileInfo.id;
  }
};

const handleRemoveSideMenuBg = () => {
  data.value.sideMenuBackgroundImage = '';
  if (sideMenuBgBlobUrl.value) URL.revokeObjectURL(sideMenuBgBlobUrl.value);
  sideMenuBgBlobUrl.value = '';
  currentSideMenuBgId = '';
};

const sideMenuBgIsFileId = computed(() => {
  const val = data.value?.sideMenuBackgroundImage;
  return !!val && !val.startsWith('data:') && !val.startsWith('http');
});

const sideMenuBgSrc = computed(() => {
  if (sideMenuBgIsFileId.value) return sideMenuBgBlobUrl.value;
  return data.value?.sideMenuBackgroundImage || '';
});
// ---- END sideMenuBgImage blob URL 管理 ----

// ---- 菜单激活配置 ----
const menuActiveConfigs = ref<MenuActiveConfig[]>([]);

const initMenuActiveConfigs = (configs?: MenuActiveConfig[]) => {
  menuActiveConfigs.value =
    configs && configs.length > 0 ? configs.map((c) => ({ ...c })) : [];
  if (!data.value.sideMenuActiveTextColor) {
    data.value.sideMenuActiveTextColor = '#409EFF';
  }
  if (!data.value.sideMenuActiveBgColor) {
    data.value.sideMenuActiveBgColor = '#ecf5ff';
  }
};

const usedMenuLevels = computed(
  () =>
    new Set(
      menuActiveConfigs.value
        .map((c) => c.menuLevel)
        .filter((l): l is number => l != null),
    ),
);

const addMenuActiveConfig = () => {
  const used = usedMenuLevels.value;
  let level = 1;
  while (used.has(level) && level <= 5) {
    level++;
  }
  if (level > 5) {
    ElMessage.warning('最多只能添加5个自定义菜单配置');
    return;
  }
  menuActiveConfigs.value.push({
    menuLevel: level,
    textColor: data.value.sideMenuActiveTextColor || '#409EFF',
    backgroundColor: data.value.sideMenuActiveBgColor || '#ecf5ff',
  });
};

const removeMenuActiveConfig = (index: number) => {
  menuActiveConfigs.value.splice(index, 1);
};

const getActiveStyleForPreview = (
  config?: MenuActiveConfig,
): Record<string, string> => {
  const textColor =
    config?.textColor || data.value.sideMenuActiveTextColor || '#409EFF';
  const bgColor =
    config?.backgroundColor || data.value.sideMenuActiveBgColor || '#ecf5ff';
  return { color: textColor, backgroundColor: bgColor };
};
// ---- END 菜单激活配置 ----

const handleSubmit = async () => {
  if (loading.value) return; // 防止重复点击

  loading.value = true;

  // 验证必填字段，如果为空则使用原始数据
  const submitData = { ...data.value };

  submitData.menuActiveStyleList = menuActiveConfigs.value.map((c) => ({
    ...c,
  }));

  if (!submitData.porTextColor) {
    submitData.porTextColor = originalData.value.porTextColor || '';
    ElMessage.warning('标题颜色为空，将使用之前的数据');
  }

  if (!submitData.porTextFontFormat?.trim()) {
    submitData.porTextFontFormat = originalData.value.porTextFontFormat || '';
    ElMessage.warning('标题字体为空，将使用之前的数据');
  }

  if (!submitData.porTextFontSize) {
    submitData.porTextFontSize = originalData.value.porTextFontSize || 24;
    ElMessage.warning('标题字体大小为空，将使用之前的数据');
  }

  try {
    await updateBaseConfig(submitData);
    setCachedTopBackground(submitData);
    ElMessage.success('修改配置成功');
    initData();
    window.location.reload();
  } catch (error) {
    console.error('提交失败:', error);
    ElMessage.error('提交失败，请重试');
  } finally {
    loading.value = false;
  }
};

// 初始化表单数据
const initData = () => {
  loading.value = true;
  baseList({ tenantId: null })
    .then((res) => {
      loading.value = false;
      if (res) {
        const baseConfig = res[0] ?? {};
        data.value = {
          ...baseConfig,
          ...getCachedTopBackground(),
        };

        // 设置 Logo 文本样式默认值
        if (!data.value.porTextColor) {
          data.value.porTextColor = '#000000';
        }
        if (!data.value.porTextFontSize) {
          data.value.porTextFontSize = 24;
        }
        data.value.porTextFontSize = Number(data.value.porTextFontSize);
        if (!data.value.porTextFontFormat) {
          data.value.porTextFontFormat = 'Microsoft YaHei';
        }
        if (!data.value.topMenuTextColor) {
          data.value.topMenuTextColor = '#333333';
        }
        if (!data.value.topMenuActiveTextColor) {
          data.value.topMenuActiveTextColor = '#1677ff';
        }
        if (!data.value.topMenuTextFontFormat) {
          data.value.topMenuTextFontFormat = 'Microsoft YaHei';
        }
        if (!data.value.topBackgroundType) {
          data.value.topBackgroundType = data.value.topBackgroundImage
            ? '2'
            : '1';
        }
        if (!data.value.topBackgroundPosition) {
          data.value.topBackgroundPosition = 'center';
        }
        if (!data.value.sideMenuTextColor) {
          data.value.sideMenuTextColor = '#333333';
        }
        if (!data.value.sideMenuTextFontFormat) {
          data.value.sideMenuTextFontFormat = 'Microsoft YaHei';
        }

        initMenuActiveConfigs(data.value.menuActiveStyleList);

        // 保存原始数据用于验证
        originalData.value = { ...data.value };
        changeSystemState();
        changeWaterTest(data.value.waterMarkText);
        changewaterMarkTextColor(data.value.waterMarkTextColor);
        changewaterMarkTextSize(data.value.waterMarkTextSize);
        if (data.value.waterMarkStatus === '1') {
          // 获取当前时间
          addWatermarkPreview();
        } else {
          delWatermarkPreview();
        }
      } else {
        ElMessage.error(res.msg || '登录配置列表获取失败');
      }
    })
    .catch((error) => {
      loading.value = false;
      ElMessage.error(error || '登录配置列表收获失败');
    });
};

const updateAvatarVisible = ref(false);
const avatarCropperRef = ref();
const isBaseLogo = ref(true);
const handleOpenAvatarCropper = (_isBaseLogo: boolean = true) => {
  updateAvatarVisible.value = true;
  isBaseLogo.value = _isBaseLogo;
};
const updateAvatarCommit = async () => {
  // 保留透明背景，使用base64格式
  const base64 = await avatarCropperRef.value.getBase64();
  console.log(112_233, base64);
  if (isBaseLogo.value) {
    data.value.avatar = base64;
  } else {
    data.value.parentLogoUrl = base64;
  }
  updateAvatarClose();
};
const updateAvatarClose = () => {
  updateAvatarVisible.value = false;
  isBaseLogo.value = true;
};

// 删除 LOGO
const handleDeleteAvatar = (event: Event) => {
  event.stopPropagation();
  data.value.avatar = '';
};

// 删除父级LOGO
const handleDeleteParentLogo = (event: Event) => {
  event.stopPropagation();
  data.value.parentLogoUrl = '';
};

const changeWaterMarkOpen = () => {
  if (data.value.waterMarkStatus === '1') {
    delWatermarkPreview();
    addWatermarkPreview();
  } else {
    delWatermarkPreview();
  }
};

const changeWaterTest = (value: any) => {
  data.value.waterMarkText = value;
  // 获取当前时间
  const today = dayjs().format('YYYY-MM-DD');
  // 获取主机ip
  switch (value) {
    case '1': {
      contentStr = userNameStr;
      break;
    }
    case '2': {
      contentStr = NameStr;
      break;
    }
    case '3': {
      contentStr = ipStr;
      break;
    }
    case '4': {
      contentStr = `${today}`;
      break;
    }
    case '5': {
      contentStr = tenantNameStr;
      break;
    }
    // No default
  }
  delWatermarkPreview();
  addWatermarkPreview();
};

const changewaterMarkTextColor = (value: any) => {
  data.value.waterMarkTextColor = value;
  switch (value) {
    case '1': {
      waterMarkTextColorStr = '#C0C0C0';
      break;
    }
    case '2': {
      waterMarkTextColorStr = 'gray';
      break;
    }
    case '3': {
      waterMarkTextColorStr = 'black';
      break;
    }
    // No default
  }
  delWatermarkPreview();
  addWatermarkPreview();
};

const changewaterMarkTextSize = (value: any) => {
  data.value.waterMarkTextSize = value;
  switch (value) {
    case '1': {
      height = 250;
      break;
    }
    case '2': {
      height = 150;
      break;
    }
    case '3': {
      height = 100;
      break;
    }
  }
  delWatermarkPreview();
  addWatermarkPreview();
};

const changeSystemState = () => {
  // 设置系统名称、版本号、LOGO
  systemStore.setSystemName(data.value.porProjectName || preferences.app.name);
  systemStore.setSystemVersion(data.value.porVersion || '');
  // Logo 不使用 fallback，空值保持空值（用户删除后不显示默认 logo）
  systemStore.setSystemLogo(data.value.avatar || '');
  systemStore.setParentLogo(data.value.parentLogoUrl || '');
  systemStore.setTopMenuTextColor(data.value.topMenuTextColor || '#333333');
  systemStore.setTopMenuActiveTextColor(
    data.value.topMenuActiveTextColor || '#1677ff',
  );
  systemStore.setTopMenuTextFont(
    data.value.topMenuTextFontFormat || 'Microsoft YaHei',
  );
  const topBackgroundType = data.value.topBackgroundType || '1';
  systemStore.setTopAvatar(
    topBackgroundType === '1' ? topAvatarSrc.value || '' : '',
  );
  systemStore.setTopBackgroundType(topBackgroundType);
  systemStore.setTopBackgroundImage(
    topBackgroundType === '2' ? topBackgroundSrc.value || '' : '',
  );
  systemStore.setTopBackgroundPosition(
    data.value.topBackgroundPosition || 'center',
  );
  systemStore.setSideMenuTextColor(data.value.sideMenuTextColor || '#333333');
  systemStore.setSideMenuTextFont(
    data.value.sideMenuTextFontFormat || 'Microsoft YaHei',
  );
  systemStore.setSideMenuBackgroundColor(
    data.value.sideMenuBackgroundColor || 'transparent',
  );
  // 设置水印状态、选项
  const { open, options } = getWaterMarkOptions(data.value);
  systemStore.setOpenWaterMark(open);
  systemStore.setWaterMarkOptions(options);
};
// 生命周期
onMounted(() => {
  initData();
  console.log('表单组件已挂载');
  // 初始化数据已在watch中处理
});

onBeforeUnmount(() => {
  delWatermarkPreview();
});

defineExpose({
  handleSubmit,
  initData,
});
</script>

<template>
  <div class="base-config-page">
    <section class="config-section">
      <div class="config-section__header">
        <div class="config-section__title">系统身份</div>
      </div>
      <div class="config-section__body">
        <div v-if="isPlatformAdmin" class="field-row">
          <div>
            <div class="field-label">租户模式</div>
            <div class="field-hint">
              关闭后登录页将隐藏租户选择器，默认使用平台管理员租户，且租户管理菜单不展示
            </div>
          </div>
          <el-switch
            active-value="1"
            inactive-value="0"
            v-model="data.tenantStatus"
          />
        </div>

        <div class="field-grid">
          <div class="field-stack">
            <div class="field-label">项目名称</div>
            <el-input
              v-model.trim="data.porProjectName"
              placeholder="请输入项目名称"
              clearable
              show-word-limit
              :maxlength="30"
            />
          </div>

          <div class="field-stack field-stack--small">
            <div class="field-label">版本号</div>
            <el-input
              v-model.trim="data.porVersion"
              placeholder="请输入版本号"
              clearable
              show-word-limit
              :maxlength="20"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="config-section">
      <div class="config-section__header">
        <div class="config-section__title">首页配置</div>
      </div>
      <div class="config-section__body">
        <div class="field-grid field-grid--three">
          <div class="field-stack">
            <div class="field-label">首页配置</div>
            <el-tree-select
              v-model="data.homeRoute"
              placeholder="请选择首页菜单"
              :data="menuTreeOptions"
              :props="{
                label: 'name',
                value: 'path',
                children: 'children',
                disabled: 'disabled',
              }"
              filterable
              clearable
              value-on-clear=""
            />
          </div>
        </div>
      </div>
    </section>

    <section class="config-section">
      <div class="config-section__header">
        <div class="config-section__title">品牌视觉</div>
      </div>
      <div class="config-section__body">
        <div class="asset-grid">
          <div class="field-stack">
            <div class="field-label">父级LOGO</div>
            <div
              class="hover:border-primary group relative flex h-[90px] w-[250px] items-center justify-center rounded-[var(--radius)] border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
              @click="handleOpenAvatarCropper(false)"
            >
              <img
                v-if="data.parentLogoUrl"
                :src="data.parentLogoUrl"
                class="h-full w-full rounded-[var(--radius)] object-contain"
              />
              <Icon
                v-else
                name="ep:plus"
                class="group-hover:text-primary h-8 w-8"
              />
              <span
                v-if="data.parentLogoUrl"
                class="absolute right-1 top-1 z-10"
                @click.stop="handleDeleteParentLogo($event)"
              >
                <Icon
                  name="ep:circle-close-filled"
                  class="h-4 w-4 cursor-pointer text-gray-500 opacity-0 transition-opacity hover:text-gray-700 group-hover:opacity-100"
                />
              </span>
            </div>
            <div class="field-hint">
              限制图片格式为png, jpg, jpeg，不得超过2MB
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">LOGO</div>
            <div
              class="hover:border-primary group relative flex h-[90px] w-[90px] items-center justify-center rounded-[var(--radius)] border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
              @click="handleOpenAvatarCropper(true)"
            >
              <img
                v-if="data.avatar"
                :src="data.avatar"
                class="h-full w-full rounded-[var(--radius)] object-contain"
              />
              <Icon
                v-else
                name="ep:plus"
                class="group-hover:text-primary h-8 w-8"
              />
              <span
                v-if="data.avatar"
                class="absolute right-1 top-1 z-10"
                @click.stop="handleDeleteAvatar($event)"
              >
                <Icon
                  name="ep:circle-close-filled"
                  class="h-4 w-4 cursor-pointer text-gray-500 opacity-0 transition-opacity hover:text-gray-700 group-hover:opacity-100"
                />
              </span>
            </div>
            <div class="field-hint">
              限制图片格式为png, jpg, jpeg，不得超过2MB
            </div>
          </div>
        </div>

        <div class="field-grid field-grid--three">
          <div class="field-stack">
            <div class="field-label">
              标题颜色
              <span class="text-red-500">*</span>
            </div>
            <div class="field-inline">
              <el-color-picker v-model="data.porTextColor" />
              <el-input :model-value="data.porTextColor" readonly />
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">
              标题字体
              <span class="text-red-500">*</span>
            </div>
            <el-select
              v-model="data.porTextFontFormat"
              placeholder="请选择标题字体"
            >
              <el-option
                v-for="item in fontOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :style="{ fontFamily: item.value }"
              />
            </el-select>
          </div>

          <div class="field-stack">
            <div class="field-label">
              标题字体大小
              <span class="text-red-500">*</span>
            </div>
            <span
              class="font-preview"
              :style="{
                fontSize: `${data.porTextFontSize}px`,
                fontFamily: data.porTextFontFormat,
                color: data.porTextColor,
              }"
            >
              AaBbCc
            </span>
            <div class="field-inline field-inline--slider">
              <el-slider
                v-model="data.porTextFontSize"
                :min="12"
                :max="48"
                :step="1"
                :show-tooltip="false"
              />
              <span class="size-value">{{ data.porTextFontSize }}px</span>
            </div>
          </div>
        </div>

        <div class="preview-block">
          <div class="preview-block__title">效果演示</div>
          <div class="brand-preview">
            <div class="brand-preview__parent-logo">
              <img
                v-if="data.parentLogoUrl"
                :src="data.parentLogoUrl"
                alt="父级LOGO预览"
              />
              <span v-else>父级LOGO</span>
            </div>
            <div class="brand-preview__logo">
              <img v-if="data.avatar" :src="data.avatar" alt="LOGO预览" />
              <span v-else>LOGO</span>
            </div>
            <div
              class="brand-preview__title"
              :style="{
                color: data.porTextColor,
                fontFamily: data.porTextFontFormat,
                fontSize: `${data.porTextFontSize}px`,
              }"
            >
              {{ data.porProjectName || '翼构-统一开发平台' }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="config-section">
      <div class="config-section__header">
        <div class="config-section__title">侧边导航</div>
      </div>
      <div class="config-section__body">
        <div class="field-grid field-grid--three">
          <div class="field-stack">
            <div class="field-label">菜单标题颜色</div>
            <div class="field-inline">
              <el-color-picker v-model="data.sideMenuTextColor" />
              <el-input :model-value="data.sideMenuTextColor" readonly />
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">菜单标题字体</div>
            <el-select
              v-model="data.sideMenuTextFontFormat"
              placeholder="请选择侧边菜单标题字体"
            >
              <el-option
                v-for="item in fontOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :style="{ fontFamily: item.value }"
              />
            </el-select>
          </div>

          <div class="field-stack">
            <div class="field-label">侧边菜单背景色</div>
            <div class="field-inline">
              <el-color-picker
                v-model="data.sideMenuBackgroundColor"
                show-alpha
                color-format="hex"
                value-on-clear=""
              />
              <el-input :model-value="data.sideMenuBackgroundColor" readonly />
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">侧边菜单背景图片</div>
            <div class="side-menu-bg-upload relative">
              <UdpUpload
                accept="image/png,image/jpg,image/jpeg"
                :max-size="2"
                :show-file-list="false"
                :show-success-message="true"
                :request-fn="
                (url, data, config) => requestClient.post(url, data, config)
              "
                @success="handleSideMenuBgSuccess"
              >
                <div
                  class="hover:border-primary relative flex h-[400px] w-[130px] max-w-full items-center justify-center rounded border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
                >
                  <img
                    v-if="sideMenuBgSrc"
                    :src="sideMenuBgSrc"
                    alt="侧边菜单背景"
                    class="h-full w-full rounded object-cover"
                  />
                  <Icon v-else name="ep:plus" class="h-8 w-8 text-gray-400" />
                </div>
              </UdpUpload>
              <span
                v-if="sideMenuBgSrc"
                class="absolute right-1 top-1 z-10 cursor-pointer"
                @click="handleRemoveSideMenuBg"
              >
              <Icon
                name="ep:circle-close-filled"
                class="h-4 w-4 text-gray-500 hover:text-gray-700"
              />
            </span>
            </div>
            <div class="field-hint">
              建议上传窄长图片，尺寸建议 260x800 像素以内，文件大小不超过 2MB
            </div>
          </div>
        </div>

        <div class="menu-active-config">
          <div class="menu-active-config__header">
            <div class="field-label">菜单激活配置</div>
            <div class="field-hint">
              配置各级菜单激活时的标题及图标颜色、菜单项背景色
            </div>
          </div>

          <div class="menu-active-config__default">
            <div class="menu-active-config__row">
              <div class="menu-active-config__label">
                <span class="menu-active-config__tag">默认</span>
                <span>默认菜单</span>
              </div>
              <div class="menu-active-config__fields">
                <div class="field-stack">
                  <div class="field-label field-label--sm">激活标题颜色</div>
                  <div class="field-inline">
                    <el-color-picker v-model="data.sideMenuActiveTextColor" />
                    <el-input
                      :model-value="data.sideMenuActiveTextColor"
                      readonly
                    />
                  </div>
                </div>
                <div class="field-stack">
                  <div class="field-label field-label--sm">激活背景色</div>
                  <div class="field-inline">
                    <el-color-picker
                      v-model="data.sideMenuActiveBgColor"
                      show-alpha
                      color-format="hex"
                      value-on-clear=""
                    />
                    <el-input
                      :model-value="data.sideMenuActiveBgColor"
                      readonly
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            v-for="(config, index) in menuActiveConfigs"
            :key="index"
            class="menu-active-config__item"
          >
            <div class="menu-active-config__row">
              <div class="menu-active-config__label">
              <span
                class="menu-active-config__tag menu-active-config__tag--custom"
              >自定义</span
              >
                <el-select
                  v-model="config.menuLevel"
                  placeholder="请选择目录级别"
                  clearable
                  class="menu-active-config__select"
                >
                  <el-option
                    v-for="lv in [1, 2, 3, 4, 5]"
                    :key="lv"
                    :label="`${lv}级目录`"
                    :value="lv"
                    :disabled="
                    usedMenuLevels.has(lv) && config.menuLevel !== lv
                  "
                  />
                </el-select>
              </div>
              <div class="menu-active-config__fields">
                <div class="field-stack">
                  <div class="field-label field-label--sm">激活标题颜色</div>
                  <div class="field-inline">
                    <el-color-picker v-model="config.textColor" />
                    <el-input :model-value="config.textColor" readonly />
                  </div>
                </div>
                <div class="field-stack">
                  <div class="field-label field-label--sm">激活背景色</div>
                  <div class="field-inline">
                    <el-color-picker
                      v-model="config.backgroundColor"
                      show-alpha
                      color-format="hex"
                      value-on-clear=""
                    />
                    <el-input
                      :model-value="config.backgroundColor"
                      readonly
                    />
                  </div>
                </div>
              </div>
              <el-button
                type="danger"
                link
                @click="removeMenuActiveConfig(index)"
              >
                <Icon name="ep:delete" class="h-4 w-4" />
              </el-button>
            </div>
          </div>

          <el-button
            type="primary"
            plain
            size="small"
            @click="addMenuActiveConfig"
          >
            <Icon name="ep:plus" class="mr-1 h-4 w-4" />
            添加目录配置
          </el-button>
        </div>

        <div class="preview-block">
          <div class="preview-block__title">效果演示</div>
          <div
            class="side-menu-preview"
            :style="{
              backgroundColor: data.sideMenuBackgroundColor,
              backgroundImage: sideMenuBgSrc ? `url(${sideMenuBgSrc})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              color: data.sideMenuTextColor,
              fontFamily: data.sideMenuTextFontFormat,
            }"
          >
            <div
              class="side-menu-preview__item side-menu-preview__item--active"
              :style="getActiveStyleForPreview()"
            >
              <Icon name="ep:setting" class="side-menu-preview__icon" />
              系统管理
            </div>
            <div class="side-menu-preview__item">
              <Icon name="ep:user" class="side-menu-preview__icon" />
              组织权限管理
            </div>
            <div class="side-menu-preview__item">
              <Icon name="ep:menu" class="side-menu-preview__icon" />
              应用菜单
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="config-section">
      <div class="config-section__header">
        <div class="config-section__title">顶部导航</div>
      </div>
      <div class="config-section__body">
        <div class="field-grid">
          <div class="field-stack">
            <div class="field-label">背景类型</div>
            <el-radio-group v-model="data.topBackgroundType">
              <el-radio-button
                v-for="item in topBackgroundTypeOptions"
                :key="item.value"
                :label="item.value"
              >
                {{ item.label }}
              </el-radio-button>
            </el-radio-group>
          </div>

          <div class="field-stack">
            <div class="field-label">一级菜单标题颜色</div>
            <div class="field-inline">
              <el-color-picker v-model="data.topMenuTextColor" />
              <el-input :model-value="data.topMenuTextColor" readonly />
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">激活菜单标题颜色</div>
            <div class="field-inline">
              <el-color-picker v-model="data.topMenuActiveTextColor" />
              <el-input :model-value="data.topMenuActiveTextColor" readonly />
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">一级菜单标题字体</div>
            <el-select
              v-model="data.topMenuTextFontFormat"
              placeholder="请选择顶部一级菜单标题字体"
            >
              <el-option
                v-for="item in fontOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :style="{ fontFamily: item.value }"
              />
            </el-select>
            <div
              class="font-preview"
              :style="{
                color: data.topMenuTextColor,
                fontFamily: data.topMenuTextFontFormat,
              }"
            >
              后台管理
            </div>
          </div>
        </div>

        <div v-if="data.topBackgroundType === '1'" class="field-stack">
          <div class="field-label">原顶栏背景图片</div>
          <div class="top-avatar-upload relative">
            <UdpUpload
              accept="image/png,image/jpg,image/jpeg"
              :max-size="2"
              :show-file-list="false"
              :show-success-message="true"
              :request-fn="
                (url, data, config) => requestClient.post(url, data, config)
              "
              @success="handleTopAvatarSuccess"
            >
              <div
                class="hover:border-primary relative flex h-[120px] w-[640px] max-w-full items-center justify-center rounded border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
              >
                <img
                  v-if="topAvatarSrc"
                  :src="topAvatarSrc"
                  alt="原顶栏背景图片"
                  class="h-full w-full rounded object-cover"
                />
                <Icon v-else name="ep:plus" class="h-8 w-8 text-gray-400" />
              </div>
            </UdpUpload>
            <span
              v-if="topAvatarSrc"
              class="absolute right-1 top-1 z-10 cursor-pointer"
              @click="handleRemoveTopAvatar"
            >
              <Icon
                name="ep:circle-close-filled"
                class="h-4 w-4 text-gray-500 hover:text-gray-700"
              />
            </span>
          </div>
          <div class="field-hint">
            适用于原顶部导航栏背景，图片会覆盖顶栏区域，文件大小不超过 2MB
          </div>
        </div>

        <div v-else class="field-stack">
          <div class="field-label">延展背景栏图片</div>
          <div class="top-avatar-upload relative">
            <UdpUpload
              accept="image/png,image/jpg,image/jpeg"
              :max-size="2"
              :show-file-list="false"
              :show-success-message="true"
              :request-fn="
                (url, data, config) => requestClient.post(url, data, config)
              "
              @success="handleTopBackgroundSuccess"
            >
              <div
                class="hover:border-primary relative flex h-[120px] w-[640px] max-w-full items-center justify-center rounded border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
              >
                <img
                  v-if="topBackgroundSrc"
                  :src="topBackgroundSrc"
                  alt="延展背景栏图片"
                  class="h-full w-full rounded object-contain"
                />
                <Icon v-else name="ep:plus" class="h-8 w-8 text-gray-400" />
              </div>
            </UdpUpload>
            <span
              v-if="topBackgroundSrc"
              class="absolute right-1 top-1 z-10 cursor-pointer"
              @click="handleRemoveTopBackground"
            >
              <Icon
                name="ep:circle-close-filled"
                class="h-4 w-4 text-gray-500 hover:text-gray-700"
              />
            </span>
          </div>
          <div class="field-hint">
            适用于顶部到内容上方的横向背景栏，图片保持原始比例不拉伸，文件大小不超过
            2MB
          </div>
          <div class="field-stack">
            <div class="field-label">图片位置</div>
            <el-radio-group v-model="data.topBackgroundPosition">
              <el-radio-button
                v-for="item in topBackgroundPositionOptions"
                :key="item.value"
                :label="item.value"
              >
                {{ item.label }}
              </el-radio-button>
            </el-radio-group>
          </div>
        </div>

        <div class="preview-block">
          <div class="preview-block__title">效果演示</div>
          <div
            class="top-menu-preview"
            :class="{
              'top-menu-preview--classic': data.topBackgroundType === '1',
            }"
            :style="{
              backgroundImage:
                data.topBackgroundType === '2' && topBackgroundSrc
                  ? `url(${topBackgroundSrc})`
                  : topAvatarSrc
                    ? `url(${topAvatarSrc})`
                    : undefined,
              backgroundPosition:
                data.topBackgroundType === '2'
                  ? `top ${data.topBackgroundPosition || 'center'}`
                  : 'center',
              backgroundSize:
                data.topBackgroundType === '2' ? 'auto 128px' : 'cover',
              backgroundRepeat: 'no-repeat',
            }"
          >
            <div class="top-menu-preview__nav">
              <div
                class="top-menu-preview__item top-menu-preview__item--active"
                :style="{
                  color: data.topMenuActiveTextColor || '#1677ff',
                  fontFamily: data.topMenuTextFontFormat,
                  backgroundColor: `color-mix(in srgb, white, ${data.topMenuActiveTextColor || '#1677ff'} 10%)`,
                  boxShadow: `inset 0 -3px 0 ${data.topMenuActiveTextColor || '#1677ff'}`,
                }"
              >
                后台管理
              </div>
              <div
                class="top-menu-preview__item"
                :style="{
                  color: data.topMenuTextColor,
                  fontFamily: data.topMenuTextFontFormat,
                }"
              >
                流程中心
              </div>
              <div
                class="top-menu-preview__item"
                :style="{
                  color: data.topMenuTextColor,
                  fontFamily: data.topMenuTextFontFormat,
                }"
              >
                文档管理
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="config-section">
      <div class="config-section__header">
        <div class="config-section__title">全局水印</div>
      </div>
      <div class="config-section__body watermark-layout">
        <div class="watermark-controls">
          <div class="field-row">
            <div>
              <div class="field-label">启用水印</div>
              <div class="field-hint">配置后将同步生效于租户内的所有用户</div>
            </div>
            <el-switch
              active-value="1"
              inactive-value="0"
              v-model="data.waterMarkStatus"
              @change="changeWaterMarkOpen()"
            />
          </div>

          <div class="field-stack">
            <div class="field-label">水印显示</div>
            <div class="option-group">
              <div
                v-for="item in waterMarkTexOptions"
                :key="item.value"
                class="item-box"
                :class="{
                  '!text-primary !border-primary':
                    item.value === data.waterMarkText,
                }"
                @click="changeWaterTest(item.value)"
              >
                {{ item.label }}
              </div>
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">水印颜色</div>
            <div class="option-group">
              <div
                v-for="item in waterMarkTextColorOptions"
                :key="item.value"
                class="item-box"
                :class="{
                  '!text-primary !border-primary':
                    item.value === data.waterMarkTextColor,
                }"
                @click="changewaterMarkTextColor(item.value)"
              >
                {{ item.label }}
              </div>
            </div>
          </div>

          <div class="field-stack">
            <div class="field-label">水印密度</div>
            <div class="option-group">
              <div
                v-for="item in waterMarkTextSizeOptions"
                :key="item.value"
                class="item-box"
                :class="{
                  '!text-primary !border-primary':
                    item.value === data.waterMarkTextSize,
                }"
                @click="changewaterMarkTextSize(item.value)"
              >
                {{ item.label }}
              </div>
            </div>
          </div>
        </div>

        <div class="field-stack">
          <div class="field-label">水印预览</div>
          <div class="waterReview watermark-preview">
            <img src="../../../../assets/imgs/home-bg.png" />
          </div>
        </div>
      </div>
    </section>

    <div class="save-bar">
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        保存
      </el-button>
    </div>
  </div>
  <Dialog
    v-model="updateAvatarVisible"
    title="修改logo"
    icon="mdi:crop-rotate"
    width="800px"
    @confirm="updateAvatarCommit"
    @closed="updateAvatarClose"
  >
    <AvatarCropper
      v-if="isBaseLogo"
      ref="avatarCropperRef"
      :url="data.avatar || ''"
    />
    <AvatarCropper
      v-else
      ref="avatarCropperRef"
      :url="data.parentLogoUrl || ''"
      :crop-box-height="64"
      :crop-box-width="240"
    />
  </Dialog>
</template>

<style scoped lang="scss">
.base-config-page {
  max-width: 1080px;
  padding: 8px 0 0;
}

.config-section {
  padding: 24px 0 28px;
  border-top: 1px solid var(--el-border-color-lighter);

  &:first-child {
    padding-top: 8px;
    border-top: 0;
  }
}

.config-section__header {
  display: flex;
  align-items: center;
  min-height: 32px;
  margin-bottom: 16px;
}

.config-section__title {
  position: relative;
  padding-left: 10px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  color: var(--el-text-color-primary);

  &::before {
    position: absolute;
    top: 5px;
    left: 0;
    width: 3px;
    height: 12px;
    content: '';
    background: var(--el-color-primary);
    border-radius: 2px;
  }
}

.config-section__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.field-row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.field-grid {
  display: grid;
  grid-template-columns: minmax(280px, 520px) minmax(220px, 320px);
  gap: 20px 28px;
  align-items: start;

  &--three {
    grid-template-columns:
      minmax(220px, 280px)
      minmax(220px, 280px)
      minmax(260px, 1fr);
  }
}

.asset-grid {
  display: grid;
  grid-template-columns: 250px 90px;
  gap: 24px 32px;
  align-items: start;
}

.field-row {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  justify-content: space-between;
  max-width: 720px;
}

.field-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;

  &--small {
    max-width: 320px;
  }
}

.field-label {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--el-text-color-primary);
}

.field-hint {
  max-width: 520px;
  font-size: 12px;
  line-height: 18px;
  color: var(--el-text-color-secondary);
}

.field-inline {
  display: flex;
  gap: 8px;
  align-items: center;

  :deep(.el-input) {
    width: 132px;
  }

  &--slider {
    gap: 12px;

    :deep(.el-slider) {
      min-width: 180px;
      max-width: 360px;
    }
  }
}

.font-preview {
  display: inline-block;
  min-height: 20px;
  font-size: 14px;
  line-height: 1.2;
}

.size-value {
  flex: none;
  width: 46px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
  text-align: right;
}

.top-avatar-upload {
  width: min(100%, 640px);
  height: 120px;
}

.side-menu-bg-upload {
  width: min(100%, 135px);
  height: 400px;
}

.preview-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preview-block__title {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--el-text-color-primary);
}

.brand-preview {
  display: flex;
  gap: 12px;
  align-items: center;
  width: min(100%, 620px);
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--radius);
  box-shadow: 0 8px 20px rgb(15 23 42 / 6%);
}

.brand-preview__parent-logo,
.brand-preview__logo {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  color: var(--el-text-color-placeholder);
  background: var(--el-fill-color-lighter);
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.brand-preview__parent-logo {
  width: 180px;
  height: 54px;
}

.brand-preview__logo {
  width: 54px;
  height: 54px;
}

.brand-preview__title {
  min-width: 0;
  font-weight: 700;
  line-height: 1.2;
  word-break: break-all;
}

.top-menu-preview {
  display: flex;
  align-items: flex-start;
  width: min(100%, 760px);
  min-height: 128px;
  padding: 10px 12px;
  overflow: hidden;
  background-color: var(--el-fill-color-lighter);
  background-repeat: no-repeat;
  background-position: top center;
  background-size: 100% 128px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--radius);
  box-shadow: 0 8px 20px rgb(15 23 42 / 6%);
}

.top-menu-preview--classic {
  align-items: center;
  min-height: 56px;
  background-size: cover;
}

.top-menu-preview__nav {
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
  min-height: 40px;
}

.top-menu-preview__item {
  height: 34px;
  padding: 0 14px;
  font-size: 14px;
  line-height: 34px;
  border-radius: 6px;

  &--active {
    border-radius: 6px;
  }
}

.side-menu-preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(100%, 260px);
  padding: 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--radius);
  box-shadow: 0 8px 20px rgb(15 23 42 / 6%);
}

.side-menu-preview__item {
  display: flex;
  gap: 8px;
  align-items: center;
  height: 34px;
  padding: 0 12px;
  font-size: 14px;
  line-height: 34px;
  border-radius: 6px;
}

.side-menu-preview__icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}

.menu-active-config {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.menu-active-config__header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.menu-active-config__default,
.menu-active-config__item {
  padding: 12px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--radius);
}

.menu-active-config__item {
  background: var(--el-fill-color-lighter);
}

.menu-active-config__row {
  display: flex;
  gap: 16px;
  align-items: center;
}

.menu-active-config__label {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  align-items: center;
  min-width: 200px;
}

.menu-active-config__tag {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 22px;
  font-size: 12px;
  line-height: 22px;
  color: #fff;
  background: var(--el-color-primary);
  border-radius: 4px;
}

.menu-active-config__tag--custom {
  background: var(--el-color-success);
}

.menu-active-config__fields {
  display: flex;
  flex: 1;
  gap: 16px;
  align-items: center;
}

.menu-active-config__select {
  width: 180px;
}

.field-label--sm {
  font-size: 12px;
}

.watermark-layout {
  display: grid;
  grid-template-columns: minmax(320px, 420px) minmax(360px, 600px);
  gap: 24px 36px;
  align-items: start;
}

.watermark-controls {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.option-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.watermark-preview {
  position: relative;
  width: min(100%, 600px);
  aspect-ratio: 12 / 7;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.save-bar {
  position: sticky;
  bottom: -1rem;
  display: flex;
  justify-content: flex-start;
  padding: 16px 0 0;
  background: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color-lighter);
}

.item-box {
  @apply hover:border-primary hover:text-primary w-[80px] cursor-pointer rounded-[var(--radius)] border-[1px] border-gray-500 px-2 text-center text-sm leading-[30px];
}

@media (max-width: 1100px) {
  .field-grid,
  .field-grid--three,
  .asset-grid,
  .watermark-layout {
    grid-template-columns: 1fr;
  }

  .base-config-page {
    max-width: 100%;
  }

  .brand-preview {
    flex-wrap: wrap;
  }
}
</style>
