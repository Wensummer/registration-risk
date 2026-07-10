<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Upload } from '@element-plus/icons-vue';

const userList = ref([
  {
    name: '大标题',
    personalProfile: 'example@example.com',
    phone: '- 隐私保护',
    address: '南京',
    tags: ['设计', '开发'],
    fullAddress: '江苏省南京市建邺区江东中路88号',
    homepage: 'https://example.com/profile',
    language: '中文',
  },
]);

const onBack = () => {
  ElMessage.success('返回功能触发');
}

const handlePrint = () => {
  ElMessage.success('打印功能触发');
};

const handleEdit = () => {
  ElMessage.success('编辑功能触发');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Page Header 页头
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        页头是页面的顶部导航区域，通常包含页面标题、操作按钮等元素
      </p>
    </div>

    <!-- 区域1：完整示例 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        完整示例
      </h3>
      <el-page-header @back="onBack" title="返回">
        <template #content>
          <div class="flex items-center">
            <el-avatar class="mr-3" :size="32" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
            <div class="flex items-center gap-2">
              <span class="text-lg font-semibold">大标题</span>
              <el-tag size="small" type="info">标签1</el-tag>
            </div>
          </div>
        </template>
        <template #extra>
          <el-button class="mr-2" @click="handlePrint">打印</el-button>
          <el-button type="primary" @click="handleEdit">编辑</el-button>
        </template>
      </el-page-header>
      <div class="mt-4 p-4 bg-gray-50 rounded">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="用户姓名">大标题</el-descriptions-item>
          <el-descriptions-item label="电话">- 隐私保护</el-descriptions-item>
          <el-descriptions-item label="地址">南京</el-descriptions-item>
          <el-descriptions-item label="电子邮箱">example@example.com</el-descriptions-item>
          <el-descriptions-item label="个人主页">https://example.com/profile</el-descriptions-item>
          <el-descriptions-item label="语言">中文</el-descriptions-item>
          <el-descriptions-item label="备注" :span="3">
            <el-tag v-for="tag in userList[0].tags" :key="tag" class="mr-1" type="primary">
              {{ tag }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="详细地址" :span="3">
            江苏省南京市建邺区江东中路88号
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <!-- 区域2：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        最基础的页头用法示例
      </p>
      <el-page-header title="返回">
        <template #content>
          <span class="text-lg font-semibold">大标题</span>
        </template>
      </el-page-header>
    </div>

    <!-- 区域3：自定义图标 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义图标
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        通过配置图标属性来添加自定义图标
      </p>
      <el-page-header :icon="Upload" title="返回">
        <template #content>
          <span class="text-lg font-semibold">大标题</span>
        </template>
      </el-page-header>
    </div>

    <!-- 区域4：无图标 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        无图标
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        有时，页面不需要图标，可以通过隐藏图标属性来去掉图标
      </p>
      <el-page-header :icon="null" title="返回">
        <template #content>
          <span class="text-lg font-semibold">大标题</span>
        </template>
      </el-page-header>
    </div>

    <!-- 区域5：面包屑导航 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        面包屑导航
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        页头中可以包含面包屑导航
      </p>
      <el-page-header title="返回">
        <template #content>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/' }">产品管理</el-breadcrumb-item>
            <el-breadcrumb-item>用户管理</el-breadcrumb-item>
          </el-breadcrumb>
        </template>
      </el-page-header>
    </div>

    <!-- 区域6：额外操作 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        额外操作部分
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        页头中可以包含额外的操作按钮，比如打印、编辑等
      </p>
      <el-page-header title="返回">
        <template #content>
          <div class="flex items-center gap-2">
            <el-avatar :size="32" class="mr-3" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
            <span class="text-lg font-semibold">大标题</span>
            <el-tag size="small">标签1</el-tag>
          </div>
        </template>
        <template #extra>
          <el-button class="mr-2">打印</el-button>
          <el-button type="primary">编辑</el-button>
        </template>
      </el-page-header>
    </div>
  </div>
</template>
