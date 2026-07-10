<script setup lang="ts">
import { ref } from 'vue';

const value1 = ref('');
const value2 = ref('');
const value3 = ref('');
const value4 = ref('');
const value5 = ref('');
const value6 = ref('');
const value7 = ref('');
const value8 = ref('');
const value9 = ref(new Date(2016, 9, 10, 18, 40));
const value10 = ref('');
const value11 = ref('');
const value12 = ref('');
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        TimePicker 时间选择器 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        用于选择或输入时间
      </p>
    </div>

    <!-- 区域1：固定时间点 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        固定时间点
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">提供几个固定的时间点供用户选择。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value1"
          placeholder="选择时间"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <UdpTimePicker
          v-model="value2"
          arrow-control
          placeholder="选择时间"
          start="08:30"
          step="00:15"
          end="18:30"
        />
      </div>
    </div>

    <!-- 区域2：任意时间点 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        任意时间点
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以选择任意时间。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value3"
          placeholder="选择任意时间"
        />
        <UdpTimePicker
          v-model="value4"
          arrow-control
          placeholder="选择任意时间"
        />
      </div>
    </div>

    <!-- 区域3：固定时间范围 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        固定时间范围
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">提供两个时间点，选择开始时间和结束时间。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value5"
          is-range
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          placeholder="选择时间范围"
        />
        <UdpTimePicker
          v-model="value6"
          arrow-control
          is-range
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          placeholder="选择时间范围"
        />
      </div>
    </div>

    <!-- 区域4：任意时间范围 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        任意时间范围
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以选择任意时间范围。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value7"
          is-range
          placeholder="选择任意时间范围"
        />
        <UdpTimePicker
          v-model="value8"
          arrow-control
          is-range
          placeholder="选择任意时间范围"
        />
      </div>
    </div>

    <!-- 区域5：尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 size 属性来设置时间选择器的尺寸。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value9"
          size="large"
          placeholder="选择时间"
        />
        <UdpTimePicker
          v-model="value10"
          placeholder="选择时间"
        />
        <UdpTimePicker
          v-model="value11"
          size="small"
          placeholder="选择时间"
        />
      </div>
    </div>

    <!-- 区域6：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 disabled 属性来禁用时间选择器。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value12"
          disabled
          placeholder="选择时间"
        />
        <UdpTimePicker
          v-model="value9"
          is-range
          disabled
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          placeholder="选择时间范围"
        />
      </div>
    </div>

    <!-- 区域7：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以在时间选择器中添加自定义内容。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value10"
          placeholder="选择时间"
          format="HH:mm:ss"
        />
        <UdpTimePicker
          v-model="value11"
          placeholder="选择时间"
          format="HH时mm分ss秒"
        />
      </div>
    </div>

    <!-- 区域8：需要确认的值 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        需要确认的值
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 confirm 属性来设置是否需要确认。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <UdpTimePicker
          v-model="value12"
          placeholder="选择时间"
          format="HH:mm"
          value-format="HH:mm"
        />
      </div>
    </div>
  </div>
</template>
