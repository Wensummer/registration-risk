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
const value9 = ref('');
const value10 = ref('');
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        TimeSelect 时间选择
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        使用时间选择器进行时间或时间范围的选择
      </p>
    </div>

    <!-- 区域1：固定时间点 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        固定时间点
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">提供几个固定的时间点供用户选择。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value1"
          placeholder="选择时间"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value2"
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
        <ElTimeSelect
          v-model="value3"
          placeholder="选择任意时间"
          start="00:00"
          step="00:01"
          end="23:59"
        />
        <ElTimeSelect
          v-model="value4"
          placeholder="选择任意时间"
          start="00:00"
          step="00:30"
          end="23:59"
        />
      </div>
    </div>

    <!-- 区域3：时间间隔 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        时间间隔
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 step 属性来设置时间间隔。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value5"
          placeholder="15分钟间隔"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value6"
          placeholder="30分钟间隔"
          start="08:30"
          step="00:30"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value7"
          placeholder="1小时间隔"
          start="08:30"
          step="01:00"
          end="18:30"
        />
      </div>
    </div>

    <!-- 区域4：开始和结束时间 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        开始和结束时间
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 start 和 end 属性来设置开始和结束时间。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value8"
          placeholder="9:00 - 18:00"
          start="09:00"
          step="00:15"
          end="18:00"
        />
        <ElTimeSelect
          v-model="value9"
          placeholder="8:00 - 20:00"
          start="08:00"
          step="00:30"
          end="20:00"
        />
      </div>
    </div>

    <!-- 区域5：尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 size 属性来设置时间选择的尺寸。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value10"
          size="large"
          placeholder="大号"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value1"
          placeholder="默认"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value2"
          size="small"
          placeholder="小号"
          start="08:30"
          step="00:15"
          end="18:30"
        />
      </div>
    </div>

    <!-- 区域6：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 disabled 属性来禁用时间选择。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value3"
          disabled
          placeholder="禁用状态"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value4"
          disabled
          placeholder="禁用状态"
          start="08:30"
          step="00:30"
          end="18:30"
        />
      </div>
    </div>

    <!-- 区域7：可清空 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可清空
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 clearable 属性来设置是否可清空。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value5"
          clearable
          placeholder="可清空"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value6"
          clearable
          placeholder="可清空"
          start="08:30"
          step="00:30"
          end="18:30"
        />
      </div>
    </div>

    <!-- 区域8：自定义格式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义格式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 format 属性来设置时间的格式。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value7"
          placeholder="HH:mm"
          start="08:30"
          step="00:15"
          end="18:30"
          format="HH:mm"
        />
        <ElTimeSelect
          v-model="value8"
          placeholder="HH时mm分"
          start="08:30"
          step="00:15"
          end="18:30"
          format="HH时mm分"
        />
      </div>
    </div>

    <!-- 区域9：可筛选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可筛选
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 filterable 属性来设置是否可筛选。</p>
      <div class="flex flex-col gap-4 max-w-xs">
        <ElTimeSelect
          v-model="value9"
          filterable
          placeholder="可筛选"
          start="08:30"
          step="00:15"
          end="18:30"
        />
        <ElTimeSelect
          v-model="value10"
          filterable
          placeholder="可筛选"
          start="08:30"
          step="00:30"
          end="18:30"
        />
      </div>
    </div>
  </div>
</template>
