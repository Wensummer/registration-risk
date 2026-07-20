<script setup lang="ts">
import { ref } from 'vue';

const activeAnchor = ref('basic');
const horizontalActive = ref('basic');
const scrollActive = ref('section1');
const underlineActive = ref('basic');

const scrollTo = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Anchor 锚点
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        通过锚点，您可以快速跳转到当前页面上指定内容的位置
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        最简单的用法
      </p>
      <el-anchor :active="activeActive">
        <el-anchor-link href="#basic" title="基础用法" />
        <el-anchor-link href="#horizontal" title="水平模式" />
        <el-anchor-link href="#scroll" title="滚动容器" />
      </el-anchor>
    </div>

    <!-- 区域2：水平模式 -->
    <div id="horizontal" class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        水平模式
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        水平排列的锚点
      </p>
      <el-anchor :active="horizontalActive" direction="horizontal">
        <el-anchor-link href="#basic" title="基础用法" />
        <el-anchor-link href="#horizontal" title="水平模式" />
        <el-anchor-link href="#scroll" title="滚动容器" />
      </el-anchor>
    </div>

    <!-- 区域3：滚动容器 -->
    <div id="scroll" class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        滚动容器
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        自定义滚动区域，使用 scroll-into-view 可以设置容器内滚动
      </p>
      <div class="flex gap-4">
        <div class="flex-1 max-h-60 overflow-auto border border-dashed border-gray-300 bg-gray-50 p-4">
          <div id="section1" class="h-20 bg-white p-4 rounded mb-4">第一部分</div>
          <div id="section2" class="h-20 bg-white p-4 rounded mb-4">第二部分</div>
          <div id="section3" class="h-20 bg-white p-4 rounded mb-4">第三部分</div>
        </div>
        <el-anchor :active="scrollActive" :offset="20" class="w-40 bg-gray-100 p-4 rounded">
          <el-anchor-link href="#section1" title="第一部分" />
          <el-anchor-link href="#section2" title="第二部分" />
          <el-anchor-link href="#section3" title="第三部分" />
        </el-anchor>
      </div>
    </div>

    <!-- 区域4：下划线类型 -->
    <div id="underline" class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        下划线类型
      </h3>
      <el-anchor :active="underlineActive" type="underline">
        <el-anchor-link href="#basic" title="基础用法" />
        <el-anchor-link href="#horizontal" title="水平模式" />
        <el-anchor-link href="#scroll" title="滚动容器" />
      </el-anchor>
    </div>
  </div>
</template>
