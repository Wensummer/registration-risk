<script setup lang="ts">
import type { SmsLog } from '#/api/sms/types';

import { computed, ref, watch } from 'vue';

import { useMask } from '@udp/mask';

interface Props {
  logData?: null | SmsLog;
}

const props = withDefaults(defineProps<Props>(), {
  logData: null,
});

const { maskText } = useMask();

const formData = ref<SmsLog>({} as SmsLog);

watch(
  () => props.logData,
  (newData) => {
    if (newData) {
      formData.value = { ...newData };
    }
  },
  { immediate: true },
);

const sendStatusText = computed(() => {
  return formData.value.isSend ? '已发送' : '未发送';
});

const sendStatusType = computed(() => {
  return formData.value.isSend ? 'success' : 'danger';
});

const receiveStatusText = computed(() => {
  if (formData.value.receiveStatus === 1) return '成功';
  if (formData.value.receiveStatus === 0) return '失败';
  return '未知';
});

const receiveStatusType = computed(() => {
  if (formData.value.receiveStatus === 1) return 'success';
  if (formData.value.receiveStatus === 0) return 'danger';
  return 'info';
});

const templateParamsJson = computed(() => {
  if (!formData.value.templateParams) return '';
  try {
    return JSON.stringify(JSON.parse(formData.value.templateParams), null, 2);
  } catch {
    return formData.value.templateParams;
  }
});
</script>

<template>
  <div class="sms-log-detail">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="日志ID">
        {{ formData.id || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="手机号">
        {{ maskText(formData.mobile) || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="短信渠道">
        {{ formData.channelName || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="模板名称">
        {{ formData.templateName || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="用户">
        {{ formData.userName || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="用户类型">
        {{ formData.userType || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="发送状态">
        <el-tag :type="sendStatusType">{{ sendStatusText }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="接收状态">
        <el-tag :type="receiveStatusType">{{ receiveStatusText }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="发送时间">
        {{ formData.sendTime || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="接收时间">
        {{ formData.receiveTime || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="API模板ID">
        {{ formData.apiTemplateId || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="API请求ID">
        {{ formData.apiRequestId || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="API序列号">
        {{ formData.apiSerialNo || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">
        {{ formData.createTime || '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="短信内容" :span="2">
        <div class="content-text">
          {{ formData.sendContent || '-' }}
        </div>
      </el-descriptions-item>
      <el-descriptions-item
        label="模板参数"
        :span="2"
        v-if="formData.templateParams"
      >
        <pre class="template-params">{{ templateParamsJson }}</pre>
      </el-descriptions-item>
    </el-descriptions>

    <!-- API 发送结果 -->
    <el-card class="mt-4" v-if="formData.apiSendCode || formData.apiSendMsg">
      <template #header>
        <span>API发送结果</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="发送结果码">
          {{ formData.apiSendCode || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="发送结果消息">
          {{ formData.apiSendMsg || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- API 接收结果 -->
    <el-card
      class="mt-4"
      v-if="formData.apiReceiveCode || formData.apiReceiveMsg"
    >
      <template #header>
        <span>API接收结果</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="接收结果码">
          {{ formData.apiReceiveCode || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="接收结果消息">
          {{ formData.apiReceiveMsg || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.sms-log-detail {
  .content-text {
    max-width: 100%;
    word-break: break-all;
    white-space: pre-wrap;
  }

  .template-params {
    padding: 12px;
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    word-break: break-all;
    white-space: pre-wrap;
    background-color: #f5f7fa;
    border-radius: 4px;
  }
}
</style>
