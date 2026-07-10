<script setup lang="ts">
import { ref } from 'vue';
import { UdpScrollbar } from '@udp/ui';

// 垂直滚动数据
const verticalItems = ref(Array.from({ length: 15 }, (_, i) => i + 1));

// 横向滚动数据
const horizontalItems = ref(Array.from({ length: 20 }, (_, i) => i + 1));
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Scrollbar 滚动条 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        用于控制页面或容器内容的滚动
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-background rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 UdpScrollbar 组件包裹内容，设置高度实现垂直滚动
      </p>
      <UdpScrollbar height="200px">
        <div class="bg-primary-50 p-2">
          <div v-for="item in verticalItems" :key="item" class="p-3 m-2 bg-background rounded text-center text-sm text-[hsl(var(--foreground))]">
            列表项 {{ item }}
          </div>
        </div>
      </UdpScrollbar>
    </div>

    <!-- 区域2：横向滚动 -->
    <div class="bg-background rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        横向滚动
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        当容器宽度小于内容宽度时，实现水平方向的滚动效果
      </p>
      <div class="w-[600px]">
        <UdpScrollbar>
          <div class="bg-red-50 py-4 px-2 w-fit flex gap-3">
            <div v-for="item in horizontalItems" :key="item" class="inline-flex items-center justify-center w-[60px] h-[40px] bg-background rounded text-sm text-[hsl(var(--foreground))]">
              {{ item }}
            </div>
          </div>
        </UdpScrollbar>
      </div>
    </div>

    <!-- 区域4：最大高度 -->
    <div class="bg-background rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        最大高度
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 max-height 设置最大高度，内容较少时自动收缩
      </p>
      <UdpScrollbar max-height="200px">
        <div class="bg-primary-50 p-2">
          <div v-for="item in 10" :key="item" class="p-3 m-2 bg-background rounded text-center text-sm text-[hsl(var(--foreground))]">
            内容项 {{ item }}
          </div>
        </div>
      </UdpScrollbar>
    </div>

    <!-- 区域5：使用说明 -->
    <div class="bg-background rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        使用说明
      </h3>
      <div class="text-sm text-[hsl(var(--foreground-regular))] space-y-2">
        <p>• 使用 <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">&lt;UdpScrollbar&gt;</code> 组件包裹需要滚动的内容</p>
        <p>• 垂直滚动：设置 <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">height</code> 或 <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">max-height</code> 属性</p>
        <p>• 横向滚动：内容宽度超过容器宽度时自动显示</p>
        <p>• 可通过 <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">always</code> 属性控制滚动条始终显示</p>
        <p>• 支持暗色模式，自动适配主题样式</p>
      </div>
    </div>
  </div>
</template>
