<script setup lang="ts">
import { ref } from 'vue';

const value1 = ref(0);
const value2 = ref(0);
const value3 = ref(0);
const value4 = ref(0);
const value5 = ref([30, 60]);
const value6 = ref([30, 60]);
const value7 = ref(0);
const value8 = ref(0);
const value9 = ref(0);
const value10 = ref(0);

const formatTooltip = (val: number) => {
  return val / 100;
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Slider 滑块 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        通过拖动滑块在一个固定区间内进行选择
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">在拖动滑块时，显示当前值。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">默认</span>
          <UdpSlider v-model="value1" class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">自定义初始值</span>
          <UdpSlider v-model="value2" class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">隐藏 Tooltip</span>
          <UdpSlider v-model="value3" :show-tooltip="false" class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">格式化 Tooltip</span>
          <UdpSlider v-model="value4" :format-tooltip="formatTooltip" class="flex-1" />
        </div>
      </div>
    </div>

    <!-- 区域2：离散值 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        离散值
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">选项可以是离散的。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">不显示间断点</span>
          <UdpSlider v-model="value5" :step="10" class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">显示间断点</span>
          <UdpSlider v-model="value6" :step="10" show-stops class="flex-1" />
        </div>
      </div>
    </div>

    <!-- 区域3：带有输入框 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有输入框
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">通过输入框可以精确控制数值。</p>
      <div class="flex flex-col gap-4">
        <UdpSlider v-model="value7" show-input />
        <UdpSlider v-model="value8" show-input :min="0" :max="100" />
      </div>
    </div>

    <!-- 区域4：范围选择 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        范围选择
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">支持选择某一数值范围。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">默认</span>
          <UdpSlider v-model="value5" range class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-12">显示间断点</span>
          <UdpSlider v-model="value6" range :step="10" show-stops class="flex-1" />
        </div>
      </div>
    </div>

    <!-- 区域5：竖向模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        竖向模式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">只需要添加 height 属性即可。</p>
      <div class="flex gap-12 h-48">
        <div class="flex flex-col items-center gap-2">
          <span class="text-sm">默认</span>
          <UdpSlider v-model="value7" vertical height="200px" />
        </div>
        <div class="flex flex-col items-center gap-2">
          <span class="text-sm">显示间断点</span>
          <UdpSlider v-model="value8" vertical height="200px" :step="10" show-stops />
        </div>
        <div class="flex flex-col items-center gap-2">
          <span class="text-sm">范围选择</span>
          <UdpSlider v-model="value5" range vertical height="200px" />
        </div>
      </div>
    </div>

    <!-- 区域6：带有图标的滑块 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有图标
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以在滑块两侧添加图标。</p>
      <div class="flex items-center gap-4">
        <span>0</span>
        <UdpSlider v-model="value9" class="flex-1" />
        <span>100</span>
      </div>
    </div>

    <!-- 区域7：限制范围 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        限制范围
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过 min 和 max 属性限制滑块的范围。</p>
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-4">
          <span class="text-sm w-24">0-100 (默认)</span>
          <UdpSlider v-model="value7" class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-24">50-500</span>
          <UdpSlider v-model="value8" :min="50" :max="500" class="flex-1" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-24">0-1 (0.1步长)</span>
          <UdpSlider v-model="value10" :min="0" :max="1" :step="0.1" class="flex-1" />
        </div>
      </div>
    </div>

    <!-- 区域8：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">滑块可以被禁用。</p>
      <UdpSlider v-model="value9" disabled class="w-full" />
    </div>
  </div>
</template>
