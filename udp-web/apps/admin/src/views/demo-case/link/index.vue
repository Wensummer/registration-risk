<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { Edit, CircleCheck, Warning, Delete, View } from '@element-plus/icons-vue';
import { UdpLink } from '@udp/ui';

// 链接点击事件处理
const handleLinkClick = (type: string) => {
  ElMessage.success(`点击了 ${type} 链接`);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Link 链接 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        文案链接样式
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        基础的文字链接样式
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpLink @click="handleLinkClick('default')">default</UdpLink>
        <UdpLink type="primary" @click="handleLinkClick('primary')">primary</UdpLink>
        <UdpLink type="success" @click="handleLinkClick('success')">success</UdpLink>
        <UdpLink type="warning" @click="handleLinkClick('warning')">warning</UdpLink>
        <UdpLink type="danger" @click="handleLinkClick('danger')">danger</UdpLink>
        <UdpLink type="info" @click="handleLinkClick('info')">info</UdpLink>
      </div>
    </div>

    <!-- 区域2：带下划线状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        带下划线状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        鼠标悬停，显示下划线
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpLink :underline="true" @click="handleLinkClick('default underline')">default</UdpLink>
        <UdpLink type="primary" :underline="true" @click="handleLinkClick('primary underline')">primary</UdpLink>
        <UdpLink type="success" :underline="true" @click="handleLinkClick('success underline')">success</UdpLink>
        <UdpLink type="warning" :underline="true" @click="handleLinkClick('warning underline')">warning</UdpLink>
        <UdpLink type="danger" :underline="true" @click="handleLinkClick('danger underline')">danger</UdpLink>
        <UdpLink type="info" :underline="true" @click="handleLinkClick('info underline')">info</UdpLink>
      </div>
    </div>

    <!-- 区域3：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        文字链接不可用状态
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpLink disabled>default</UdpLink>
        <UdpLink type="primary" disabled>primary</UdpLink>
        <UdpLink type="success" disabled>success</UdpLink>
        <UdpLink type="warning" disabled>warning</UdpLink>
        <UdpLink type="danger" disabled>danger</UdpLink>
        <UdpLink type="info" disabled>info</UdpLink>
      </div>
    </div>

    <!-- 区域4：图标链接 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        图标链接
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        带图标的链接
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpLink type="primary" :icon="Edit" @click="handleLinkClick('编辑')">编辑</UdpLink>
        <UdpLink type="success" :icon="CircleCheck" @click="handleLinkClick('确认')">确认</UdpLink>
        <UdpLink type="warning" :icon="Warning" @click="handleLinkClick('警告')">警告</UdpLink>
        <UdpLink type="danger" :icon="Delete" @click="handleLinkClick('删除')">删除</UdpLink>
        <UdpLink type="info" :icon="View" @click="handleLinkClick('查看')">查看</UdpLink>
      </div>
    </div>

    <!-- 区域5：下划线禁用 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        下划线禁用
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        设置 :underline="false" 禁用下划线
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpLink type="primary" :underline="false" @click="handleLinkClick('无下划线')">无下划线链接</UdpLink>
        <UdpLink type="success" :underline="false" :icon="CircleCheck" @click="handleLinkClick('无下划线图标')">
          无下划线图标链接
        </UdpLink>
      </div>
    </div>

    <!-- 区域6：使用说明 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        使用说明
      </h3>
      <div class="text-sm text-[hsl(var(--foreground-regular))] space-y-2">
        <p>• 使用 <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">&lt;UdpLink&gt;</code> 组件创建链接</p>
        <p>• <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">type</code> 属性设置链接类型：primary、success、warning、danger、info</p>
        <p>• <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">:underline</code> 控制下划线显示，默认为 false</p>
        <p>• <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">disabled</code> 属性设置禁用状态</p>
        <p>• <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">:icon</code> 属性添加图标，可传入组件</p>
      </div>
    </div>
  </div>
</template>
