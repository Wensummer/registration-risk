<script setup lang="ts">
import { ref } from 'vue';

// 基础时间线活动
const activities = ref([
  {
    content: '项目创建',
    timestamp: '2026-03-15 09:00',
    color: '#409eff'
  },
  {
    content: '完成需求分析',
    timestamp: '2026-03-16 14:30',
    color: '#67c23a'
  },
  {
    content: 'UI 设计完成',
    timestamp: '2026-03-17 16:00',
    color: '#e6a23c'
  },
  {
    content: '开始开发',
    timestamp: '2026-03-18 10:00',
    color: '#f56c6c'
  },
  {
    content: '测试中',
    timestamp: '2026-03-20 11:00'
  }
]);

// 带图标的时间线
const iconActivities = ref([
  {
    icon: 'Edit',
    content: '创建项目',
    timestamp: '2026-03-15 09:00',
    color: '#409eff'
  },
  {
    icon: 'Check',
    content: '完成设计',
    timestamp: '2026-03-16 14:30',
    color: '#67c23a'
  },
  {
    icon: 'Document',
    content: '编写文档',
    timestamp: '2026-03-17 16:00',
    color: '#e6a23c'
  },
  {
    icon: 'Upload',
    content: '部署上线',
    timestamp: '2026-03-18 10:00',
    color: '#f56c6c'
  }
]);

// 带额外内容
const detailedActivities = ref([
  {
    content: '提交代码',
    timestamp: '2026-03-15 09:00',
    details: '修复了登录页面的样式问题，优化了加载速度'
  },
  {
    content: '代码审查',
    timestamp: '2026-03-15 14:30',
    details: '通过审查，合并到主分支'
  },
  {
    content: '发布版本',
    timestamp: '2026-03-16 10:00',
    details: 'v1.0.0 版本已发布到生产环境'
  },
  {
    content: '用户反馈',
    timestamp: '2026-03-17 11:00',
    details: '收到 5 条用户反馈，已记录到待办事项'
  }
]);

// 时间戳位置
const timestampPosition = ref<'top' | 'bottom'>('top');

// 节点方向
const timelineDirection = ref<'horizontal' | 'vertical'>('vertical');

// 点击事件
const handleNodeClick = (activity: any) => {
  console.log('点击节点:', activity);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        时间线组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的时间线组件，展示基础时间线、自定义节点、时间轴方向等功能
      </p>
    </div>

    <!-- 区域1：基础时间线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础时间线
      </h3>
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in activities"
          :key="index"
          :timestamp="activity.timestamp"
          :color="activity.color"
        >
          {{ activity.content }}
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 区域2：带图标的时间线 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带图标的时间线
      </h3>
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in iconActivities"
          :key="index"
          :timestamp="activity.timestamp"
          :color="activity.color"
          :icon="activity.icon"
        >
          {{ activity.content }}
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 区域3：带额外内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带额外内容
      </h3>
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in detailedActivities"
          :key="index"
          :timestamp="activity.timestamp"
        >
          <div class="font-medium">{{ activity.content }}</div>
          <div class="text-sm text-gray-600 mt-1">{{ activity.details }}</div>
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 区域4：时间戳位置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        时间戳位置
      </h3>
      <div class="flex gap-4 mb-4">
        <el-radio-group v-model="timestampPosition">
          <el-radio-button value="top">顶部</el-radio-button>
          <el-radio-button value="bottom">底部</el-radio-button>
        </el-radio-group>
      </div>
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in activities.slice(0, 3)"
          :key="index"
          :timestamp="activity.timestamp"
          :placement="timestampPosition"
        >
          {{ activity.content }}
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 区域5：自定义节点 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义节点
      </h3>
      <el-timeline>
        <el-timeline-item timestamp="2026-03-15" color="#409eff">
          <template #dot>
            <span class="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">1</span>
          </template>
          项目启动
        </el-timeline-item>
        <el-timeline-item timestamp="2026-03-16" color="#67c23a">
          <template #dot>
            <span class="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">2</span>
          </template>
          设计完成
        </el-timeline-item>
        <el-timeline-item timestamp="2026-03-17" color="#e6a23c">
          <template #dot>
            <span class="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs">3</span>
          </template>
          开发完成
        </el-timeline-item>
        <el-timeline-item timestamp="2026-03-18" color="#f56c6c">
          <template #dot>
            <span class="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">4</span>
          </template>
          上线发布
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 区域7：交替模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        交替模式
      </h3>
      <el-timeline mode="alternate">
        <el-timeline-item
          v-for="(activity, index) in activities"
          :key="index"
          :timestamp="activity.timestamp"
          :color="activity.color"
        >
          {{ activity.content }}
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 区域8：卡片样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        卡片样式
      </h3>
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in activities"
          :key="index"
          :timestamp="activity.timestamp"
          :color="activity.color"
        >
          <el-card class="mb-2">
            <div class="font-medium">{{ activity.content }}</div>
            <div class="text-sm text-gray-600 mt-1">这是一些额外的描述信息</div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<style scoped>
/* 时间戳位置样式 */
</style>

