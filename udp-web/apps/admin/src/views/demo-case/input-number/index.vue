<script setup lang="ts">
import { ref } from 'vue';
import { UdpInputNumber } from '@udp/ui';

defineOptions({ name: 'InputNumberDemo' });

// ========== 模块1: 基础用法 ==========
const basicValue = ref(5);

// ========== 模块2: 禁用状态 ==========
const disabledValue = ref(5);

// ========== 模块3: 按钮位置 ==========
const rightPositionValue = ref(5);

// ========== 模块4: 带前缀和后缀 ==========
const prefixValue = ref(5);
const suffixValue = ref(5);

// ========== 模块5: 步数控制 ==========
const stepValue = ref(5);

// ========== 模块6: 严格步数 ==========
const stepStrictlyValue = ref(2);

// ========== 模块7: 精度控制 ==========
const precisionValue = ref(5);

// ========== 模块8: 不同尺寸 ==========
const largeValue = ref(5);
const defaultValue = ref(5);
const smallValue = ref(5);

// ========== 模块9: 范围限制 ==========
const rangeValue = ref(5);
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-6">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Input Number 数字输入框
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        仅允许输入标准的数字值，可定义范围。
      </p>
    </div>

    <!-- 模块1: 基础用法 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 v-model 绑定值，并通过 min 和 max 设置范围。</p>
      <UdpInputNumber v-model="basicValue" :min="1" :max="10" />
    </div>

    <!-- 模块2: 禁用状态 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 disabled 属性禁用输入框。</p>
      <UdpInputNumber v-model="disabledValue" disabled />
    </div>

    <!-- 模块3: 按钮位置 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        按钮位置
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">设置 controls-position="right" 将按钮置于右侧。</p>
      <UdpInputNumber
        v-model="rightPositionValue"
        controls-position="right"
        :min="1"
        :max="10"
      />
    </div>

    <!-- 模块4: 带前缀和后缀 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        带前缀和后缀
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以在输入框前后添加自定义内容。</p>
      <div class="flex flex-wrap gap-4">
        <div class="flex items-center">
          <span class="mr-2 text-sm text-[#606266]">¥</span>
          <UdpInputNumber
            v-model="prefixValue"
            :min="0"
            :precision="2"
            :controls="false"
            :custom-style="{ width: '200px' }"
          />
        </div>
        <div class="flex items-center">
          <UdpInputNumber
            v-model="suffixValue"
            :min="0"
            :controls="false"
            :custom-style="{ width: '200px' }"
          />
          <span class="ml-2 text-sm text-[#606266]">元</span>
        </div>
      </div>
    </div>

    <!-- 模块5: 步数控制 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        步数控制
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 step 属性设置每次增加或减少的步长。</p>
      <UdpInputNumber v-model="stepValue" :step="5" :min="0" :max="100" />
    </div>

    <!-- 模块6: 严格步数 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        严格步数
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 step-strictly 属性，只能输入步数的倍数。</p>
      <UdpInputNumber v-model="stepStrictlyValue" :step="2" step-strictly :min="0" :max="20" />
    </div>

    <!-- 模块7: 精度控制 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        精度控制
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 precision 属性设置小数位数。</p>
      <UdpInputNumber v-model="precisionValue" :precision="2" :step="0.1" :max="10" />
    </div>

    <!-- 模块8: 不同尺寸 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        不同尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">提供 large、default、small 三种尺寸。</p>
      <div class="flex gap-4 items-center">
        <UdpInputNumber v-model="largeValue" size="large" />
        <UdpInputNumber v-model="defaultValue" />
        <UdpInputNumber v-model="smallValue" size="small" />
      </div>
      <div class="flex gap-4 items-center mt-4">
        <UdpInputNumber v-model="largeValue" size="large" controls-position="right" />
        <UdpInputNumber v-model="defaultValue" controls-position="right" />
        <UdpInputNumber v-model="smallValue" size="small" controls-position="right" />
      </div>
    </div>

    <!-- 模块9: 范围限制 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-[#2270EF] pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        范围限制
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 min 和 max 设置最小值和最大值。</p>
      <UdpInputNumber v-model="rangeValue" :min="1" :max="10" />
      <span class="ml-4 text-sm text-[#606266]">限制在 1-10 之间</span>
    </div>
  </div>
</template>
