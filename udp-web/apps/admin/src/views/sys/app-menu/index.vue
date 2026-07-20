<script setup lang="tsx">
// 导入应用类型
import type { App } from '#/api/app-menu/types';

import { ref } from 'vue';

// 导入应用表单组件
import ApplicationIndex from './application/index.vue';
// 导入菜单管理组件
import MenuIndex from './menu/index.vue';
// 导入配置管理组件
import ConfigIndex from './config/index.vue';

const currentApp = ref<Partial<App>>({});
// 控制显示菜单管理页面
const activeName = ref('application'); // application: 应用列表； menu: 菜单列表； config: 应用配置列表

const handleAppMenu = (row: App, target: string) => {
  // 切换到菜单管理页面
  currentApp.value = { ...row };
  activeName.value = target;
};

// 返回应用菜单列表
const handleBackToAppMenu = () => {
  activeName.value = 'application';
};

</script>

<template>
  <div class="h-full w-full overflow-hidden bg-background">
    <!-- 应用组件 -->
    <ApplicationIndex v-if="activeName === 'application'" @change-view="handleAppMenu" />

    <!-- 菜单管理组件 -->
    <MenuIndex
      v-if="activeName === 'menu'"
      :application="currentApp"
      class="menuIndex"
      @on-back="handleBackToAppMenu"
    />

    <!--  配置管理组件  -->
    <ConfigIndex
      v-if="activeName === 'config'"
     :application="currentApp"
     @on-back="handleBackToAppMenu"
    />
  </div>
</template>

