<script lang="ts" setup>
import type { ExtendedDataInterface } from '#/api/data-interface/types';

import { ref, watchEffect } from 'vue';

import { ElMessage } from 'element-plus';

import { previewDataInterface } from '#/api/data-interface';
import { RequestMethod } from '#/api/data-interface/types';

const props = defineProps<{
  data: ExtendedDataInterface | null;
}>();

// 状态变量
const url = ref('/api/dataInterface/preview');
const requestMethod = ref('POST');
const paramList = ref<
  Array<{
    dataType?: string;
    defaultValue: string;
    description?: string;
    field: string;
    required?: boolean;
  }>
>([]);
const responseData = ref('');
const testLoading = ref(false);

// 解析请求方法
const resolveMethod = (method: number | string) => {
  if (typeof method === 'number') {
    requestMethod.value = method === RequestMethod.GET ? 'GET' : 'POST';
  } else if (typeof method === 'string') {
    requestMethod.value = method;
  }
};

// 解析参数列表
const parseParams = (data: ExtendedDataInterface) => {
  if (data.parameterJson) {
    const parsedParams = JSON.parse(data.parameterJson);
    if (Array.isArray(parsedParams)) {
      paramList.value = parsedParams;
    }
  }
};

// 解析请求配置
const parseDataConfig = (data: ExtendedDataInterface) => {
  if (!data.dataConfigJson) return;
  const dataConfig = JSON.parse(data.dataConfigJson);
  if (dataConfig.apiData && dataConfig.apiData.method !== undefined) {
    resolveMethod(dataConfig.apiData.method);
  }
};

// 解析默认参数（出错时的回退）
const defaultParams = [
  { defaultValue: '0', field: 'tenant_id', description: '租户ID' },
];

// 监听数据变化，更新参数列表和请求方法
watchEffect(() => {
  if (!props.data) return;

  // 使用接口返回的requestUrl，不再自行拼接
  url.value =
    props.data.requestUrl ||
    (props.data.id
      ? `/api/dataInterface/action/preview/${props.data.id}`
      : '/api/dataInterface/action/preview');

  try {
    parseParams(props.data);
    parseDataConfig(props.data);
  } catch (error) {
    console.error('解析参数失败:', error);
    paramList.value = [...defaultParams];
  }
});

// 测试接口
const testInterface = async () => {
  if (!props.data || !props.data.id) {
    ElMessage.warning('缺少接口ID');
    return;
  }

  testLoading.value = true;

  try {
    // 准备参数数据
    const requestParams: Record<string, any> = {};
    for (const item of paramList.value) {
      if (item.field && item.defaultValue !== undefined) {
        requestParams[item.field] = item.defaultValue;
      }
    }

    const params = {
      id: String(props.data.id), // 确保id为string类型
      params: requestParams,
    };

    // 调用接口
    const res = await previewDataInterface(params);

    // 显示响应结果 - 从data.preview中获取结果
    responseData.value =
      res.data && res.data.preview
        ? JSON.stringify(res.data.preview, null, 2)
        : JSON.stringify(res.data || res, null, 2);

    ElMessage.success('接口预览成功');
  } catch (error: any) {
    console.error('预览接口失败:', error);
    responseData.value = JSON.stringify(
      {
        error: true,
        message: error?.message || '请求失败',
      },
      null,
      2,
    );
  } finally {
    testLoading.value = false;
  }
};
</script>

<template>
  <div class="interface-preview">
    <!-- URL部分 -->
    <el-form label-position="top">
      <el-form-item label="请求URL">
        <div class="flex w-full items-center">
          <el-input class="flex-1" v-model="url" readonly>
            <template #prepend>POST</template>
          </el-input>

          <el-button
            type="primary"
            class="ml-2"
            @click="testInterface"
            :loading="testLoading"
          >
            测试接口
          </el-button>
        </div>
      </el-form-item>

      <!-- 参数列表 -->
      <el-form-item label="请求参数" v-if="paramList && paramList.length > 0">
        <div class="param-list">
          <div
            v-for="(item, index) in paramList"
            :key="index"
            class="param-item mb-2 flex"
          >
            <el-input
              v-model="item.field"
              placeholder="参数名"
              class="mr-2 !w-[200px]"
              readonly
              disabled
            />
            <el-input
              v-model="item.defaultValue"
              :placeholder="item.description || '参数值'"
              class="flex-1"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item v-else label="请求参数" class="flex">
        <div class="flex w-full justify-center">
          <el-empty description="暂无参数" />
        </div>
      </el-form-item>

      <!-- 响应结果 -->
      <el-form-item label="响应结果">
        <el-input
          v-model="responseData"
          type="textarea"
          :rows="15"
          placeholder="请点击测试接口按钮获取响应结果"
          class="response-area"
          readonly
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<style lang="scss" scoped>
.interface-preview {
  padding: 0 20px;
}

.response-area {
  font-family: monospace;
}
</style>
