<script setup lang="ts">
import type { App } from '#/api/app-menu/types';

import { ref } from 'vue';
import { MainContainer } from "#/components/main-container";
// 导入访问授权组件
import ApplicationAuth from './auth/index.vue';
// 导入账号关联组件
import AccountLink from './account/index.vue';
// 导入角色关联组件
import RoleLink from './role/index.vue';
// 导入组织关联组件
import OrganLink from './organ/index.vue';

// 定义组件属性
defineProps<{
  application: App;
}>();

const emit = defineEmits(['onBack']);

const activeTab = ref('auth')

const toggleTab = (tab: string) => {
  activeTab.value = tab
}
</script>

<template>
  <MainContainer showHeader show-back :headerTitle="`${application.appName} - 配置`" @back="emit('onBack')">
    <!-- 应用类型 Tab 切换 -->
    <div class="w-full">
      <el-tabs v-model="activeTab" @tab-change="toggleTab">
        <el-tab-pane label="访问授权" name="auth" />
        <el-tab-pane label="账号关联" name="account" />
        <el-tab-pane label="角色关联" name="role" />
        <el-tab-pane label="组织关联" name="organ" />
      </el-tabs>
    </div>

    <!--  访问授权页面  -->
    <ApplicationAuth v-if="activeTab === 'auth'" :application="application"/>
    <!--  账号关联页面  -->
    <AccountLink v-if="activeTab === 'account'" :application-id="application.id??''" />
    <!--  应用角色页面  -->
    <RoleLink v-if="activeTab === 'role'" :application-id="application.id??''"  />
    <!--  应用组织页面  -->
    <OrganLink v-if="activeTab === 'organ'" :application-id="application.id??''"  />

  </MainContainer>
</template>
