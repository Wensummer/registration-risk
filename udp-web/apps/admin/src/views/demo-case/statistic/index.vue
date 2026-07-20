<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { Edit, CaretTop, CaretBottom } from '@element-plus/icons-vue';

// ============ 基础用法数据 ============
const totalUsers = ref(268500);
const totalRevenue = ref(138100);
const totalTransaction = ref(172000);
const newCount = ref(562);

// ============ 倒计时数据 ============
const startTime = ref(0); // 开始时间（秒）
const remainingTime = ref(170795); // 剩余时间（秒）
const endTimeDays = ref(21); // 剩余天数
const endTimeHours = ref(6); // 剩余小时
const endTimeMinutes = ref(41); // 剩余分钟
const endTimeSeconds = ref(33); // 剩余秒

let timerInterval: number | null = null;

// 格式化时间为 HH:MM:SS
const formatTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// 计算显示的时间
const displayStartTime = computed(() => formatTime(startTime.value));
const displayRemainingTime = computed(() => formatTime(remainingTime.value));

// 倒计时结束时间显示
const displayEndTime = computed(() => {
  return `${endTimeDays.value} Days ${String(endTimeHours.value).padStart(2, '0')}:${String(endTimeMinutes.value).padStart(2, '0')}:${String(endTimeSeconds.value).padStart(2, '0')}`;
});

// 启动倒计时
const startCountdown = () => {
  if (timerInterval) return;

  timerInterval = setInterval(() => {
    // 开始时间累加
    startTime.value++;

    // 剩余时间递减
    if (remainingTime.value > 0) {
      remainingTime.value--;
    }

    // 结束时间递减
    if (endTimeSeconds.value > 0) {
      endTimeSeconds.value--;
    } else if (endTimeMinutes.value > 0) {
      endTimeMinutes.value--;
      endTimeSeconds.value = 59;
    } else if (endTimeHours.value > 0) {
      endTimeHours.value--;
      endTimeMinutes.value = 59;
      endTimeSeconds.value = 59;
    } else if (endTimeDays.value > 0) {
      endTimeDays.value--;
      endTimeHours.value = 23;
      endTimeMinutes.value = 59;
      endTimeSeconds.value = 59;
    }
  }, 1000) as unknown as number;
};

// 重置倒计时
const resetCountdown = () => {
  startTime.value = 0;
  remainingTime.value = 170795;
  endTimeDays.value = 21;
  endTimeHours.value = 6;
  endTimeMinutes.value = 41;
  endTimeSeconds.value = 33;
};

onMounted(() => {
  startCountdown();
});

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval);
  }
});

// ============ 统计卡片数据 ============
const dailyActiveUsers = ref(98500);
const weeklyActiveUsers = ref(693700);
const todayNewOrders = ref(72000);

// 趋势数据
const dailyTrend = ref({ value: 12.5, isUp: true });
const weeklyTrend = ref({ value: 8.3, isUp: false });
const ordersTrend = ref({ value: 15.2, isUp: true });
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        统计数值组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的统计数值组件，展示基础统计、趋势图标、数值精度、前缀后缀等功能
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        用不同类型卡片或基础组件，如统计标题、数值、趋势等，数据可配置前后可以加前缀、单位等元素。
      </p>
      <div class="grid grid-cols-4 gap-4">
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="总注册用户数" :value="totalUsers" />
        </div>
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="累计收益" :value="138100" />
        </div>
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="总交易额" :value="totalTransaction" />
        </div>
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="新增数量" :value="newCount">
            <template #suffix>
              <el-icon class="ml-1"><Edit /></el-icon>
            </template>
          </el-statistic>
        </div>
      </div>
    </div>

    <!-- 区域2：倒计时 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        倒计时
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        倒计时组件，支持配置倒计时组件类型。
      </p>
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <div class="text-sm text-gray-500 mb-2">开始时间</div>
          <div class="text-2xl font-semibold font-mono">{{ displayStartTime }}</div>
        </div>
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <div class="text-sm text-gray-500 mb-2">剩余时间</div>
          <div class="text-2xl font-semibold font-mono">{{ displayRemainingTime }}</div>
        </div>
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <div class="text-sm text-gray-500 mb-2">距离结束</div>
          <div class="text-xl font-semibold font-mono">{{ displayEndTime }}</div>
        </div>
      </div>
      <div class="flex justify-center">
        <el-button type="primary" @click="resetCountdown">重置</el-button>
      </div>
    </div>

    <!-- 区域3：统计卡片（带趋势） -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        统计卡片
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        卡片式展示数据，可配置趋势等
      </p>
      <div class="grid grid-cols-3 gap-4">
        <!-- 日活跃用户数 -->
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="日活跃用户数" :value="dailyActiveUsers">
            <template #suffix>
              <div class="flex items-center ml-2">
                <span class="text-xs mr-1">较昨天</span>
                <span class="text-xs text-green-600">增长</span>
                <el-icon class="text-green-600 ml-1"><CaretTop /></el-icon>
              </div>
            </template>
          </el-statistic>
        </div>

        <!-- 周活跃用户 -->
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="周活跃用户" :value="weeklyActiveUsers">
            <template #suffix>
              <div class="flex items-center ml-2">
                <span class="text-xs mr-1">较上周</span>
                <span class="text-xs text-red-600">下降</span>
                <el-icon class="text-red-600 ml-1"><CaretBottom /></el-icon>
              </div>
            </template>
          </el-statistic>
        </div>

        <!-- 今日新增订单 -->
        <div class="p-4 border border-gray-200 rounded-lg bg-white">
          <el-statistic title="今日新增订单" :value="todayNewOrders">
            <template #suffix>
              <div class="flex items-center ml-2">
                <span class="text-xs mr-1">较昨天</span>
                <span class="text-xs text-green-600">增长</span>
                <el-icon class="text-green-600 ml-1"><CaretTop /></el-icon>
              </div>
            </template>
          </el-statistic>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 统计卡片样式优化 */
:deep(.el-statistic) {
  width: 100%;
}

:deep(.el-statistic__head) {
  margin-bottom: 8px;
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

/* 倒计时数字等宽显示 */
:deep(.el-statistic__content .el-statistic__number) {
  font-family: 'SF Mono', Monaco, Inconsolata, 'Fira Code', 'Droid Sans Mono', 'Source Code Pro', monospace;
}
</style>
