<script setup lang="ts">
import type { OperateLogResponse } from '#/api/log/types';

import { computed } from 'vue';

import { StatusTag, Tag } from '#/components/custom-tags';

interface Props {
  data: OperateLogResponse;
}

const props = defineProps<Props>();

const requestMethodTagOptions: {
  label?: string;
  type?: 'danger' | 'info' | 'primary' | 'success' | 'warning';
  value: number | string;
}[] = [
  { label: 'GET', value: 'GET', type: 'success' },
  { label: 'POST', value: 'POST', type: 'primary' },
  { label: 'PUT', value: 'PUT', type: 'warning' },
  { label: 'DELETE', value: 'DELETE', type: 'danger' },
];

// 格式化JSON字符串
const formatJson = (jsonStr: string) => {
  if (!jsonStr) return '';
  try {
    const obj = JSON.parse(jsonStr);
    return JSON.stringify(obj, null, 2);
  } catch {
    return jsonStr;
  }
};

// 计算属性
const formattedRequestParam = computed(() =>
  formatJson(props.data.requestParam),
);
const formattedResult = computed(() => formatJson(props.data.result));

// 判断是否为JSON格式
const isJsonRequestParam = computed(() => {
  if (!props.data.requestParam) return false;
  try {
    JSON.parse(props.data.requestParam);
    return true;
  } catch {
    return false;
  }
});

const isJsonResult = computed(() => {
  if (!props.data.result) return false;
  try {
    JSON.parse(props.data.result);
    return true;
  } catch {
    return false;
  }
});
</script>

<template>
  <el-descriptions :column="1" border>
    <!-- 操作账号 -->
    <el-descriptions-item label="操作账号">
      {{ data.operateUser || '-' }}
    </el-descriptions-item>

    <!-- 操作IP -->
    <el-descriptions-item label="操作IP">
      {{ data.operateIp || '-' }}
    </el-descriptions-item>

    <!-- 操作设备 -->
    <el-descriptions-item label="操作设备">
      {{ data.operateDevice || '-' }}
    </el-descriptions-item>

    <!-- 日志类型 -->
    <el-descriptions-item label="日志类型">
      <StatusTag
        :value="data.type"
        active-value="application"
        inactive-value="plat"
        active-text="应用日志"
        inactive-text="平台日志"
      />
    </el-descriptions-item>

    <!-- 客户端类型 -->
    <el-descriptions-item label="客户端类型">
      <StatusTag
        :value="data.clientType || 'app'"
        active-value="web"
        inactive-value="app"
        active-text="WEB端"
        inactive-text="APP端"
      />
    </el-descriptions-item>

    <!-- 操作时间 -->
    <el-descriptions-item label="操作时间">
      {{ data.operateTime || '-' }}
    </el-descriptions-item>

    <!-- 请求方式 -->
    <el-descriptions-item label="请求方式">
      <Tag :value="data.requestMethod" :options="requestMethodTagOptions" />
    </el-descriptions-item>

    <!-- 请求地址 -->
    <el-descriptions-item label="请求地址">
      {{ data.requestUrl || '-' }}
    </el-descriptions-item>

    <!-- 操作状态 -->
    <el-descriptions-item label="操作状态">
      <StatusTag
        :value="data.operateStatus"
        :active-value="0"
        :inactive-value="1"
        active-text="成功"
        inactive-text="失败"
      />
    </el-descriptions-item>

    <!-- 请求参数 -->
    <el-descriptions-item label="请求参数">
      <div class="flex flex-col items-end gap-2">
        <el-tag v-if="isJsonRequestParam" type="info"> JSON格式 </el-tag>
        <el-input
          v-if="formattedRequestParam"
          :model-value="formattedRequestParam"
          type="textarea"
          :rows="isJsonRequestParam ? 8 : 4"
          readonly
          class="param-textarea"
        />
        <span v-else class="empty-text">无请求参数</span>
      </div>
    </el-descriptions-item>

    <!-- 响应结果 -->
    <el-descriptions-item label="响应结果">
      <div class="flex flex-col items-end gap-2">
        <el-tag v-if="isJsonResult" type="info"> JSON格式 </el-tag>
        <el-input
          v-if="formattedResult"
          :model-value="formattedResult"
          type="textarea"
          :rows="isJsonResult ? 8 : 4"
          readonly
          class="param-textarea"
        />
        <span v-else class="empty-text">无响应结果</span>
      </div>
    </el-descriptions-item>

    <!-- 异常信息 -->
    <el-descriptions-item v-if="data.exceptionDescription" label="异常信息">
      <div class="param-section">
        <el-input
          :model-value="data.exceptionDescription"
          type="textarea"
          :rows="4"
          readonly
          class="param-textarea error"
        />
      </div>
    </el-descriptions-item>
  </el-descriptions>
</template>

