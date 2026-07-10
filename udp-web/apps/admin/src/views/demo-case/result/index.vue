<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 成功状态
const successTitle = ref('提交成功');
const successSubTitle = ref('您的数据已成功提交，请等待审核');

// 警告状态
const warningTitle = ref('操作警告');
const warningSubTitle = ref('此操作可能会影响其他功能，请谨慎操作');

// 错误状态
const errorTitle = ref('提交失败');
const errorSubTitle = ref('请检查网络连接或稍后重试');

// 信息状态
const infoTitle = ref('系统通知');
const infoSubTitle = ref('您有一条新的系统消息');

// 自定义内容
const customData = ref({
  amount: '¥1,234.56',
  orderNo: '20260320123456',
  time: '2026-03-20 15:30:00'
});

// 操作按钮事件
const handleBack = () => {
  ElMessage.info('返回上一页');
};

const handleRetry = () => {
  ElMessage.success('重试操作');
};

const handleViewDetail = () => {
  ElMessage.info('查看详情');
};

const handleGoHome = () => {
  ElMessage.info('返回首页');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        结果组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的结果组件，展示成功、警告、错误、信息等各种结果状态
      </p>
    </div>

    <!-- 区域1：成功结果 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        成功结果
      </h3>
      <div class="space-y-4">
        <el-result
          icon="success"
          title="操作成功"
          sub-title="您的操作已成功完成"
        >
          <template #extra>
            <ElButton type="primary" @click="handleBack">返回</ElButton>
            <ElButton @click="handleViewDetail">查看详情</ElButton>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域2：警告结果 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        警告结果
      </h3>
      <div class="space-y-4">
        <el-result
          icon="warning"
          title="操作警告"
          sub-title="此操作可能会产生不可逆的影响，请确认后继续"
        >
          <template #extra>
            <ElButton type="warning" @click="handleRetry">继续操作</ElButton>
            <ElButton @click="handleBack">取消</ElButton>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域3：错误结果 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        错误结果
      </h3>
      <div class="space-y-4">
        <el-result
          icon="error"
          title="操作失败"
          sub-title="系统繁忙，请稍后重试"
        >
          <template #extra>
            <ElButton type="primary" @click="handleRetry">重试</ElButton>
            <ElButton @click="handleGoHome">返回首页</ElButton>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域4：信息结果 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        信息结果
      </h3>
      <div class="space-y-4">
        <el-result
          icon="info"
          title="系统维护"
          sub-title="系统正在进行维护，预计维护时间为 2 小时"
        >
          <template #extra>
            <ElButton type="primary" @click="handleBack">知道了</ElButton>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域5：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义内容
      </h3>
      <div class="space-y-4">
        <el-result icon="success" title="支付成功">
          <template #sub-title>
            <div class="text-center">
              <p class="mb-4">您的订单已成功支付</p>
            </div>
          </template>
          <template #extra>
            <div class="bg-gray-50 rounded-lg p-6 mb-4">
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-600">支付金额</span>
                  <span class="text-2xl font-bold text-green-600">{{ customData.amount }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">订单编号</span>
                  <span class="text-gray-800">{{ customData.orderNo }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">支付时间</span>
                  <span class="text-gray-800">{{ customData.time }}</span>
                </div>
              </div>
            </div>
            <div class="space-x-2">
              <ElButton type="primary" @click="handleViewDetail">查看订单</ElButton>
              <ElButton @click="handleGoHome">返回首页</ElButton>
            </div>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域6：404 页面 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        404 页面
      </h3>
      <div class="space-y-4">
        <el-result
          icon="warning"
          title="404"
          sub-title="抱歉，您访问的页面不存在"
        >
          <template #extra>
            <ElButton type="primary" @click="handleGoHome">返回首页</ElButton>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域7：500 页面 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        500 页面
      </h3>
      <div class="space-y-4">
        <el-result
          icon="error"
          title="500"
          sub-title="抱歉，服务器出了点问题"
        >
          <template #extra>
            <ElButton type="primary" @click="handleRetry">重试</ElButton>
            <ElButton @click="handleBack">返回上一页</ElButton>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 区域8：无权限页面 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        403 无权限
      </h3>
      <div class="space-y-4">
        <el-result
          icon="warning"
          title="403"
          sub-title="抱歉，您没有权限访问此页面"
        >
          <template #extra>
            <ElButton type="primary" @click="handleGoHome">返回首页</ElButton>
            <ElButton @click="handleBack">返回上一页</ElButton>
          </template>
        </el-result>
      </div>
    </div>
  </div>
</template>
