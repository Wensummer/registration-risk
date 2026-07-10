<script setup lang="ts">
// 边框样式数据
const borderStyles = [
  { name: '实线边框', width: '1px', style: 'solid' },
  { name: '虚线边框', width: '1px', style: 'dashed' },
  { name: '虚线边框 2px', width: '2px', style: 'dashed' },
];

// 圆角数据
const borderRadiusData = [
  { name: '无圆角', radius: '0' },
  { name: '小圆角', radius: '2px' },
  { name: '中圆角', radius: '4px' },
  { name: '大圆角', radius: '6px' },
  { name: '超大圆角', radius: '12px' },
  { name: '超大圆角2', radius: '20px' },
  { name: '全圆角', radius: '9999px' },
];

// 投影数据
const shadowData = [
  {
    name: '基础投影',
    value: '0px 2px 12px 0px rgba(0, 0, 0, 0.1)',
  },
  {
    name: '浅色投影',
    value: '0px 2px 8px 0px rgba(0, 0, 0, 0.05)',
  },
  {
    name: '更浅投影',
    value: '0px 1px 3px 0px rgba(0, 0, 0, 0.03)',
  },
  {
    name: '深色投影',
    value: '0px 4px 16px 0px rgba(0, 0, 0, 0.12)',
  },
  {
    name: '带边框投影',
    value: '0px 2px 12px 0px rgba(0, 0, 0, 0.1)',
    border: '1px solid var(--el-border-color)',
  },
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Border 边框
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        我们对边框进行统一规范，可用于按钮、卡片、弹窗等组件里
      </p>
    </div>

    <!-- 区域1：边框样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        边框样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        常规使用有以下几种样式供选择
      </p>
      <div class="flex gap-4 flex-wrap">
        <div
          v-for="item in borderStyles"
          :key="item.name"
          class="flex flex-col items-center gap-2"
        >
          <div
            class="w-32 h-20 flex items-center justify-center border-[var(--el-border-color)]"
            :style="{
              borderWidth: item.width,
              borderStyle: item.style,
            }"
          >
            <span class="text-sm text-[hsl(var(--foreground-regular))]">{{ item.name }}</span>
          </div>
          <span class="text-xs text-[hsl(var(--foreground-regular))]">{{ item.name }}</span>
        </div>
      </div>
    </div>

    <!-- 区域2：圆角 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        圆角
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        圆角以2的倍数递增做选择，选择适配的圆角大小
      </p>
      <div class="flex gap-4 flex-wrap">
        <div
          v-for="item in borderRadiusData"
          :key="item.name"
          class="flex flex-col items-center gap-2"
        >
          <div
            class="w-20 h-20 bg-primary-50 border border-[var(--el-border-color)] flex items-center justify-center"
            :style="{ borderRadius: item.radius }"
          >
            <span class="text-sm text-[hsl(var(--foreground))]">{{ item.radius }}</span>
          </div>
          <span class="text-xs text-[hsl(var(--foreground-regular))]">{{ item.name }}</span>
        </div>
      </div>
    </div>

    <!-- 区域3：投影 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        投影
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        根据不同的使用场景选择合适的投影效果
      </p>
      <div class="flex gap-4 flex-wrap">
        <div
          v-for="item in shadowData"
          :key="item.name"
          class="flex flex-col gap-2"
        >
          <div
            class="w-40 h-24 bg-white flex items-center justify-center"
            :style="{
              boxShadow: item.value,
              border: item.border || 'none',
            }"
          >
            <span class="text-sm text-[hsl(var(--foreground))]">{{ item.name }}</span>
          </div>
          <div class="text-xs text-[hsl(var(--foreground-regular))]">
            <div>{{ item.name }}</div>
            <div class="text-[10px] opacity-70 mt-0.5">{{ item.value }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域4：综合示例 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        综合示例
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        边框、圆角、投影的组合使用示例
      </p>
      <div class="flex gap-4 flex-wrap">
        <!-- 卡片示例1 -->
        <div
          class="w-48 p-4 bg-white"
          style="
            border: 1px solid var(--el-border-color);
            border-radius: 12px;
            box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
          "
        >
          <div class="text-sm font-medium text-[hsl(var(--foreground))] mb-2">卡片示例</div>
          <div class="text-xs text-[hsl(var(--foreground-secondary))]">
            圆角 12px + 基础投影
          </div>
        </div>

        <!-- 卡片示例2 -->
        <div
          class="w-48 p-4 bg-white"
          style="
            border: 1px dashed var(--el-border-color);
            border-radius: 4px;
            box-shadow: 0 1px 3px 0 rgb(0 0 0 / 3%);
          "
        >
          <div class="text-sm font-medium text-[hsl(var(--foreground))] mb-2">虚线边框卡片</div>
          <div class="text-xs text-[hsl(var(--foreground-secondary))]">
            圆角 4px + 更浅投影
          </div>
        </div>

        <!-- 卡片示例3 -->
        <div
          class="w-48 p-4 bg-white"
          style="
            border: 2px dashed var(--el-border-color);
            border-radius: 6px;
            box-shadow: 0 2px 8px 0 rgb(0 0 0 / 5%);
          "
        >
          <div class="text-sm font-medium text-[hsl(var(--foreground))] mb-2">粗虚线卡片</div>
          <div class="text-xs text-[hsl(var(--foreground-secondary))]">
            圆角 6px + 浅色投影
          </div>
        </div>

        <!-- 卡片示例4 -->
        <div
          class="w-48 p-4 bg-white"
          style="
            border-radius: 20px;
            box-shadow: 0 4px 16px 0 rgb(0 0 0 / 12%);
          "
        >
          <div class="text-sm font-medium text-[hsl(var(--foreground))] mb-2">大圆角卡片</div>
          <div class="text-xs text-[hsl(var(--foreground-secondary))]">
            圆角 20px + 深色投影
          </div>
        </div>

        <!-- 卡片示例5 -->
        <div
          class="w-48 p-4 bg-white"
          style="
            border: 1px solid var(--el-color-primary);
            border-radius: 9999px;
            box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
          "
        >
          <div class="text-sm font-medium text-[hsl(var(--foreground))] mb-2">全圆角卡片</div>
          <div class="text-xs text-[hsl(var(--foreground-secondary))]">
            全圆角 + 基础投影
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
