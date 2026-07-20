<script setup lang="ts">
import { ref } from 'vue';
import { UdpDatePicker } from '@udp/ui'

// ========== 模块1: 选择某一天 ==========
const defaultDate = ref('');
const shortcutDate = ref('');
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

// ========== 模块2: 其他日期单位 ==========
const weekDate = ref('');
const yearDate = ref('');
const monthDate = ref('');

// ========== 模块3: 选择一段时间 ==========
const dateRange1 = ref<[Date, Date]>();
const dateRange2 = ref<[Date, Date]>();
const shortcuts3 = [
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

// ========== 模块4: 选择月份范围 ==========
const monthRange1 = ref<[Date, Date]>();
const monthRange2 = ref<[Date, Date]>();
const shortcuts4 = [
  { text: '本月', value: () => {
    const start = new Date();
    start.setDate(1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
    return [start, end];
  }},
  { text: '本年', value: () => {
    const start = new Date(new Date().getFullYear(), 0, 1);
    const end = new Date(new Date().getFullYear(), 11, 31);
    return [start, end];
  }},
  { text: '上半年', value: () => {
    const start = new Date(new Date().getFullYear(), 0, 1);
    const end = new Date(new Date().getFullYear(), 5, 30);
    return [start, end];
  }},
];

// ========== 模块5: 选择年份范围 ==========
const yearRange1 = ref<[Date, Date]>();
const yearRange2 = ref<[Date, Date]>();
const shortcuts5 = [
  { text: '当年', value: () => {
    const start = new Date(new Date().getFullYear(), 0, 1);
    const end = new Date(new Date().getFullYear(), 11, 31);
    return [start, end];
  }},
  { text: '前10年', value: () => {
    const year = new Date().getFullYear();
    const start = new Date(year - 10, 0, 1);
    const end = new Date(year - 1, 11, 31);
    return [start, end];
  }},
  { text: '后50年', value: () => {
    const year = new Date().getFullYear();
    const start = new Date(year + 1, 0, 1);
    const end = new Date(year + 50, 11, 31);
    return [start, end];
  }},
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        DatePicker 日期选择器
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        选择日期的核心组件。
      </p>
    </div>

    <!-- 模块1: 选择某一天 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        选择某一天
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        以"日"为基本单位，基础的日期选择控件。
      </p>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">默认</span>
          <UdpDatePicker v-model="defaultDate" type="date" placeholder="请选择日期" style="width: 240px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">带快捷选项</span>
          <UdpDatePicker v-model="shortcutDate" type="date" placeholder="请选择日期" :shortcuts="shortcuts1" style="width: 240px" />
        </div>
      </div>
    </div>

    <!-- 模块2: 其他日期单位 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        其他日期单位
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        通过扩展基础的日期选择，可以选择周、月、年或多个日期。
      </p>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">周</span>
          <UdpDatePicker v-model="weekDate" type="week" placeholder="选择周" format="[第] ww 周" style="width: 240px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">年</span>
          <UdpDatePicker v-model="yearDate" type="year" placeholder="选择年" style="width: 240px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">月</span>
          <UdpDatePicker v-model="monthDate" type="month" placeholder="选择月" style="width: 240px" />
        </div>
      </div>
    </div>

    <!-- 模块3: 选择一段时间 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        选择一段时间
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        通过扩展基础的日期选择，可以选择日期范围。
      </p>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">默认状态</span>
          <UdpDatePicker v-model="dateRange1" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 400px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">带快捷选项</span>
          <UdpDatePicker v-model="dateRange2" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" :shortcuts="shortcuts3" style="width: 400px" />
        </div>
      </div>
    </div>

    <!-- 模块4: 选择月份范围 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        选择月份范围
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        通过扩展基础的日期选择，可以选择月份范围。
      </p>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">默认状态</span>
          <UdpDatePicker v-model="monthRange1" type="monthrange" range-separator="至" start-placeholder="开始月份" end-placeholder="结束月份" style="width: 400px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">带快捷选项</span>
          <UdpDatePicker v-model="monthRange2" type="monthrange" range-separator="至" start-placeholder="开始月份" end-placeholder="结束月份" :shortcuts="shortcuts4" style="width: 400px" />
        </div>
      </div>
    </div>

    <!-- 模块5: 选择年份范围 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        选择年份范围
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        通过扩展基础的日期选择，可以选择年份范围。
      </p>
      <div class="flex gap-6 flex-wrap">
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">默认状态</span>
          <UdpDatePicker v-model="yearRange1" type="year" range-separator="至" start-placeholder="开始年份" end-placeholder="结束年份" style="width: 400px" />
        </div>
        <div class="flex flex-col gap-3">
          <span class="text-sm text-[#666]">带快捷选项</span>
          <UdpDatePicker v-model="yearRange2" type="year" range-separator="至" start-placeholder="开始年份" end-placeholder="结束年份" :shortcuts="shortcuts5" style="width: 400px" />
        </div>
      </div>
    </div>
  </div>
</template>
