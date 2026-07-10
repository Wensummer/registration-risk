<script setup lang="ts">
import type { MailLog } from '#/api/mail/types';

import { computed } from 'vue';

const props = defineProps<{
  logData?: MailLog;
}>();

const statusMap: Record<number, { text: string; type: string }> = {
  0: { text: '待发送', type: 'info' },
  1: { text: '发送成功', type: 'success' },
  2: { text: '发送失败', type: 'danger' },
};

const templateTypeMap: Record<number, string> = {
  1: '通知',
  2: '验证码',
  3: '营销',
  4: '系统',
};

const statusInfo = computed(() => {
  return statusMap[props.logData?.sendStatus ?? 0] ?? {
    text: '待发送',
    type: 'info',
  };
});
</script>

<template>
  <div class="mail-log-detail" v-if="logData">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="日志ID">{{
        logData.id
      }}</el-descriptions-item>
      <el-descriptions-item label="发送状态">
        <el-tag :type="statusInfo.type">{{ statusInfo.text }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="收件人邮箱">{{
        logData.toEmail
      }}</el-descriptions-item>
      <el-descriptions-item label="抄送邮箱">{{
        logData.ccEmails || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="密送邮箱">{{
        logData.bccEmails || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="邮件主题" :span="2">{{
        logData.subject
      }}</el-descriptions-item>
      <el-descriptions-item label="账号名称">{{
        logData.accountName || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="账号编码">{{
        logData.accountCode || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="模板名称">{{
        logData.templateName || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="模板编码">{{
        logData.templateCode || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="发送时间">{{
        logData.sendTime || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{
        logData.createTime || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="Message-ID">{{
        logData.messageId || '-'
      }}</el-descriptions-item>
      <el-descriptions-item label="错误码" v-if="logData.errorCode">
        <el-text type="danger">{{ logData.errorCode }}</el-text>
      </el-descriptions-item>
      <el-descriptions-item
        label="错误信息"
        :span="2"
        v-if="logData.errorMessage"
      >
        <el-text
          type="danger"
          style=" word-break: break-all;white-space: pre-wrap"
        >
          {{ logData.errorMessage }}
        </el-text>
      </el-descriptions-item>
      <el-descriptions-item
        label="模板参数"
        :span="2"
        v-if="logData.templateParams"
      >
        <el-input
          :model-value="logData.templateParams"
          type="textarea"
          :rows="3"
          readonly
          style="font-family: monospace"
        />
      </el-descriptions-item>
      <el-descriptions-item label="邮件内容" :span="2">
        <div
          v-html="logData.content"
          style="
            max-height: 300px;
            padding: 10px;
            overflow-y: auto;
            border: 1px solid #dcdfe6;
            border-radius: 4px;
          "
        ></div>
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-descriptions__label) {
  white-space: nowrap;
}
</style>
