<script setup lang="ts">
import { ref } from 'vue';
import { Icon } from './index';

const isActive = ref(true);
const hasError = ref(false);

const stringClass = 'text-blue-500 hover:text-blue-700';

const objectClass = ref({
  'text-green-500': isActive.value,
  'text-red-500': hasError.value,
  'hover:text-green-700': true,
});

const arrayClass = [
  'text-purple-500',
  { 'animate-pulse': isActive.value },
  'hover:text-purple-700',
];

const toggleActive = () => {
  isActive.value = !isActive.value;
  objectClass.value['text-green-500'] = isActive.value;
  objectClass.value['text-red-500'] = !isActive.value;
};

const toggleError = () => {
  hasError.value = !hasError.value;
  objectClass.value['text-red-500'] = hasError.value;
  objectClass.value['text-green-500'] = !hasError.value;
};
</script>

<template>
  <div class="demo-container">
    <h3>Icon组件动态Class演示</h3>

    <div class="demo-section">
      <h4>字符串类型 class</h4>
      <Icon name="ep:star" :class="stringClass" :size="24" />
      <p>class: "{{ stringClass }}"</p>
    </div>

    <div class="demo-section">
      <h4>对象类型 class</h4>
      <Icon name="ep:heart" :class="objectClass" :size="24" />
      <p>class: {{ JSON.stringify(objectClass, null, 2) }}</p>
      <button @click="toggleActive" class="btn">切换激活状态</button>
      <button @click="toggleError" class="btn">切换错误状态</button>
    </div>

    <div class="demo-section">
      <h4>数组类型 class</h4>
      <Icon name="ep:magic-stick" :class="arrayClass" :size="24" />
      <p>class: {{ JSON.stringify(arrayClass, null, 2) }}</p>
    </div>

    <div class="demo-section">
      <h4>响应式对象 class</h4>
      <Icon
        name="ep:circle-check"
        :class="{
          'text-green-500': isActive,
          'text-red-500': !isActive,
          'animate-bounce': hasError,
        }"
        :size="24"
      />
      <p>isActive: {{ isActive }}, hasError: {{ hasError }}</p>
    </div>

    <div class="demo-section">
      <h4>混合数组 class</h4>
      <Icon
        name="ep:setting"
        :class="[
          'text-gray-600',
          { 'animate-spin': isActive },
          'hover:text-gray-800',
        ]"
        :size="24"
      />
      <p>带条件类的数组格式</p>
    </div>
  </div>
</template>

<style scoped>
.demo-container {
  max-width: 600px;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.demo-section {
  padding: 20px;
  margin-bottom: 30px;
  background-color: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}

.demo-section h4 {
  margin-top: 0;
  font-size: 16px;
  color: #333;
}

.demo-section p {
  padding: 10px;
  margin: 10px 0;
  font-family: monospace;
  font-size: 12px;
  white-space: pre-wrap;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.btn {
  padding: 8px 16px;
  margin: 5px;
  font-size: 14px;
  color: white;
  cursor: pointer;
  background-color: #007bff;
  border: none;
  border-radius: 4px;
}

.btn:hover {
  background-color: #0056b3;
}

/* 确保图标有足够的空间显示动画 */
.demo-section .iconify {
  margin: 10px;
}
</style>
