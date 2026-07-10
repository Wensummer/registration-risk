<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Loading } from '@element-plus/icons-vue';

// 基础无限滚动
const count = ref(0);
const dataList = ref<Array<{ id: number; value: string }>>([]);
const noData = ref(false);
const loading = ref(false);

const loadBasic = () => {
  if (loading.value || noData.value) return;
  loading.value = true;
  setTimeout(() => {
    const start = count.value;
    const end = start + 10;
    for (let i = start; i < end; i++) {
      dataList.value.push({
        id: i,
        value: `项目 ${i + 1}`
      });
    }
    count.value = end;
    loading.value = false;
    if (count.value >= 50) {
      noData.value = true;
      ElMessage.info('已加载全部数据');
    }
  }, 1000);
};

// 禁用状态
const disabledData = ref<Array<{ id: number; value: string }>>(
  Array.from({ length: 10 }, (_, i) => ({ id: i, value: `禁用滚动示例 ${i + 1}` }))
);
const disabled = ref(true);

// 错误处理
const errorData = ref<Array<{ id: number; value: string }>>([]);
const errorCount = ref(0);
const hasError = ref(false);

const loadWithError = () => {
  if (hasError.value) return;
  setTimeout(() => {
    if (errorCount.value === 0) {
      // 第一次加载成功
      for (let i = 0; i < 5; i++) {
        errorData.value.push({ id: i, value: `数据项 ${i + 1}` });
      }
      errorCount.value = 5;
    } else if (errorCount.value === 5) {
      // 模拟错误
      hasError.value = true;
      ElMessage.error('加载失败，请刷新页面重试');
    }
  }, 1000);
};

// 自定义加载提示
const customData = ref<Array<{ id: number; value: string }>>([]);
const customCount = ref(0);
const customLoading = ref(false);

const loadCustom = () => {
  if (customLoading.value) return;
  customLoading.value = true;
  setTimeout(() => {
    const start = customCount.value;
    const end = start + 5;
    for (let i = start; i < end; i++) {
      customData.value.push({
        id: i,
        value: `自定义加载 ${i + 1}`
      });
    }
    customCount.value = end;
    customLoading.value = false;
  }, 1500);
};

// 重置函数
const resetBasic = () => {
  count.value = 0;
  dataList.value = [];
  noData.value = false;
  loading.value = false;
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        无限滚动组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的无限滚动组件，滚动到底部自动加载更多数据
      </p>
    </div>

    <!-- 区域1：基础无限滚动 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="m-0 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
          基础无限滚动
        </h3>
        <ElButton size="small" @click="resetBasic">重置</ElButton>
      </div>
      <div class="border rounded-lg p-4" style="height: 400px; overflow: auto">
        <ul v-infinite-scroll="loadBasic" :infinite-scroll-disabled="noData" class="list-none p-0 m-0">
          <li
            v-for="item in dataList"
            :key="item.id"
            class="p-3 mb-2 bg-gray-50 rounded border hover:bg-blue-50 transition-colors"
          >
            {{ item.value }}
          </li>
          <li v-if="loading" class="p-3 text-center text-gray-500">
            <el-icon class="is-loading"><Loading /></el-icon>
            加载中...
          </li>
          <li v-if="noData" class="p-3 text-center text-gray-500">
            没有更多数据了
          </li>
        </ul>
      </div>
    </div>

    <!-- 区域2：禁用滚动 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <div class="flex justify-between items-center mb-4">
        <h3 class="m-0 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
          禁用状态
        </h3>
        <el-switch v-model="disabled" active-text="启用" inactive-text="禁用" />
      </div>
      <div class="border rounded-lg p-4" style="height: 300px; overflow: auto">
        <ul
          v-infinite-scroll="() => {}"
          :infinite-scroll-disabled="disabled"
          class="list-none p-0 m-0"
        >
          <li
            v-for="item in disabledData"
            :key="item.id"
            class="p-3 mb-2 bg-gray-50 rounded border"
          >
            {{ item.value }}
          </li>
          <li v-if="disabled" class="p-3 text-center text-gray-500">
            无限滚动已禁用
          </li>
        </ul>
      </div>
    </div>

    <!-- 区域3：自定义加载距离 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义加载距离
      </h3>
      <div class="flex gap-4">
        <div class="flex-1 border rounded-lg p-4" style="height: 300px; overflow: auto">
          <p class="text-sm text-gray-600 mb-3">距离底部 10px 时触发加载</p>
          <ul
            v-infinite-scroll="loadCustom"
            :infinite-scroll-distance="10"
            class="list-none p-0 m-0"
          >
            <li
              v-for="item in customData"
              :key="item.id"
              class="p-3 mb-2 bg-blue-50 rounded border border-blue-200"
            >
              {{ item.value }}
            </li>
            <li v-if="customLoading" class="p-3 text-center text-blue-600">
              <el-icon class="is-loading"><Loading /></el-icon>
              正在加载...
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 区域4：卡片列表 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        卡片列表样式
      </h3>
      <div class="border rounded-lg p-4" style="height: 400px; overflow: auto">
        <div v-infinite-scroll="loadCustom" class="grid grid-cols-3 gap-4">
          <div
            v-for="item in customData"
            :key="item.id"
            class="p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 hover:shadow-lg transition-shadow"
          >
            <div class="text-2xl mb-2">📦</div>
            <div class="font-medium text-gray-800">{{ item.value }}</div>
            <div class="text-xs text-gray-500 mt-1">ID: {{ item.id }}</div>
          </div>
          <div v-if="customLoading" class="col-span-3 text-center py-4 text-purple-600">
            <el-icon class="is-loading text-2xl"><Loading /></el-icon>
            <span class="ml-2">加载中...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域5：带延迟加载 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带延迟加载 (500ms)
      </h3>
      <div class="border rounded-lg p-4" style="height: 300px; overflow: auto">
        <ul
          v-infinite-scroll="loadCustom"
          :infinite-scroll-delay="500"
          class="list-none p-0 m-0"
        >
          <li
            v-for="item in customData"
            :key="item.id"
            class="p-3 mb-2 bg-green-50 rounded border border-green-200"
          >
            {{ item.value }}
          </li>
          <li v-if="customLoading" class="p-3 text-center text-green-600">
            延迟加载中...
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
