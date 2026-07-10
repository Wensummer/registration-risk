<script setup lang="ts">
import { ref } from 'vue';

// 加载状态
const loading = ref(true);

const toggleLoading = () => {
  loading.value = !loading.value;
};

// 模拟数据加载
const cardLoading = ref(true);

// 列表骨架屏
const listLoading = ref(true);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Skeleton 骨架屏
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        在页面内容加载过程中，展示占位图形，提升用户体验
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        基础的骨架屏展示
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">默认</h4>
          <ElSkeleton :rows="5" animated />
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">动态效果</h4>
          <ElSkeleton :rows="5" animated :loading="loading" />
        </div>
      </div>
      <div class="mt-4">
        <ElButton @click="toggleLoading">
          {{ loading ? '停止' : '开始' }}加载
        </ElButton>
      </div>
    </div>

    <!-- 区域2：更多参数 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        更多参数
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        自定义骨架屏的行数、段落间距、宽度等
      </p>
      <div class="space-y-4">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">3 行</h4>
          <ElSkeleton :rows="3" animated />
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">带动画</h4>
          <ElSkeleton :rows="4" animated :throttle="500" />
        </div>
      </div>
    </div>

    <!-- 区域3：骨架屏配合按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        骨架屏配合按钮
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        加载完成后显示实际内容
      </p>
      <ElSkeleton :loading="cardLoading" animated>
        <template #template>
          <ElSkeletonItem variant="image" style="width: 240px; height: 160px" />
          <div class="mt-4 space-y-2">
            <ElSkeletonItem variant="h3" style="width: 50%" />
            <ElSkeletonItem variant="text" />
            <ElSkeletonItem variant="text" style="width: 70%" />
          </div>
        </template>
        <template #default>
          <div class="flex gap-6">
            <img
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
              alt="示例图片"
              class="w-60 h-40 object-cover rounded"
            />
            <div>
              <h4 class="m-0 mb-2 text-lg font-semibold">翼构统一开发平台</h4>
              <p class="m-0 text-sm text-gray-600">
                这是一个统一的前端开发平台，提供完整的开发工具链和组件库。
              </p>
              <div class="mt-3">
                <ElButton type="primary" size="small">查看详情</ElButton>
                <ElButton size="small" @click="cardLoading = true">重新加载</ElButton>
              </div>
            </div>
          </div>
        </template>
      </ElSkeleton>
    </div>

    <!-- 区域4：不同骨架屏变体 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同骨架屏变体
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用不同的骨架屏变体
      </p>
      <div class="space-y-4">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">文本</h4>
          <ElSkeleton animated>
            <template #template>
              <ElSkeletonItem variant="text" style="width: 100%" />
              <ElSkeletonItem variant="text" style="width: 80%" />
              <ElSkeletonItem variant="text" style="width: 60%" />
            </template>
          </ElSkeleton>
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">标题</h4>
          <ElSkeleton animated>
            <template #template>
              <ElSkeletonItem variant="h1" style="width: 40%" />
              <ElSkeletonItem variant="p" style="width: 100%; margin-top: 10px" />
              <ElSkeletonItem variant="p" style="width: 70%" />
            </template>
          </ElSkeleton>
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">图片</h4>
          <ElSkeleton animated>
            <template #template>
              <ElSkeletonItem variant="image" style="width: 200px; height: 150px" />
            </template>
          </ElSkeleton>
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">按钮</h4>
          <ElSkeleton animated>
            <template #template>
              <ElSkeletonItem variant="button" style="width: 100px; height: 32px" />
              <ElSkeletonItem variant="button" style="width: 100px; height: 32px; margin-left: 10px" />
            </template>
          </ElSkeleton>
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">输入框</h4>
          <ElSkeleton animated>
            <template #template>
              <ElSkeletonItem variant="text" style="width: 100px" />
              <ElSkeletonItem variant="rect" style="width: 300px; height: 32px; margin-top: 10px" />
            </template>
          </ElSkeleton>
        </div>
      </div>
    </div>

    <!-- 区域5：列表骨架屏 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        列表骨架屏
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        列表页面加载时的骨架屏
      </p>
      <ElSkeleton :loading="listLoading" animated :count="3">
        <template #template>
          <div v-for="i in 3" :key="i" class="flex gap-4 mb-4">
            <ElSkeletonItem variant="circle" style="width: 50px; height: 50px" />
            <div class="flex-1">
              <ElSkeletonItem variant="h3" style="width: 30%" />
              <ElSkeletonItem variant="text" style="width: 80%; margin-top: 8px" />
              <ElSkeletonItem variant="text" style="width: 60%; margin-top: 8px" />
            </div>
          </div>
        </template>
        <template #default>
          <div v-for="i in 3" :key="i" class="flex gap-4 mb-4 pb-4 border-b">
            <ElAvatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
            <div class="flex-1">
              <h4 class="m-0 mb-1 font-semibold">用户 {{ i }}</h4>
              <p class="m-0 text-sm text-gray-600">这是用户的简介信息，描述了用户的基本情况。</p>
              <p class="m-0 text-xs text-gray-400 mt-1">2024-01-{{ 10 + i }}</p>
            </div>
          </div>
          <ElButton size="small" @click="listLoading = true">重新加载</ElButton>
        </template>
      </ElSkeleton>
    </div>
  </div>
</template>
