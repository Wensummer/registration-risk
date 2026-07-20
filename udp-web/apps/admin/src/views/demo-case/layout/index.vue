<script setup lang="ts">
import { ref } from 'vue';

// 布局类型
const layoutTypes = [
  { name: '12列栅格', cols: 12, description: '标准12列栅格系统' },
  { name: '24列栅格', cols: 24, description: '精细24列栅格系统' }
];

// 栅格示例数据
const gridExamples = [
  { span: 24, label: '100%' },
  { span: 12, label: '50%' },
  { span: 8, label: '33.33%' },
  { span: 6, label: '25%' }
];

// 间距选项
const gutterOptions = [0, 8, 16, 24, 32];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Layout 布局
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        调整基础布局，2列布局，调整容器布局和栅格布局
      </p>
    </div>

    <!-- 区域1：基础栅格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        基础栅格
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 24 列栅格系统，创建响应式布局
      </p>
      <div class="space-y-3">
        <div class="grid grid-cols-24 gap-1">
          <div v-for="i in 24" :key="i" class="bg-primary-100 h-8 flex items-center justify-center text-xs text-[var(--el-color-primary)]">
            {{ i }}
          </div>
        </div>
        <div class="text-xs text-[hsl(var(--foreground-regular))]">
          24列栅格系统 - 每列宽度：4.166%
        </div>
      </div>
    </div>

    <!-- 区域2：栅格跨度 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        栅格跨度
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        通过 span 属性控制列宽度
      </p>
      <div class="space-y-3">
        <div v-for="item in gridExamples" :key="item.span" class="flex items-center gap-2">
          <div class="w-16 text-sm text-[hsl(var(--foreground-regular))]">{{ item.label }}</div>
          <div class="flex-1 grid grid-cols-24 gap-1">
            <div
              class="bg-primary-200 h-10 flex items-center justify-center text-sm text-[var(--el-color-primary)]"
              :style="{ gridColumn: `span ${item.span} / span ${item.span}` }"
            >
              {{ item.span }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域3：2列布局 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        2列布局
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        常用的两列布局组合
      </p>
      <div class="space-y-4">
        <!-- 8:16 -->
        <div class="border border-[var(--el-color-border)] rounded-md p-4">
          <div class="text-xs text-[hsl(var(--foreground-regular))] mb-2">8 : 16</div>
          <div class="grid grid-cols-24 gap-4">
            <div class="col-span-8 bg-primary-50 h-20 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              8列
            </div>
            <div class="col-span-16 bg-primary-100 h-20 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              16列
            </div>
          </div>
        </div>

        <!-- 12:12 -->
        <div class="border border-[var(--el-color-border)] rounded-md p-4">
          <div class="text-xs text-[hsl(var(--foreground-regular))] mb-2">12 : 12</div>
          <div class="grid grid-cols-24 gap-4">
            <div class="col-span-12 bg-primary-50 h-20 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              12列
            </div>
            <div class="col-span-12 bg-primary-100 h-20 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              12列
            </div>
          </div>
        </div>

        <!-- 16:8 -->
        <div class="border border-[var(--el-color-border)] rounded-md p-4">
          <div class="text-xs text-[hsl(var(--foreground-regular))] mb-2">16 : 8</div>
          <div class="grid grid-cols-24 gap-4">
            <div class="col-span-16 bg-primary-50 h-20 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              16列
            </div>
            <div class="col-span-8 bg-primary-100 h-20 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              8列
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域4：3列布局 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        3列布局
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        等宽三列布局
      </p>
      <div class="border border-[var(--el-color-border)] rounded-md p-4">
        <div class="grid grid-cols-24 gap-4">
          <div class="col-span-8 bg-primary-50 h-24 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
            8列
          </div>
          <div class="col-span-8 bg-primary-100 h-24 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
            8列
          </div>
          <div class="col-span-8 bg-primary-50 h-24 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
            8列
          </div>
        </div>
      </div>
    </div>

    <!-- 区域5：栅格间距 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        栅格间距
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        通过调整间距改变列之间的距离
      </p>
      <div class="space-y-4">
        <div v-for="gutter in gutterOptions" :key="gutter" class="border border-[var(--el-color-border)] rounded-md p-4">
          <div class="text-xs text-[hsl(var(--foreground-regular))] mb-2">间距：{{ gutter }}px</div>
          <div class="grid grid-cols-24" :style="{ gap: `${gutter}px` }">
            <div class="col-span-6 bg-primary-50 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              6
            </div>
            <div class="col-span-6 bg-primary-100 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              6
            </div>
            <div class="col-span-6 bg-primary-50 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              6
            </div>
            <div class="col-span-6 bg-primary-100 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              6
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域6：偏移布局 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        偏移布局
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        通过偏移实现居中或其他布局效果
      </p>
      <div class="space-y-3">
        <div class="border border-[var(--el-color-border)] rounded-md p-4">
          <div class="text-xs text-[hsl(var(--foreground-regular))] mb-2">居中 (6 + 12 + 6)</div>
          <div class="grid grid-cols-24 gap-4">
            <div class="col-span-6"></div>
            <div class="col-span-12 bg-primary-100 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              居中内容
            </div>
            <div class="col-span-6"></div>
          </div>
        </div>

        <div class="border border-[var(--el-color-border)] rounded-md p-4">
          <div class="text-xs text-[hsl(var(--foreground-regular))] mb-2">右侧偏移 (8 + 8 + 8)</div>
          <div class="grid grid-cols-24 gap-4">
            <div class="col-span-8 bg-primary-50 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              左侧
            </div>
            <div class="col-span-8 bg-primary-100 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              中间
            </div>
            <div class="col-span-8 bg-primary-50 h-16 rounded flex items-center justify-center text-sm text-[var(--el-color-primary)]">
              右侧
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域7：使用说明 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[var(--el-color-primary)] pl-3">
        使用说明
      </h3>
      <div class="text-sm text-[hsl(var(--foreground-regular))] space-y-2">
        <p>• 使用 Tailwind CSS 的 grid 系统</p>
        <p>• 24 列栅格提供更精细的布局控制</p>
        <p>• 使用 col-span-* 类控制列宽度</p>
        <p>• 使用 gap 属性控制列间距</p>
        <p>• 支持嵌套布局和响应式断点</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 定义24列栅格系统 */
.grid-cols-24 {
  display: grid;
  grid-template-columns: repeat(24, minmax(0, 1fr));
}

.col-span-1 { grid-column: span 1 / span 1; }

.col-span-2 { grid-column: span 2 / span 2; }

.col-span-3 { grid-column: span 3 / span 3; }

.col-span-4 { grid-column: span 4 / span 4; }

.col-span-5 { grid-column: span 5 / span 5; }

.col-span-6 { grid-column: span 6 / span 6; }

.col-span-7 { grid-column: span 7 / span 7; }

.col-span-8 { grid-column: span 8 / span 8; }

.col-span-9 { grid-column: span 9 / span 9; }

.col-span-10 { grid-column: span 10 / span 10; }

.col-span-11 { grid-column: span 11 / span 11; }

.col-span-12 { grid-column: span 12 / span 12; }

.col-span-16 { grid-column: span 16 / span 16; }

.col-span-24 { grid-column: span 24 / span 24; }
</style>
