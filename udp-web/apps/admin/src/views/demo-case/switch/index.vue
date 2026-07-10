<script setup lang="ts">
import { ref } from 'vue';
import { UdpSwitch } from '@udp/ui';

const value1 = ref(true);
const value2 = ref(true);
const value3 = ref(false);
const value4 = ref(true);
const value5 = ref(true);
const value6 = ref(true);
const value7 = ref('100');
const value8 = ref('100');
const value9 = ref(true);
const value10 = ref(true);
const value11 = ref(true);
const value12 = ref(true);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Switch 开关
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        使用两种状态之间的切换来为用户展示"开/关"状态
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">绑定 v-model 到一个 Boolean 类型的变量。可以使用 active-color 属性与 inactive-color 属性来设置开关的背景色。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch v-model="value1" />
        <UdpSwitch v-model="value2" class="ml-2" />
      </div>
    </div>

    <!-- 区域2：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 disabled 属性来禁用开关。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch v-model="value1" disabled />
        <UdpSwitch v-model="value2" disabled class="ml-2" />
      </div>
    </div>

    <!-- 区域3：加载中 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        加载中
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 loading 属性来设置开关的加载状态。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch v-model="value3" loading />
        <UdpSwitch v-model="value4" loading class="ml-2" />
      </div>
    </div>

    <!-- 区域4：文字描述 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        文字描述
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 active-text 和 inactive-text 属性来设置开关的文字描述。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch
          v-model="value9"
          active-text="按月付费"
          inactive-text="按年付费"
        />
        <UdpSwitch
          v-model="value10"
          active-text="按月"
          inactive-text="按年"
          class="ml-2"
        />
      </div>
    </div>

    <!-- 区域5：扩展的 value 类型 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        扩展的 value 类型
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以设置 active-value 和 inactive-value 属性，它们接收 Boolean、String 或 Number 类型的值。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch
          v-model="value7"
          active-text="按月付费"
          inactive-text="按年付费"
          active-value="100"
          inactive-value="0"
        />
        <UdpSwitch
          v-model="value8"
          active-text="按月付费"
          inactive-text="按年付费"
          active-value="100"
          inactive-value="0"
          class="ml-2"
        />
      </div>
    </div>

    <!-- 区域6：尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 size 属性来设置开关的尺寸。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch v-model="value9" size="large" />
        <UdpSwitch v-model="value10" />
        <UdpSwitch v-model="value11" size="small" />
      </div>
    </div>

    <!-- 区域7：自定义图标 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        自定义图标
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 active-icon 和 inactive-icon 属性来设置开关的图标。</p>
      <div class="flex items-center gap-8">
        <UdpSwitch
          v-model="value11"
          active-text="按月付费"
          inactive-text="按年付费"
          active-value="100"
          inactive-value="0"
        />
        <UdpSwitch
          v-model="value12"
          active-text="按月"
          inactive-text="按年"
          active-value="100"
          inactive-value="0"
          class="ml-2"
        />
      </div>
    </div>
  </div>
</template>
