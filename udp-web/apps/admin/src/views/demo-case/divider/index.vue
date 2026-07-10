<script setup lang="ts">
import { UdpDivider } from '@udp/ui';
import { Document } from '@element-plus/icons-vue';
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Divider 分割线 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        区隔内容的分割线
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">对不同章节的文本段落进行分割。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider />
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域2：设置文案 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        设置文案
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以在分割线上添加文本。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider>少年时</UdpDivider>
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域3：不同的位置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        不同的位置
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以设置文案在分割线的不同位置。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider content-position="left">少年时</UdpDivider>
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
        <UdpDivider content-position="right">时光荏苒</UdpDivider>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
      </div>
    </div>

    <!-- 区域4：虚线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        虚线
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用虚线。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider border-style="dashed" />
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域5：点线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        点线
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用点线样式。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider border-style="dotted" />
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域6：带有文字的虚线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        带有文字的虚线
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以在虚线中间添加文字。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider border-style="dashed">少年时</UdpDivider>
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域7：垂直分割线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        垂直分割线
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用垂直分割线。</p>
      <div>
        <span>雨纷纷</span>
        <UdpDivider direction="vertical" />
        <span>旧故里</span>
        <UdpDivider direction="vertical" />
        <span>草木深</span>
      </div>
    </div>

    <!-- 区域8：带图标的分割线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        带图标的分割线
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以在分割线中添加图标。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider border-style="dashed">
          <UdpIcon><Document /></UdpIcon>
        </UdpDivider>
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域9：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        自定义内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以在分割线中添加自定义内容。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider>
          <span class="text-gray-500">
            <UdpIcon class="mr-1"><Document /></UdpIcon>
            我的文档
          </span>
        </UdpDivider>
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>

    <!-- 区域10：不同方向的分割线组合 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        不同方向的分割线组合
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以组合使用水平和垂直分割线。</p>
      <div>
        <div class="flex items-center gap-2 mb-4">
          <span>雨纷纷</span>
          <UdpDivider direction="vertical" />
          <span>旧故里</span>
          <UdpDivider direction="vertical" />
          <span>草木深</span>
        </div>
        <UdpDivider>分割线</UdpDivider>
        <div class="flex items-center gap-2 mt-4">
          <span>雨纷纷</span>
          <UdpDivider direction="vertical" border-style="dashed" />
          <span>旧故里</span>
          <UdpDivider direction="vertical" border-style="dashed" />
          <span>草木深</span>
        </div>
      </div>
    </div>

    <!-- 区域11：自定义样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        自定义样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过自定义 CSS 来改变分割线的样式。</p>
      <div>
        <span>青春是一个短暂的美梦，当你醒来时，它早已消失无踪</span>
        <UdpDivider class="custom-divider">少年时</UdpDivider>
        <span>少量的邪恶足以抵消全部高贵的品质，害得人声名狼藉</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.custom-divider .udp-divider__text) {
  font-weight: bold;
  color: #2270EF;
  background-color: #f0f9ff;
}
</style>
