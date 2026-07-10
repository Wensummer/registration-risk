<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  Calendar,
  CircleCloseFilled,
  Search,
} from '@element-plus/icons-vue';

defineOptions({ name: 'InputDemo' });

// ========== 模块1: 基础用法 ==========
const basicValue = ref('');

// ========== 模块2: 禁用状态 ==========
const disabledValue = ref('禁用状态');

// ========== 模块3: 一键清空 ==========
const clearableValue = ref('');

// ========== 模块4: 自定义清除图标 ==========
const customClearValue = ref('');

// ========== 模块5: 格式化 ==========
const amountValue = ref(1000);
const formattedAmount = computed({
  get: () => `¥ ${amountValue.value.toLocaleString()}`,
  set: (val: string) => {
    const num = Number.parseFloat(val.replace(/[¥,\s]/g, ''));
    amountValue.value = Number.isNaN(num) ? 0 : num;
  },
});

// ========== 模块6: 密码框 ==========
const password1 = ref('');
const password2 = ref('');

// ========== 模块7: 带图标的输入框 ==========
const prefixIconValue = ref('');
const suffixIconValue = ref('');

// ========== 模块8: 文本域 ==========
const textareaValue = ref('');

// ========== 模块9: 自适应文本域 ==========
const autoTextareaValue = ref('');
const limitTextareaValue = ref('');

// ========== 模块10: 复合型输入框 ==========
const prependValue = ref('');
const appendValue = ref('');
const selectPrepend = ref('http');
const selectAppend = ref('com');
const complexValue = ref('');

// ========== 模块11: 尺寸 ==========
const smallValue = ref('');
const defaultSizeValue = ref('');
const largeValue = ref('');

// ========== 模块12: 输入长度限制 ==========
const limitInputValue = ref('');
const limitTextareaValue2 = ref('');
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-6">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Input 输入框
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        通过鼠标或键盘输入字符。
      </p>
    </div>

    <!-- 模块1: 基础用法 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        基础用法
      </h3>
      <el-input
        v-model="basicValue"
        placeholder="请输入"
        style="width: 240px"
      />
    </div>

    <!-- 模块2: 禁用状态 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        禁用状态
      </h3>
      <el-input
        v-model="disabledValue"
        disabled
        placeholder="请输入"
        style="width: 240px"
      />
    </div>

    <!-- 模块3: 一键清空 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        一键清空
      </h3>
      <el-input
        v-model="clearableValue"
        clearable
        placeholder="请输入"
        style="width: 240px"
      />
    </div>

    <!-- 模块4: 自定义清除图标 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        自定义清除图标
      </h3>
      <el-input
        v-model="customClearValue"
        clearable
        :clear-icon="CircleCloseFilled"
        placeholder="请输入"
        style="width: 240px"
      />
    </div>

    <!-- 模块5: 格式化 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        格式化
      </h3>
      <el-input
        v-model="formattedAmount"
        placeholder="请输入金额"
        style="width: 240px"
      />
    </div>

    <!-- 模块6: 密码框 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        密码框
      </h3>
      <div class="flex flex-wrap gap-4">
        <el-input
          v-model="password1"
          type="password"
          placeholder="请输入密码"
          style="width: 240px"
        />
        <el-input
          v-model="password2"
          type="password"
          show-password
          placeholder="请输入密码"
          style="width: 240px"
        />
      </div>
    </div>

    <!-- 模块7: 带图标的输入框 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        带图标的输入框
      </h3>
      <div class="flex flex-wrap gap-4">
        <el-input
          v-model="prefixIconValue"
          :prefix-icon="Search"
          placeholder="请输入"
          style="width: 240px"
        />
        <el-input
          v-model="suffixIconValue"
          :suffix-icon="Calendar"
          placeholder="请输入"
          style="width: 240px"
        />
      </div>
    </div>

    <!-- 模块8: 文本域 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        文本域
      </h3>
      <el-input
        v-model="textareaValue"
        type="textarea"
        :rows="2"
        placeholder="请输入"
        style="width: 240px"
      />
    </div>

    <!-- 模块9: 自适应文本域 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        自适应文本域
      </h3>
      <div class="flex flex-wrap gap-4">
        <el-input
          v-model="autoTextareaValue"
          type="textarea"
          autosize
          placeholder="请输入"
          style="width: 240px"
        />
        <el-input
          v-model="limitTextareaValue"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          placeholder="请输入"
          style="width: 240px"
        />
      </div>
    </div>

    <!-- 模块10: 复合型输入框 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        复合型输入框
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        可以在输入框中前置或后置一个元素，通常是标签或按钮。
      </p>
      <div class="flex flex-col gap-4">
        <el-input v-model="prependValue" placeholder="请输入网址" style="width: 560px">
          <template #prepend>Http://</template>
        </el-input>
        <el-input v-model="appendValue" placeholder="请输入网址" style="width: 560px">
          <template #append>.com</template>
        </el-input>
        <el-input v-model="complexValue" placeholder="请输入网址" style="width: 560px">
          <template #prepend>
            <el-select v-model="selectPrepend" style="width: 100px">
              <el-option label="http://" value="http" />
              <el-option label="https://" value="https" />
            </el-select>
          </template>
          <template #append>
            <el-select v-model="selectAppend" style="width: 100px">
              <el-option label=".com" value="com" />
              <el-option label=".cn" value="cn" />
              <el-option label=".net" value="net" />
            </el-select>
          </template>
        </el-input>
        <el-input v-model="complexValue" placeholder="请输入内容" style="width: 560px">
          <template #append>
            <el-button :icon="Search" />
          </template>
        </el-input>
      </div>
    </div>

    <!-- 模块11: 尺寸 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        尺寸
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        除了默认大小外，还有另外大、小两个选项。
      </p>
      <div class="flex flex-wrap items-center gap-4">
        <el-input
          v-model="smallValue"
          size="small"
          placeholder="small"
          style="width: 240px"
        />
        <el-input
          v-model="defaultSizeValue"
          placeholder="default"
          style="width: 240px"
        />
        <el-input
          v-model="largeValue"
          size="large"
          placeholder="large"
          style="width: 240px"
        />
      </div>
    </div>

    <!-- 模块12: 输入长度限制 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        输入长度限制
      </h3>
      <div class="flex flex-wrap gap-6">
        <el-input
          v-model="limitInputValue"
          maxlength="20"
          show-word-limit
          placeholder="请输入"
          style="width: 240px"
        />
        <el-input
          v-model="limitTextareaValue2"
          type="textarea"
          :rows="2"
          maxlength="100"
          show-word-limit
          placeholder="请输入"
          style="width: 240px"
        />
      </div>
    </div>
  </div>
</template>
