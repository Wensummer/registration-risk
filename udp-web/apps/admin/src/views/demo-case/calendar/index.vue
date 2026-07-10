<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 基础日历
const value = ref(new Date());

// 范围选择
const valueRange = ref<[Date, Date]>([
  new Date(2026, 2, 10),
  new Date(2026, 2, 20)
]);

// 自定义单元格内容
const cellClass = (data: any) => {
  const day = data.date.getDate();
  if (day === 15) return 'bg-blue-100 text-blue-600 font-bold';
  if (day === 20) return 'bg-green-100 text-green-600 font-bold';
  return '';
};

// 获取日期显示的数字
const getDayNumber = (data: any) => {
  return data.date.getDate();
};

const handleCellClick = (data: any) => {
  ElMessage.success(`选择了: ${data.date.toLocaleDateString()}`);
};

const handleRangeChange = (dates: [Date, Date] | null) => {
  if (dates) {
    ElMessage.success(`范围: ${dates[0].toLocaleDateString()} - ${dates[1].toLocaleDateString()}`);
  }
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        日历组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的日历组件，展示基础日历、自定义内容和范围选择
      </p>
    </div>

    <!-- 区域1：基础日历 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础日历
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-calendar v-model="value" />
      </div>
    </div>

    <!-- 区域2：自定义单元格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义单元格
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-calendar>
          <template #date-cell="{ data }">
            <div
              class="w-full h-full flex items-center justify-center rounded"
              :class="cellClass(data)"
            >
              {{ getDayNumber(data) }}
            </div>
          </template>
        </el-calendar>
      </div>
    </div>

    <!-- 区域3：日期范围选择 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        日期范围选择
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-calendar v-model="valueRange" range @input="handleRangeChange" />
      </div>
    </div>

    <!-- 区域4：带点击事件 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        选择事件
      </h3>
      <div class="flex gap-4 flex-wrap items-center">
        <el-calendar v-model="value">
          <template #date-cell="{ data }">
            <div
              class="w-full h-full flex items-center justify-center rounded hover:bg-blue-50 cursor-pointer"
              @click="handleCellClick(data)"
            >
              {{ data.date.getDate() }}
            </div>
          </template>
        </el-calendar>
      </div>
    </div>
  </div>
</template>
