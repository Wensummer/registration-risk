<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Loading } from '@element-plus/icons-vue';

// 图片列表
const images = ref([
  'https://picsum.photos/400/300?random=1',
  'https://picsum.photos/400/300?random=2',
  'https://picsum.photos/400/300?random=3',
  'https://picsum.photos/400/300?random=4',
  'https://picsum.photos/400/300?random=5',
  'https://picsum.photos/400/300?random=6'
]);

// 预览图片列表
const previewList = ref([
  'https://picsum.photos/800/600?random=1',
  'https://picsum.photos/800/600?random=2',
  'https://picsum.photos/800/600?random=3',
  'https://picsum.photos/800/600?random=4'
]);

const previewIndex = ref(0);

// 错误图片（用于演示错误处理）
const errorImageUrl = ref('https://invalid-url-that-will-fail.com/image.jpg');

// 加载状态
const loading = ref(true);

// 预览事件
const handlePreview: any = (index: number) => {
  previewIndex.value = index;
};

// 加载完成
const handleLoad = () => {
  loading.value = false;
  ElMessage.success('图片加载完成');
};

// 加载错误
const handleError = () => {
  ElMessage.error('图片加载失败');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        图片组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的图片组件，展示基础图片、懒加载、占位符、预览、错误处理等功能
      </p>
    </div>

    <!-- 区域1：基础图片 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础图片
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-image
          src="https://picsum.photos/300/200?random=101"
          fit="cover"
          class="rounded-lg"
          style="width: 300px; height: 200px"
        />
        <el-image
          src="https://picsum.photos/200/300?random=102"
          fit="contain"
          class="rounded-lg border"
          style="width: 200px; height: 300px"
        />
        <el-image
          src="https://picsum.photos/250/250?random=103"
          fit="fill"
          class="rounded-lg"
          style="width: 250px; height: 250px"
        />
      </div>
    </div>

    <!-- 区域2：不同填充方式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        填充方式 (fit)
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <div class="text-center">
          <el-image
            src="https://picsum.photos/200/300?random=201"
            fit="fill"
            class="rounded-lg border"
            style="width: 200px; height: 200px"
          />
          <p class="mt-2 text-sm text-gray-600">fill</p>
        </div>
        <div class="text-center">
          <el-image
            src="https://picsum.photos/200/300?random=202"
            fit="contain"
            class="rounded-lg border"
            style="width: 200px; height: 200px"
          />
          <p class="mt-2 text-sm text-gray-600">contain</p>
        </div>
        <div class="text-center">
          <el-image
            src="https://picsum.photos/200/300?random=203"
            fit="cover"
            class="rounded-lg border"
            style="width: 200px; height: 200px"
          />
          <p class="mt-2 text-sm text-gray-600">cover</p>
        </div>
        <div class="text-center">
          <el-image
            src="https://picsum.photos/200/300?random=204"
            fit="none"
            class="rounded-lg border"
            style="width: 200px; height: 200px"
          />
          <p class="mt-2 text-sm text-gray-600">none</p>
        </div>
        <div class="text-center">
          <el-image
            src="https://picsum.photos/200/300?random=205"
            fit="scale-down"
            class="rounded-lg border"
            style="width: 200px; height: 200px"
          />
          <p class="mt-2 text-sm text-gray-600">scale-down</p>
        </div>
      </div>
    </div>

    <!-- 区域3：懒加载 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        懒加载
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-image
          v-for="(src, index) in images"
          :key="index"
          :src="src"
          :lazy="true"
          fit="cover"
          class="rounded-lg shadow"
          style="width: 200px; height: 150px"
        >
          <template #placeholder>
            <div class="w-full h-full flex items-center justify-center bg-gray-100">
              <span class="text-gray-400">加载中...</span>
            </div>
          </template>
        </el-image>
      </div>
    </div>

    <!-- 区域4：图片预览 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图片预览 (点击图片查看大图)
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-image
          v-for="(src, index) in previewList"
          :key="index"
          :src="src"
          :preview-src-list="previewList"
          :initial-index="index"
          fit="cover"
          class="rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"
          style="width: 180px; height: 120px"
        />
      </div>
    </div>

    <!-- 区域5：占位符和加载状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        占位符和加载状态
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-image
          src="https://picsum.photos/200/200?random=301"
          fit="cover"
          class="rounded-lg"
          style="width: 200px; height: 200px"
        >
          <template #placeholder>
            <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
              <div class="text-center">
                <div class="text-4xl mb-2">⏳</div>
                <span class="text-gray-600">图片加载中...</span>
              </div>
            </div>
          </template>
          <template #error>
            <div class="w-full h-full flex items-center justify-center bg-red-50">
              <div class="text-center">
                <div class="text-4xl mb-2">❌</div>
                <span class="text-red-600">加载失败</span>
              </div>
            </div>
          </template>
        </el-image>

        <el-image
          src="https://picsum.photos/200/200?random=302"
          fit="cover"
          class="rounded-lg"
          style="width: 200px; height: 200px"
        >
          <template #placeholder>
            <div class="w-full h-full flex items-center justify-center bg-gray-200">
              <el-icon class="is-loading text-4xl text-blue-500">
                <Loading />
              </el-icon>
            </div>
          </template>
        </el-image>
      </div>
    </div>

    <!-- 区域6：圆角和边框 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        圆角和边框样式
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-image
          src="https://picsum.photos/200/200?random=401"
          fit="cover"
          class="rounded-none"
          style="width: 200px; height: 200px"
        />
        <el-image
          src="https://picsum.photos/200/200?random=402"
          fit="cover"
          class="rounded-lg"
          style="width: 200px; height: 200px"
        />
        <el-image
          src="https://picsum.photos/200/200?random=403"
          fit="cover"
          class="rounded-full"
          style="width: 200px; height: 200px"
        />
        <el-image
          src="https://picsum.photos/200/200?random=404"
          fit="cover"
          class="rounded-3xl shadow-2xl border-4 border-blue-500"
          style="width: 200px; height: 200px"
        />
      </div>
    </div>

    <!-- 区域7：加载事件 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        加载事件
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-image
          src="https://picsum.photos/300/200?random=501"
          fit="cover"
          class="rounded-lg shadow"
          style="width: 300px; height: 200px"
          @load="handleLoad"
          @error="handleError"
        />
      </div>
      <p class="mt-4 text-sm text-gray-600">打开控制台查看加载事件日志，加载成功会显示提示消息</p>
    </div>
  </div>
</template>
