<script setup lang="ts">
import { ref } from 'vue';
import { UdpDatePicker } from '@udp/ui';

// ========== 模块1: 日期和时间点 ==========
const defaultDateTime = ref('');
const shortcutDateTime = ref('');
const shortcuts1 = [
  { text: '今天', value: new Date() },
  {
    text: '昨天',
    value: () => {
      const date = new Date();
      date.setTime(date.getTime() - 3600 * 1000 * 24);
      return date;
    },
  },
  {
    text: '一周前',
    value: () => {
      const date = new Date();
      date.setTime(date.getTime() - 3600 * 1000 * 24 * 7);
      return date;
    },
  },
];

// ========== 模块2: 日期和时间范围 ==========
const defaultDateTimeRange = ref<[Date, Date]>();
const shortcutDateTimeRange = ref<[Date, Date]>();
const shortcuts2 = [
  { text: '最近一周', value: () => {
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
    return [start, end];
  }},
  { text: '最近一个月', value: () => {
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
    return [start, end];
  }},
  { text: '最近三个月', value: () => {
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
    return [start, end];
  }},
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        DateTimePicker 日期时间选择器
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        在同一个选择器里选择日期和时间。
      </p>
    </div>

    <!-- 模块1: 日期和时间点 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-6 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        日期和时间点
      </h3>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">默认</span>
          <UdpDatePicker v-model="defaultDateTime" type="datetime" placeholder="请选择日期时间" style="width: 240px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">带快捷选项</span>
          <UdpDatePicker v-model="shortcutDateTime" type="datetime" placeholder="请选择日期时间" :shortcuts="shortcuts1" style="width: 240px" />
        </div>
      </div>
    </div>

    <!-- 模块2: 日期和时间范围 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-6 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        日期和时间范围
      </h3>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">默认状态</span>
          <UdpDatePicker v-model="defaultDateTimeRange" type="datetimerange" range-separator="至" start-placeholder="开始日期时间" end-placeholder="结束日期时间" style="width: 440px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">带快捷选项</span>
          <UdpDatePicker v-model="shortcutDateTimeRange" type="datetimerange" range-separator="至" start-placeholder="开始日期时间" end-placeholder="结束日期时间" :shortcuts="shortcuts2" style="width: 440px" />
        </div>
      </div>
    </div>
  </div>
</template>
