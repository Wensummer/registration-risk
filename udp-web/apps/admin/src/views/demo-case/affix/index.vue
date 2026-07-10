<script setup lang="ts">
import { ref } from 'vue';

const currentTab = ref('1');
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Affix 固钉
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        将页面元素固定在指定可视区域
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))]">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        固钉默认固定在页面顶部
      </p>
      <div class="relative h-300 border border-dashed border-gray-300 bg-gray-50">
        <el-affix :offset="20">
          <el-button type="primary">固定位置</el-button>
        </el-affix>
      </div>
    </div>

    <!-- 区域2：指定容器 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-2 text-base font-medium text-[hsl(var(--foreground))]">
        指定容器
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        创建固钉时指定容器元素，将固定在容器顶部
      </p>
      <div class="relative max-h-300 overflow-auto border border-dashed border-blue-300 bg-blue-50 p-4">
        <el-affix target=".affix-container" :offset="0">
          <el-button type="primary">固定顶部位置</el-button>
        </el-affix>
        <div class="affix-container mt-16 space-y-4">
          <div class="h-20 bg-white p-4 rounded">容器内容 1</div>
          <div class="h-20 bg-white p-4 rounded">容器内容 2</div>
          <div class="h-20 bg-white p-4 rounded">容器内容 3</div>
          <div class="h-20 bg-white p-4 rounded">容器内容 4</div>
          <div class="h-20 bg-white p-4 rounded">容器内容 5</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.h-300 {
  height: 300px;
}

.max-h-300 {
  max-height: 300px;
}

.mt-16 {
  margin-top: 4rem;
}
</style>
