<script setup lang="ts">
import { ref } from 'vue';
import { Folder, DataAnalysis, Memo, Lock, User, Checked } from '@element-plus/icons-vue';

const activeIndex = ref('1');
const isCollapse = ref(false);

const handleOpen = (key: string, keyPath: string[]) => {
  console.log(key, keyPath);
};

const handleClose = (key: string, keyPath: string[]) => {
  console.log(key, keyPath);
};

const menuItems = [
  {
    index: '1',
    label: '流程设计',
    icon: Memo,
    children: [
      { index: '1-1', label: '表单设计' },
      { index: '1-2', label: '流程管理' },
    ],
  },
  {
    index: '2',
    label: '数据管理',
    icon: DataAnalysis,
  },
  {
    index: '3',
    label: '权限管理',
    icon: Lock,
  },
  {
    index: '4',
    label: '待办事项',
    icon: User,
    children: [
      { index: '4-1', label: '我的待办' },
      { index: '4-2', label: '已办事项', icon: Checked },
    ],
  },
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Menu 菜单
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        为网站提供导航功能的菜单组件
      </p>
    </div>

    <!-- 区域1：顶部导航 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        顶部导航
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        顶部导航菜单可以快速访问常用功能
      </p>
      <el-menu mode="horizontal" :default-active="activeIndex" class="mb-4">
        <el-menu-item index="1">
          <el-icon><Memo /></el-icon>
          后台管理
        </el-menu-item>
        <el-menu-item index="2">
          <el-icon><Folder /></el-icon>
          OA系统
        </el-menu-item>
        <el-menu-item index="3">
          <el-icon><DataAnalysis /></el-icon>
          数据中台
        </el-menu-item>
        <el-menu-item index="4">
          <el-icon><Checked /></el-icon>
          低代码平台
        </el-menu-item>
      </el-menu>
    </div>

    <!-- 区域2：左右布局 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        左右
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        左侧为导航菜单，右侧为内容区域
      </p>
      <div class="flex gap-8">
        <!-- 默认模式 -->
        <div class="flex-1 border border-gray-200 p-4 rounded">
          <p class="text-sm text-gray-500 mb-4">默认模式</p>
          <el-menu
            :default-active="activeIndex"
            class="el-menu-vertical"
            @open="handleOpen"
            @close="handleClose"
          >
            <el-sub-menu index="1">
              <template #title>
                <el-icon><Memo /></el-icon>
                <span>流程设计</span>
              </template>
              <el-menu-item index="1-1">表单设计</el-menu-item>
              <el-menu-item index="1-2">流程管理</el-menu-item>
            </el-sub-menu>
            <el-menu-item index="2">
              <el-icon><DataAnalysis /></el-icon>
              <span>数据管理</span>
            </el-menu-item>
            <el-menu-item index="3">
              <el-icon><Lock /></el-icon>
              <span>权限管理</span>
            </el-menu-item>
            <el-sub-menu index="4">
              <template #title>
                <el-icon><User /></el-icon>
                <span>待办事项</span>
              </template>
              <el-menu-item index="4-1">我的待办</el-menu-item>
              <el-menu-item index="4-2">
                <el-icon><Checked /></el-icon>
                <span>已办事项</span>
              </el-menu-item>
            </el-sub-menu>
          </el-menu>
        </div>

        <!-- 侧栏模式 -->
        <div class="flex-1 bg-gray-800 p-4 rounded">
          <p class="text-sm text-gray-400 mb-4">侧栏模式</p>
          <el-menu
            :default-active="activeIndex"
            background-color="#1f2937"
            text-color="#e5e7eb"
            active-text-color="#409eff"
            class="el-menu-vertical"
          >
            <el-sub-menu index="1">
              <template #title>
                <el-icon><Memo /></el-icon>
                <span>流程设计</span>
              </template>
              <el-menu-item index="1-1">表单设计</el-menu-item>
              <el-menu-item index="1-2">流程管理</el-menu-item>
            </el-sub-menu>
            <el-menu-item index="2">
              <el-icon><DataAnalysis /></el-icon>
              <span>数据管理</span>
            </el-menu-item>
            <el-menu-item index="3">
              <el-icon><Lock /></el-icon>
              <span>权限管理</span>
            </el-menu-item>
          </el-menu>
        </div>
      </div>
    </div>

    <!-- 区域3：折叠 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        折叠
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        可折叠的导航菜单
      </p>
      <div class="flex items-center gap-4 mb-4">
        <el-switch v-model="isCollapse" active-text="展开" inactive-text="收起" />
      </div>
      <el-menu
        :default-active="activeIndex"
        :collapse="isCollapse"
        class="el-menu-vertical w-64"
      >
        <el-menu-item index="1">
          <el-icon><Memo /></el-icon>
          <template #title>流程设计</template>
        </el-menu-item>
        <el-menu-item index="2">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>数据管理</template>
        </el-menu-item>
        <el-menu-item index="3">
          <el-icon><Lock /></el-icon>
          <template #title>权限管理</template>
        </el-menu-item>
      </el-menu>
    </div>
  </div>
</template>
