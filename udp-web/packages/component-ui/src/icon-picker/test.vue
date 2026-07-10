<script setup lang="ts">
import { ref } from 'vue';
import { Icon } from '../icon';
import { IconPickerInput } from './index';

const selectedIcon = ref('');

const handleIconSelect = (iconName: string) => {
  console.log('选中的图标:', iconName);
};

// 测试Icon组件是否正常工作
const testIcon = ref('ep:star');
</script>

<template>
  <div class="test-container">
    <h2>图标选择器测试</h2>

    <!-- 测试基本Icon组件 -->
    <div class="test-section">
      <h3>基本Icon组件测试</h3>
      <Icon :name="testIcon" :size="24" class="text-blue-500" />
      <p>测试图标: {{ testIcon }}</p>
    </div>

    <!-- 测试动态class -->
    <div class="test-section">
      <h3>动态Class测试</h3>
      <Icon
        name="ep:heart"
        :size="24"
        :class="['text-red-500', { 'animate-pulse': true }]"
      />
      <p>动态class测试</p>
    </div>

    <!-- 测试图标选择器 -->
    <div class="test-section">
      <h3>图标选择器测试</h3>
      <IconPickerInput
        v-model="selectedIcon"
        placeholder="请选择图标"
        @select="handleIconSelect"
      />
      <p>选中的图标: {{ selectedIcon }}</p>
    </div>
  </div>
</template>

<style scoped>
.test-container {
  max-width: 600px;
  padding: 20px;
  margin: 0 auto;
}

.test-section {
  padding: 20px;
  margin-bottom: 30px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.test-section h3 {
  margin-top: 0;
  color: #333;
}

.test-section p {
  margin-top: 10px;
  font-family: monospace;
  color: #666;
}
</style>
