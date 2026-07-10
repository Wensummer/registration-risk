<script setup lang="ts">
import { ref } from 'vue';

// 基础轮播
const activeIndex = ref(0);
const images = ref([
  'https://picsum.photos/800/400?random=1',
  'https://picsum.photos/800/400?random=2',
  'https://picsum.photos/800/400?random=3'
]);

// 指示器位置
const indicatorPositions = ['outside', 'none', 'inside'] as const;

// 轮播方向
const directions = ['horizontal', 'vertical'] as const;

// 自动切换
const autoplay = ref(true);

// 循环
const loop = ref(true);

// 切换事件
const handleChange = (index: number) => {
  console.log('切换到:', index);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        走马灯组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的走马灯组件，展示基础轮播、指示器位置、切换方向等功能
      </p>
    </div>

    <!-- 区域1：基础轮播 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础轮播
      </h3>
      <el-carousel v-model:active-index="activeIndex" height="300px" class="w-full" @change="handleChange">
        <el-carousel-item v-for="(img, index) in images" :key="index">
          <img :src="img" class="w-full h-full object-cover rounded-lg" alt="carousel" />
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 区域2：指示器位置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        指示器位置
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-80 flex-shrink-0">
          <p class="text-sm mb-2">外部指示器</p>
          <el-carousel indicator-position="outside" height="200px" class="w-full">
            <el-carousel-item v-for="i in 3" :key="i">
              <div class="w-full h-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center">
                <span class="text-white text-2xl font-bold">{{ i }}</span>
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>
        <div class="w-80 flex-shrink-0">
          <p class="text-sm mb-2">无指示器</p>
          <el-carousel indicator-position="none" height="200px" class="w-full">
            <el-carousel-item v-for="i in 3" :key="i">
              <div class="w-full h-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center">
                <span class="text-white text-2xl font-bold">{{ i }}</span>
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>
        <div class="w-80 flex-shrink-0">
          <p class="text-sm mb-2">内部指示器</p>
          <el-carousel indicator-position="inside" height="200px" class="w-full">
            <el-carousel-item v-for="i in 3" :key="i">
              <div class="w-full h-full bg-gradient-to-r from-purple-400 to-purple-600 flex items-center justify-center">
                <span class="text-white text-2xl font-bold">{{ i }}</span>
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>
      </div>
    </div>

    <!-- 区域3：垂直方向 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        垂直方向
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="w-full flex-shrink-0">
          <el-carousel direction="vertical" height="320px" class="w-full">
            <el-carousel-item v-for="i in 3" :key="i">
              <div class="w-full h-full bg-gradient-to-b from-orange-400 to-red-500 flex items-center justify-center">
                <span class="text-white text-2xl font-bold">{{ i }}</span>
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>
      </div>
    </div>

    <!-- 区域4：自定义切换箭头 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义切换箭头
      </h3>
      <el-carousel height="200px" :autoplay="false" arrow="always" class="w-full">
        <template #prev="{ onClick }">
          <button @click="onClick" class="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg">
            ←
          </button>
        </template>
        <template #next="{ onClick }">
          <button @click="onClick" class="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg">
            →
          </button>
        </template>
        <el-carousel-item v-for="i in 3" :key="i">
          <div class="w-full h-full bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center">
            <span class="text-white text-2xl font-bold">{{ i }}</span>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 区域5：卡片模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        卡片模式
      </h3>
      <el-carousel :interval="4000" type="card" height="200px" class="w-full">
        <el-carousel-item v-for="i in 6" :key="i">
          <div class="w-full h-full bg-gradient-to-br from-pink-400 to-purple-600 flex items-center justify-center rounded-lg">
            <span class="text-white text-3xl font-bold">{{ i }}</span>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>
  </div>
</template>
