<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Container 布局容器
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        用于布局的容器组件，方便快速搭建页面的基本结构
      </p>
    </div>

    <!-- 区域1：Header + Main -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Header + Main 布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
          Header
        </div>
        <div class="bg-primary-50 p-12 text-center text-sm text-[hsl(var(--foreground))]">
          Main
        </div>
      </div>
    </div>

    <!-- 区域2：Header + Main + Footer -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Header + Main + Footer 布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
          Header
        </div>
        <div class="bg-primary-50 p-12 text-center text-sm text-[hsl(var(--foreground))]">
          Main
        </div>
        <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
          Footer
        </div>
      </div>
    </div>

    <!-- 区域3：Aside + Main + Aside（三栏布局） -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Aside + Main + Aside 三栏布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="flex">
          <div class="bg-primary-100 p-16 text-center text-sm text-[hsl(var(--foreground))] font-medium w-[20%]">
            Aside
          </div>
          <div class="bg-primary-50 p-16 text-center text-sm text-[hsl(var(--foreground))] flex-1">
            Main
          </div>
          <div class="bg-primary-100 p-16 text-center text-sm text-[hsl(var(--foreground))] font-medium w-[20%]">
            Aside
          </div>
        </div>
      </div>
    </div>

    <!-- 区域4：Header + Aside + Main（布局） -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Header + Aside + Main 两栏布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="w-full">
          <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
            Header
          </div>
          <div class="flex">
            <div class="bg-primary-100 p-16 text-center text-sm text-[hsl(var(--foreground))] font-medium w-[20%]">
              Aside
            </div>
            <div class="bg-primary-50 p-16 text-center text-sm text-[hsl(var(--foreground))] flex-[2]">
              Main
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域5：Header + Aside + Main + Footer（布局） -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Header + Aside + Main + Footer 布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="w-full">
          <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
            Header
          </div>
          <div class="flex">
            <div class="w-[20%] bg-primary-100 p-14 text-center text-sm text-[hsl(var(--foreground))] font-medium">
              Aside
            </div>
            <div class="flex-1">
              <div class="bg-primary-50 p-10 text-center text-sm text-[hsl(var(--foreground))] flex-[2]">
                Main
              </div>
              <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
                Footer
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域6：Aside + Header + Main（两栏布局） -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Header + Aside + Main 两栏布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="flex">
          <div class="bg-primary-100 p-16 text-center text-sm text-[hsl(var(--foreground))] font-medium w-[20%]">
            Aside
          </div>
          <div class="flex-1 flex flex-col">
            <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
              Header
            </div>
            <div class="bg-primary-50 p-12 text-center text-sm text-[hsl(var(--foreground))] flex-1">
              Main
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域7：Header + Aside + Main + Footer（完整布局） -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        Aside + Header + Main + Footer 完整布局
      </h3>
      <div
        class="bg-primary-50 rounded-md overflow-hidden cursor-pointer transition-all hover:shadow-md"
      >
        <div class="w-full flex">
          <div class="bg-primary-100 p-16 text-center text-sm text-[hsl(var(--foreground))] font-medium w-[20%]">
            Aside
          </div>
          <div class="flex flex-col flex-1">
            <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
              Header
            </div>
            <div class="bg-primary-50 p-10 text-center text-sm text-[hsl(var(--foreground))] flex-[2]">
              Main
            </div>
            <div class="bg-primary-200 p-3 text-center text-sm text-[hsl(var(--foreground))] font-medium">
              Footer
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域8：响应式布局说明 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        布局说明
      </h3>
      <div class="text-sm text-[hsl(var(--foreground-regular))] space-y-2">
        <p>• <strong>Header</strong>：页面头部区域，通常用于放置导航栏、标题等内容</p>
        <p>• <strong>Main</strong>：主体内容区域，占据页面主要空间</p>
        <p>• <strong>Aside</strong>：侧边栏区域，通常用于放置菜单、辅助信息等</p>
        <p>• <strong>Footer</strong>：页面底部区域，通常用于放置版权信息、友情链接等</p>
      </div>
    </div>
  </div>
</template>
