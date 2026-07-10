<script setup lang="ts">
import { ref } from 'vue';
import { SuccessFilled, Edit, CircleClose } from '@element-plus/icons-vue';

const activeStep = ref(1);
const activeStatus = ref(1);

const steps = [
  { title: '步骤1', description: '简单的描述' },
  { title: '步骤2', description: '简单的描述' },
  { title: '步骤3', description: '简单的描述' },
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Steps 步骤条
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        引导用户按照流程完成任务的导航条
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        简单的步骤条
      </p>
      <el-steps :active="activeStep" finish-status="success">
        <el-step title="步骤1" />
        <el-step title="步骤2" />
        <el-step title="步骤3" />
      </el-steps>
    </div>

    <!-- 区域2：含状态的步骤条 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        含状态的步骤条
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        每一步显示不同状态
      </p>
      <el-steps :active="activeStatus" finish-status="success" process-status="finish">
        <el-step title="已完成" description="已完成" />
        <el-step title="进行中" description="进行中" />
        <el-step title="未开始" description="未开始" />
      </el-steps>
    </div>

    <!-- 区域3：居中的步骤条 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        居中的步骤条
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        标题和内容居中显示
      </p>
      <el-steps :active="activeStep" align-center>
        <el-step v-for="step in steps" :key="step.title" :title="step.title" :description="step.description" />
      </el-steps>
    </div>

    <!-- 区域4：带描述的步骤条 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带描述的步骤条
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        每一步显示描述文字
      </p>
      <el-steps :active="activeStep">
        <el-step v-for="step in steps" :key="step.title" :title="step.title" :description="step.description" />
      </el-steps>
    </div>

    <!-- 区域5：带图标的步骤条 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带图标的步骤条
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        每一步显示图标
      </p>
      <el-steps :active="activeStep" finish-status="success" process-status="finish">
        <el-step title="已完成" :icon="SuccessFilled" />
        <el-step title="进行中" :icon="Edit" />
        <el-step title="未开始" :icon="CircleClose" />
      </el-steps>
    </div>

    <!-- 区域6：垂直的步骤条 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        垂直的步骤条
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        垂直方向的步骤条
      </p>
      <div class="h-[200px]">
        <el-steps direction="vertical" :active="activeStep">
          <el-step title="步骤1" />
          <el-step title="步骤2" />
          <el-step title="步骤3" />
        </el-steps>
      </div>
    </div>

    <!-- 区域7：简洁风格的步骤条 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        简洁风格的步骤条
      </h3>
      <el-steps :active="activeStep" simple>
        <el-step title="步骤1" />
        <el-step title="步骤2" />
        <el-step title="步骤3" />
      </el-steps>
    </div>
  </div>
</template>
