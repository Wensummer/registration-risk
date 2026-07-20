<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 基础分段
const basicValue = ref('Mon');

const basicOptions = [
  { label: '周一', value: 'Mon' },
  { label: '周二', value: 'Tue' },
  { label: '周三', value: 'Wed' },
  { label: '周四', value: 'Thu' },
  { label: '周五', value: 'Fri' }
];

// 图标分段
const iconValue = ref('day');

const iconOptions = [
  { label: '日视图', value: 'day', icon: '📅' },
  { label: '周视图', value: 'week', icon: '📆' },
  { label: '月视图', value: 'month', icon: '🗓️' }
];

// 禁用状态
const disabledValue = ref('option1');
const disabled = ref(false);

const disabledOptions = [
  { label: '选项 1', value: 'option1' },
  { label: '选项 2', value: 'option2' },
  { label: '选项 3', value: 'option3', disabled: true },
  { label: '选项 4', value: 'option4' }
];

// 粗体模式
const boldValue = ref('left');

const boldOptions = [
  { label: '左对齐', value: 'left' },
  { label: '居中', value: 'center' },
  { label: '右对齐', value: 'right' }
];

// 尺寸
const sizeValue = ref('medium');
const sizeOptions = [
  { label: '小', value: 'small' },
  { label: '中', value: 'medium' },
  { label: '大', value: 'large' }
];

// 块级样式
const blockValue = ref('all');
const blockOptions = [
  { label: '全部', value: 'all' },
  { label: '未完成', value: 'pending' },
  { label: '已完成', value: 'completed' }
];

// 事件处理
const handleChange = (value: string) => {
  ElMessage.success(`切换到: ${value}`);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        分段控制器组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的分段控制器组件，展示基础分段、图标分段、禁用状态等功能
      </p>
    </div>

    <!-- 区域1：基础分段 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础分段
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-64">
          <el-segmented v-model="basicValue" :options="basicOptions" @change="handleChange" />
          <p class="mt-2 text-sm text-gray-600">当前选择: {{ basicValue }}</p>
        </div>
      </div>
    </div>

    <!-- 区域2：图标分段 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图标分段
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-64">
          <el-segmented v-model="iconValue" :options="iconOptions.map(opt => ({ label: `${opt.icon} ${opt.label}`, value: opt.value }))" @change="handleChange" />
          <p class="mt-2 text-sm text-gray-600">当前选择: {{ iconValue }}</p>
        </div>
      </div>
    </div>

    <!-- 区域3：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-64">
          <el-segmented v-model="disabledValue" :options="disabledOptions" :disabled="disabled" @change="handleChange" />
          <p class="mt-2 text-sm text-gray-600">
            当前选择: {{ disabledValue }}
          </p>
          <el-switch v-model="disabled" class="mt-2" active-text="禁用" inactive-text="启用" />
        </div>
      </div>
    </div>

    <!-- 区域4：粗体模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        粗体模式
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-64">
          <el-segmented v-model="boldValue" :options="boldOptions" @change="handleChange" />
          <p class="mt-2 text-sm text-gray-600">当前选择: {{ boldValue }}</p>
        </div>
      </div>
    </div>

    <!-- 区域5：不同尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同尺寸
      </h3>
      <div class="flex gap-6 flex-wrap items-center">
        <div>
          <p class="text-sm mb-2 text-gray-600">小尺寸</p>
          <el-segmented v-model="sizeValue" :options="sizeOptions" size="small" />
        </div>
        <div>
          <p class="text-sm mb-2 text-gray-600">默认尺寸</p>
          <el-segmented v-model="sizeValue" :options="sizeOptions" />
        </div>
        <div>
          <p class="text-sm mb-2 text-gray-600">大尺寸</p>
          <el-segmented v-model="sizeValue" :options="sizeOptions" size="large" />
        </div>
      </div>
    </div>

    <!-- 区域6：块级样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        块级样式
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-full max-w-md">
          <el-segmented v-model="blockValue" :options="blockOptions" block @change="handleChange" />
          <p class="mt-2 text-sm text-gray-600">当前选择: {{ blockValue }}</p>
        </div>
      </div>
    </div>

    <!-- 区域7：更多选项 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        更多选项
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-80">
          <el-segmented
            v-model="basicValue"
            :options="[
              ...basicOptions,
              { label: '周六', value: 'Sat' },
              { label: '周日', value: 'Sun' }
            ]"
            @change="handleChange"
          />
          <p class="mt-2 text-sm text-gray-600">当前选择: {{ basicValue }}</p>
        </div>
      </div>
    </div>

    <!-- 区域8：实际应用示例 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        实际应用示例
      </h3>
      <div class="space-y-6">
        <!-- 视图切换 -->
        <div>
          <p class="text-sm text-gray-600 mb-2">视图切换</p>
          <el-segmented
            v-model="iconValue"
            :options="[
              { label: '📅 日', value: 'day' },
              { label: '📆 周', value: 'week' },
              { label: '🗓️ 月', value: 'month' }
            ]"
          />
        </div>

        <!-- 对齐方式 -->
        <div>
          <p class="text-sm text-gray-600 mb-2">文本对齐</p>
          <el-segmented
            v-model="boldValue"
            :options="[
              { label: '左对齐', value: 'left' },
              { label: '居中', value: 'center' },
              { label: '右对齐', value: 'right' }
            ]"
          />
        </div>

        <!-- 筛选器 -->
        <div>
          <p class="text-sm text-gray-600 mb-2">任务筛选</p>
          <el-segmented
            v-model="blockValue"
            :options="blockOptions"
            block
          />
        </div>
      </div>
    </div>
  </div>
</template>
