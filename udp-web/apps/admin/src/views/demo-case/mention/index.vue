<script setup lang="ts">
import { ref } from 'vue';
import { UdpMention } from '@udp/ui';

defineOptions({ name: 'MentionDemo' });

// ========== 用户选项数据 ==========
interface MentionOption {
  value: string;
  label: string;
  disabled?: boolean;
}

const defaultOptions: MentionOption[] = [
  { value: 'zhangsan', label: '张三' },
  { value: 'lisi', label: '李四' },
  { value: 'wangwu', label: '王五' },
  { value: 'zhaoliu', label: '赵六' },
];

const disabledOptions: MentionOption[] = [
  { value: 'zhangsan', label: '张三' },
  { value: 'lisi', label: '李四', disabled: true },
  { value: 'wangwu', label: '王五' },
  { value: 'zhaoliu', label: '赵六', disabled: true },
];

// ========== 模块1: 基础用法 ==========
const basicValue = ref('');

// ========== 模块2: 定义属性 ==========
const disabledValue = ref('');

// ========== 模块3: 文本域 ==========
const textareaValue = ref('');
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-6">
    <!-- 标题 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Mention 提及
      </h2>
      <p class="m-0 text-sm text-[#666]">用于在输入中提及某人或某事。</p>
    </div>

    <!-- 模块1: 基础用法 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">基础用法</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">最简单的用法。</p>

      <UdpMention
        v-model="basicValue"
        :options="defaultOptions"
        type="text"
        placeholder="输入 @ 提及人员"
        style="width: 400px"
        :offset="10"
      />
    </div>

    <!-- 模块2: 定义属性 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">定义属性</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">定义可选/不可选。</p>

      <UdpMention
        v-model="disabledValue"
        :options="disabledOptions"
        type="text"
        placeholder="输入 @ 提及人员"
        style="width: 400px"
      />
    </div>

    <!-- 模块3: 文本域 -->
    <div class="mb-6">
      <h3 class="m-0 mb-2 text-lg font-semibold text-[#1a1a1a]">文本域</h3>
      <p class="m-0 mb-4 text-sm text-[#999]">在文本域中使用提及功能。</p>

      <UdpMention
        v-model="textareaValue"
        :options="defaultOptions"
        type="textarea"
        :rows="2"
        placeholder="请输入"
        style="width: 400px"
      />
    </div>
  </div>
</template>
