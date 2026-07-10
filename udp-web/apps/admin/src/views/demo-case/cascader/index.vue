<script setup lang="ts">
import { ref } from 'vue';
import { UdpCascader } from '@udp/ui';

// 级联选择器数据
const cascaderOptions = [
  {
    value: 'guide',
    label: '指南',
    children: [
      {
        value: 'disciplines',
        label: '学科',
        children: [
          { value: 'consistency', label: '一致性' },
          { value: 'feedback', label: '反馈' },
          { value: 'efficiency', label: '效率' },
          { value: 'controllability', label: '可控性' },
        ],
      },
      {
        value: 'navigation',
        label: '导航',
        children: [
          { value: 'side-nav', label: '侧边导航' },
          { value: 'top-nav', label: '顶部导航' },
        ],
      },
    ],
  },
  {
    value: 'component',
    label: '组件',
    children: [
      {
        value: 'basic',
        label: '基础组件',
        children: [
          { value: 'layout', label: 'Layout 布局' },
          { value: 'color', label: 'Color 色彩' },
          { value: 'typography', label: 'Typography 字体' },
          { value: 'border', label: 'Border 边框' },
          { value: 'button', label: 'Button 按钮' },
        ],
      },
      {
        value: 'form',
        label: '表单组件',
        children: [
          { value: 'radio', label: 'Radio 单选框' },
          { value: 'checkbox', label: 'Checkbox 多选框' },
          { value: 'input', label: 'Input 输入框' },
          { value: 'select', label: 'Select 选择器' },
          { value: 'cascader', label: 'Cascader 级联选择器' },
        ],
      },
      {
        value: 'data',
        label: '数据展示',
        children: [
          { value: 'table', label: 'Table 表格' },
          { value: 'tag', label: 'Tag 标签' },
          { value: 'progress', label: 'Progress 进度条' },
        ],
      },
    ],
  },
  {
    value: 'resource',
    label: '资源',
    children: [
      { value: 'axure', label: 'Axure 组件' },
      { value: 'sketch', label: 'Sketch 组件' },
      { value: 'figma', label: 'Figma 组件' },
    ],
  },
];

// 区域1：基础用法 - 点击触发
const clickValue = ref<string[]>([]);
// 区域1：基础用法 - 悬浮触发
const hoverValue = ref<string[]>([]);

// 区域2：有禁用选项
const disabledOptionValue = ref<string[]>([]);
// 禁用部分选项的数据
const optionsWithDisabled = [
  {
    value: 'guide',
    label: '指南',
    children: [
      {
        value: 'disciplines',
        label: '学科',
        disabled: true,
        children: [
          { value: 'consistency', label: '一致性' },
          { value: 'feedback', label: '反馈' },
        ],
      },
      {
        value: 'navigation',
        label: '导航',
        children: [
          { value: 'side-nav', label: '侧边导航' },
          { value: 'top-nav', label: '顶部导航', disabled: true },
        ],
      },
    ],
  },
  {
    value: 'component',
    label: '组件',
    disabled: true,
    children: [
      { value: 'basic', label: '基础组件' },
      { value: 'form', label: '表单组件' },
    ],
  },
  {
    value: 'resource',
    label: '资源',
    children: [
      { value: 'axure', label: 'Axure 组件' },
      { value: 'sketch', label: 'Sketch 组件' },
    ],
  },
];

// 区域3：可清空
const clearableValue = ref<string[]>(['guide', 'disciplines', 'consistency']);

// 区域4：可多选
const multipleValue = ref<string[][]>([]);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Cascader 级联选择器 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        当一个数据集合有清晰的层级结构时，可通过级联选择器逐级查看并选择。
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))]
                 border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        有两种触发子菜单的方式，可通过点击或悬停来触发下一层级菜单
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <div class="flex flex-col gap-2">
          <span class="text-xs text-[hsl(var(--foreground-regular))]">点击触发：</span>
          <UdpCascader
            v-model="clickValue"
            :options="cascaderOptions"
            placeholder="请选择"
            class="w-60"
          />
        </div>
        <div class="flex flex-col gap-2">
          <span class="text-xs text-[hsl(var(--foreground-regular))]">悬浮触发：</span>
          <UdpCascader
            v-model="hoverValue"
            :options="cascaderOptions"
            :props="{ expandTrigger: 'hover' }"
            placeholder="请选择"
            class="w-60"
          />
        </div>
      </div>
    </div>

    <!-- 区域2：有禁用选项 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))]
                 border-l-[3px] border-l-primary pl-3">
        有禁用选项
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        存在部分选项不可选。
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpCascader
          v-model="disabledOptionValue"
          :options="optionsWithDisabled"
          placeholder="请选择"
          class="w-60"
        />
      </div>
    </div>

    <!-- 区域3：可清空 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))]
                 border-l-[3px] border-l-primary pl-3">
        可清空
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        选择完可通过删除按钮清空选项。
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpCascader
          v-model="clearableValue"
          :options="cascaderOptions"
          placeholder="请选择"
          clearable
          class="w-60"
        />
      </div>
    </div>

    <!-- 区域4：可多选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))]
                 border-l-[3px] border-l-primary pl-3">
        可多选
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        选择完可通过删除按钮清空选项。
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpCascader
          v-model="multipleValue"
          :options="cascaderOptions"
          :props="{ multiple: true }"
          placeholder="请选择"
          clearable
          collapse-tags
          collapse-tags-tooltip
          class="w-80"
        />
      </div>
    </div>
  </div>
</template>
