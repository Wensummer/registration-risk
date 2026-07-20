<script setup lang="ts">
// 字体家族数据
const fontFamilies = [
  {
    name: 'Mac 系统字体',
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
    example: '统一开发平台',
    description: 'Mac OS 默认字体组合'
  },
  {
    name: 'Windows 系统字体',
    family: '"Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial',
    example: '统一开发平台',
    description: 'Windows 默认字体组合'
  }
];

// 字重数据
const fontWeights = [
  { weight: 300, name: 'Light', label: '细体' },
  { weight: 400, name: 'Regular', label: '常规' },
  { weight: 500, name: 'Medium', label: '中等' },
  { weight: 600, name: 'Semibold', label: '半粗' },
  { weight: 700, name: 'Bold', label: '粗体' }
];

// 字体颜色
const fontColors = [
  { name: '主要文字', color: 'var(--el-text-color-primary)', class: 'text-[hsl(var(--foreground))]' },
  { name: '常规文字', color: 'var(--el-text-color-regular)', class: 'text-[hsl(var(--foreground-regular))]' },
  { name: '次要文字', color: 'var(--el-text-color-secondary)', class: 'text-[hsl(var(--foreground-tertiary))]' },
  { name: '占位文字', color: 'var(--el-text-color-placeholder)', class: 'text-[hsl(var(--foreground-placeholder))]' },
  { name: '禁用文字', color: 'var(--el-text-color-disabled)', class: 'text-disabled' }
];

// 字号数据
const fontSizes = [
  { size: '12px', label: '小字号', class: 'text-xs' },
  { size: '14px', label: '正文', class: 'text-sm' },
  { size: '16px', label: '小标题', class: 'text-base' },
  { size: '18px', label: '标题', class: 'text-lg' },
  { size: '20px', label: '大标题', class: 'text-xl' },
  { size: '24px', label: '主标题', class: 'text-2xl' }
];

// 行高数据
const lineHeights = [
  { height: '1.5', label: '紧凑行高' },
  { height: '1.75', label: '标准行高' },
  { height: '2', label: '宽松行高' }
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Typography 字体
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        统一的字体排版规范
      </p>
    </div>

    <!-- 区域1：字体家族 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        字体家族
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        不同操作系统使用的默认字体组合
      </p>
      <div class="grid grid-cols-2 gap-4">
        <div
          v-for="font in fontFamilies"
          :key="font.name"
          class="border border-[var(--el-color-border)] rounded-md p-4"
        >
          <div class="text-sm font-medium text-[hsl(var(--foreground))] mb-2">{{ font.name }}</div>
          <div class="text-lg mb-2" :style="{ fontFamily: font.family }">{{ font.example }}</div>
          <div class="text-xs text-[hsl(var(--foreground-regular))]">{{ font.description }}</div>
        </div>
      </div>
    </div>

    <!-- 区域2：字重 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        字重
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        不同字重的展示效果
      </p>
      <div class="space-y-3">
        <div
          v-for="weight in fontWeights"
          :key="weight.weight"
          class="flex items-center gap-4 p-3 bg-primary-50 rounded"
        >
          <div class="w-20 text-sm text-[hsl(var(--foreground-regular))]">{{ weight.weight }}</div>
          <div class="flex-1 text-base" :style="{ fontWeight: weight.weight }">
            {{ weight.label }} ({{ weight.name }})
          </div>
          <div class="text-sm text-[hsl(var(--foreground-regular))]">统一开发平台</div>
        </div>
      </div>
    </div>

    <!-- 区域3：字体颜色 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        字体颜色
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用语义化的颜色变量
      </p>
      <div class="space-y-2">
        <div
          v-for="color in fontColors"
          :key="color.name"
          class="flex items-center gap-4 p-3 bg-gray-50 rounded"
        >
          <div class="w-24 text-sm text-[hsl(var(--foreground-regular))]">{{ color.name }}</div>
          <div class="flex-1 text-base" :class="color.class">
            {{ color.name }}文字示例
          </div>
          <div class="text-xs text-[hsl(var(--foreground-regular))] font-mono">
            {{ color.color }}
          </div>
        </div>
      </div>
    </div>

    <!-- 区域4：字号 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        字号
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        常用的字号规范
      </p>
      <div class="space-y-3">
        <div
          v-for="size in fontSizes"
          :key="size.size"
          class="flex items-center gap-4 p-3 border-b border-gray-100 last:border-0"
        >
          <div class="w-16 text-sm text-[hsl(var(--foreground-regular))]">{{ size.size }}</div>
          <div class="flex-1" :class="size.class">
            {{ size.label }} - 统一开发平台
          </div>
        </div>
      </div>
    </div>

    <!-- 区域5：行高 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        行高
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        不同行高的展示效果
      </p>
      <div class="space-y-4 w-[500px]">
        <div
          v-for="height in lineHeights"
          :key="height.height"
          class="border border-[var(--el-color-border)] rounded-md p-4"
        >
          <div class="text-xs text-[hsl(var(--foreground-secondary))] mb-2">line-height: {{ height.height }} ({{ height.label }})</div>
          <div class="text-sm leading-[var(--line-height)]" :style="{ lineHeight: height.height }">
            这是一段示例文字，用于展示不同行高的视觉效果。行高决定了文本行之间的垂直间距，合适的行高可以提高文本的可读性。在现代网页设计中，通常会根据字号和内容类型选择合适的行高值。
          </div>
        </div>
      </div>
    </div>

    <!-- 区域6：综合示例 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        综合示例
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        字体规范的实际应用
      </p>
      <div class="border border-[var(--el-color-border)] rounded-md p-6">
        <h1 class="text-2xl font-semibold text-[hsl(var(--foreground))] mb-3">
          统一开发平台
        </h1>
        <p class="text-base text-[hsl(var(--foreground-secondary))] leading-relaxed mb-4">
          这是一个现代化的企业级开发平台，提供完整的组件库和设计规范，帮助开发者快速构建高质量的应用程序。
        </p>
        <div class="flex gap-4">
          <span class="text-sm text-[hsl(var(--foreground-tertiary))]">版本：v1.0.0</span>
          <span class="text-sm text-[hsl(var(--foreground-tertiary))]">更新时间：2025-07</span>
        </div>
      </div>
    </div>

    <!-- 区域7：使用说明 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        使用说明
      </h3>
      <div class="text-sm text-[hsl(var(--foreground-secondary))] space-y-2">
        <p>• 优先使用 Tailwind CSS 的字体工具类（text-sm, text-base 等）</p>
        <p>• 文字颜色使用语义化的 CSS 变量</p>
        <p>• 字体根据操作系统自动适配</p>
        <p>• 行高建议：正文 1.5-1.75，标题 1.2-1.4</p>
        <p>• 字重建议：正文 400-500，标题 600-700</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.text-disabled {
  color: var(--el-text-color-disabled);
  cursor: not-allowed;
}
</style>
