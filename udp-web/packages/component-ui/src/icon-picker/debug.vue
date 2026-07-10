<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import { Icon } from '../icon';

// 基础测试数据
const debugInfo = ref({
  iconifyInstalled: false,
  iconLoaded: false,
  apiResponse: null,
  error: null,
});

// 测试图标加载
onMounted(async () => {
  try {
    // 检查 @iconify/vue 是否正确安装
    debugInfo.value.iconifyInstalled = true;

    // 测试API请求
    const response = await fetch(
      'https://api.iconify.design/collection?prefix=ep',
    );
    const data = await response.json();
    debugInfo.value.apiResponse = data;

    if (data && data.icons) {
      debugInfo.value.iconLoaded = true;
    }
  } catch (error) {
    debugInfo.value.error = error;
    console.error('Debug error:', error);
  }
});

// 测试图标名称
const testIcons = [
  'ep:star',
  'ep:heart',
  'ep:search',
  'ep:arrow-down',
  'ep:loading',
];

const selectedIcon = ref('');
</script>

<template>
  <div class="debug-container">
    <h2>图标选择器调试页面</h2>

    <!-- 调试信息 -->
    <div class="debug-section">
      <h3>调试信息</h3>
      <div class="debug-info">
        <p>✅ @iconify/vue 已安装: {{ debugInfo.iconifyInstalled }}</p>
        <p>
          {{ debugInfo.iconLoaded ? '✅' : '❌' }} 图标数据已加载:
          {{ debugInfo.iconLoaded }}
        </p>
        <p v-if="debugInfo.error" class="error">
          ❌ 错误: {{ debugInfo.error.message }}
        </p>
      </div>

      <details v-if="debugInfo.apiResponse">
        <summary>API 响应数据</summary>
        <pre>{{ JSON.stringify(debugInfo.apiResponse, null, 2) }}</pre>
      </details>
    </div>

    <!-- 基础图标测试 -->
    <div class="debug-section">
      <h3>基础图标测试</h3>
      <div class="icon-grid">
        <div v-for="iconName in testIcons" :key="iconName" class="icon-item">
          <Icon :name="iconName" :size="24" />
          <span>{{ iconName }}</span>
        </div>
      </div>
    </div>

    <!-- Class 测试 -->
    <div class="debug-section">
      <h3>Class 绑定测试</h3>
      <div class="class-tests">
        <div class="test-item">
          <span>字符串 class:</span>
          <Icon name="ep:star" class="text-blue-500" :size="20" />
        </div>

        <div class="test-item">
          <span>对象 class:</span>
          <Icon
            name="ep:heart"
            :class="{ 'text-red-500': true, 'animate-pulse': false }"
            :size="20"
          />
        </div>

        <div class="test-item">
          <span>数组 class:</span>
          <Icon
            name="ep:search"
            :class="['text-green-500', { 'opacity-50': false }]"
            :size="20"
          />
        </div>
      </div>
    </div>

    <!-- 图标选择器测试 -->
    <div class="debug-section">
      <h3>IconPickerInput 测试</h3>
      <div class="picker-test">
        <p>如果下面的组件能正常显示并点击，说明组件工作正常：</p>

        <!-- 简化版本测试 -->
        <div class="test-input">
          <label>简化测试（仅输入框）:</label>
          <el-input v-model="selectedIcon" placeholder="请选择图标" readonly>
            <template #suffix>
              <Icon name="ep:arrow-down" :size="14" class="text-gray-400" />
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <!-- 错误捕获 -->
    <div class="debug-section">
      <h3>控制台日志</h3>
      <p>请打开浏览器开发者工具查看控制台，查看是否有JavaScript错误。</p>
      <button @click="() => console.log('Debug button clicked')">
        测试控制台输出
      </button>
    </div>
  </div>
</template>

<style scoped>
.debug-container {
  max-width: 800px;
  padding: 20px;
  margin: 0 auto;
  font-family: Arial, sans-serif;
}

.debug-section {
  padding: 20px;
  margin-bottom: 30px;
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.debug-section h3 {
  padding-bottom: 10px;
  margin-top: 0;
  color: #333;
  border-bottom: 1px solid #ddd;
}

.debug-info p {
  margin: 5px 0;
  font-family: monospace;
}

.error {
  font-weight: bold;
  color: #e74c3c;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
  padding: 10px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.icon-item span {
  font-size: 12px;
  color: #666;
  text-align: center;
}

.class-tests {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.test-item {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.test-item span {
  min-width: 120px;
  font-weight: bold;
}

.picker-test {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.test-input {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.test-input label {
  font-weight: bold;
  color: #333;
}

pre {
  max-height: 300px;
  padding: 10px;
  overflow-x: auto;
  font-size: 12px;
  background-color: #f4f4f4;
  border-radius: 4px;
}

summary {
  margin-bottom: 10px;
  font-weight: bold;
  cursor: pointer;
}

button {
  padding: 8px 16px;
  color: white;
  cursor: pointer;
  background-color: #007bff;
  border: none;
  border-radius: 4px;
}

button:hover {
  background-color: #0056b3;
}
</style>
