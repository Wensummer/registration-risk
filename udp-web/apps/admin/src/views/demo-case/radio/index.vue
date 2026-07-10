<script setup lang="ts">
import { ref } from 'vue';
import { UdpRadio, UdpRadioGroup, UdpRadioButton } from '@udp/ui';

defineOptions({ name: 'RadioDemo' });

// ========== 模块1: 基础单选 ==========
const basicValue = ref('2');

// ========== 模块2: 禁用状态 ==========
const disabledValue = ref('1');

// ========== 模块3: 带边框单选 ==========
const borderedLargeValue = ref('2');
const borderedDefaultValue = ref('2');
const borderedSmallValue = ref('1');
const borderedMiniValue = ref('2');

// ========== 模块4: 单选按钮 ==========
const buttonLargeValue = ref('1');
const buttonDefaultValue = ref('1');
const buttonSmallValue = ref('1');
const buttonMiniValue = ref('');
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-6">
    <!-- 标题 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Radio 单选框
      </h2>
      <p class="m-0 text-sm text-[#666]">在一组备选项中进行单选。</p>
    </div>

    <!-- 模块1: 基础单选 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">基础单选</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">
        由于选项默认可见，不宜过多，若选项过多，建议使用选择器。
      </p>
      <UdpRadioGroup v-model="basicValue">
        <UdpRadio value="1">选项001</UdpRadio>
        <UdpRadio value="2">选项002</UdpRadio>
        <UdpRadio value="3">选项003</UdpRadio>
      </UdpRadioGroup>
    </div>

    <!-- 模块2: 禁用状态 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">禁用状态</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">单选框不可用的状态。</p>
      <UdpRadioGroup v-model="disabledValue">
        <UdpRadio value="1" disabled>选项001</UdpRadio>
        <UdpRadio value="2">选项002</UdpRadio>
        <UdpRadio value="3">选项003</UdpRadio>
      </UdpRadioGroup>
    </div>

    <!-- 模块3: 带边框单选 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">带边框单选</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">一般选项较多、较复杂时使用。</p>

      <div class="flex flex-col gap-4">
        <!-- Large -->
        <UdpRadioGroup v-model="borderedLargeValue" size="large">
          <UdpRadio value="1" border>选项001</UdpRadio>
          <UdpRadio value="2" border>选项002</UdpRadio>
          <UdpRadio value="3" border>选项003</UdpRadio>
        </UdpRadioGroup>

        <!-- Default -->
        <UdpRadioGroup v-model="borderedDefaultValue">
          <UdpRadio value="1" border>选项001</UdpRadio>
          <UdpRadio value="2" border>选项002</UdpRadio>
          <UdpRadio value="3" border>选项003</UdpRadio>
        </UdpRadioGroup>

        <!-- Small -->
        <UdpRadioGroup v-model="borderedSmallValue" size="small">
          <UdpRadio value="1" border>选项001</UdpRadio>
          <UdpRadio value="2" border>选项002</UdpRadio>
          <UdpRadio value="3" border>选项003</UdpRadio>
        </UdpRadioGroup>

        <!-- Disabled (small + small size styling) -->
        <UdpRadioGroup v-model="borderedMiniValue" size="small" disabled>
          <UdpRadio value="1" border>选项001</UdpRadio>
          <UdpRadio value="2" border>选项002</UdpRadio>
          <UdpRadio value="3" border>选项003</UdpRadio>
        </UdpRadioGroup>
      </div>
    </div>

    <!-- 模块4: 单选按钮 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">单选按钮</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">带有按钮组视觉效果的单选框。</p>

      <div class="flex flex-col gap-4">
        <!-- Large -->
        <UdpRadioGroup v-model="buttonLargeValue" size="large">
          <UdpRadioButton value="1" border>上海</UdpRadioButton>
          <UdpRadioButton value="2" border>北京</UdpRadioButton>
          <UdpRadioButton value="3" border>广州</UdpRadioButton>
          <UdpRadioButton value="4" border>深圳</UdpRadioButton>
        </UdpRadioGroup>

        <!-- Default -->
        <UdpRadioGroup v-model="buttonDefaultValue">
          <UdpRadioButton value="1" border>上海</UdpRadioButton>
          <UdpRadioButton value="2" border>北京</UdpRadioButton>
          <UdpRadioButton value="3" border>广州</UdpRadioButton>
          <UdpRadioButton value="4" border>深圳</UdpRadioButton>
        </UdpRadioGroup>

        <!-- Small -->
        <UdpRadioGroup v-model="buttonSmallValue" size="small">
          <UdpRadioButton value="1" border>上海</UdpRadioButton>
          <UdpRadioButton value="2" border>北京</UdpRadioButton>
          <UdpRadioButton value="3" border>广州</UdpRadioButton>
          <UdpRadioButton value="4" border>深圳</UdpRadioButton>
        </UdpRadioGroup>

        <!-- Mini -->
        <UdpRadioGroup v-model="buttonMiniValue" size="small">
          <UdpRadioButton value="1" border>上海</UdpRadioButton>
          <UdpRadioButton value="2" border>北京</UdpRadioButton>
          <UdpRadioButton value="3" border>广州</UdpRadioButton>
          <UdpRadioButton value="4" border>深圳</UdpRadioButton>
        </UdpRadioGroup>
      </div>
    </div>
  </div>
</template>
