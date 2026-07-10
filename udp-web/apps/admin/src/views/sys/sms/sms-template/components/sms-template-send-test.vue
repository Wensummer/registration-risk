<script setup lang="ts">
import type { SmsTemplate } from '#/api/sms/types';

import { onMounted, ref, watch } from 'vue';

import { Icon } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { getSmsTemplate, sendTestSms } from '#/api/sms';

const props = defineProps<{
  templateId: string;
}>();

const loading = ref(false);
const formRef = ref();
const template = ref<null | SmsTemplate>(null);
const templateParams = ref<string[]>([]);

// 表单数据
const formData = ref({
  mobile: '',
  templateParams: {} as Record<string, string>,
});

// 加载模板信息
const loadTemplate = async () => {
  if (!props.templateId) return;

  try {
    template.value = await getSmsTemplate(props.templateId);
    templateParams.value = template.value?.params || [];

    // 初始化参数值
    const params: Record<string, string> = {};
    templateParams.value.forEach((param) => {
      params[param] = '';
    });
    formData.value.templateParams = params;
  } catch (error) {
    console.error('加载模板信息失败:', error);
    ElMessage.error('加载模板信息失败');
  }
};

// 获取预览内容
const getPreviewContent = () => {
  if (!template.value) return '';

  let content = template.value.content;
  Object.entries(formData.value.templateParams).forEach(([key, value]) => {
    content = content.replaceAll(
      new RegExp(`\\{${key}\\}`, 'g'),
      value || `{${key}}`,
    );
  });
  return content;
};

// 发送测试短信
const handleSend = async () => {
  try {
    // 验证表单
    const valid = await formRef.value?.validate();
    if (!valid) {
      return false;
    }

    // 验证手机号
    const mobilePattern = /^1[3-9]\d{9}$/;
    if (!mobilePattern.test(formData.value.mobile)) {
      ElMessage.error('请输入正确的手机号');
      return false;
    }

    // 验证参数
    for (const param of templateParams.value) {
      if (!formData.value.templateParams[param]) {
        ElMessage.error(`请输入参数: ${param}`);
        return false;
      }
    }

    loading.value = true;

    const result = await sendTestSms({
      templateId: props.templateId,
      mobile: formData.value.mobile,
      templateParams: formData.value.templateParams,
    });

    ElMessage.success(result || '发送成功！');
    return true;
  } catch (error: any) {
    console.error('发送失败:', error);
    ElMessage.error(error.message || '发送失败');
    return false;
  } finally {
    loading.value = false;
  }
};

// 监听模板ID变化
watch(
  () => props.templateId,
  () => {
    loadTemplate();
  },
);

onMounted(() => {
  loadTemplate();
});

defineExpose({
  handleSend,
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- 模板信息卡片 -->
    <div v-if="template" class="rounded-lg border border-gray-200 bg-white">
      <div
        class="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3"
      >
        <Icon name="mdi:card-text-outline" class="text-lg text-blue-500" />
        <span class="text-sm font-semibold text-gray-700">模板信息</span>
      </div>
      <div class="space-y-4 p-4">
        <div class="flex items-center gap-4 text-sm">
          <span class="w-20 text-gray-500">模板名称:</span>
          <span class="font-medium text-gray-700">{{ template.name }}</span>
        </div>
        <div class="flex items-center gap-4 text-sm">
          <span class="w-20 text-gray-500">模板编码:</span>
          <span class="font-mono text-gray-700">{{ template.code }}</span>
        </div>
        <div class="flex gap-4 text-sm">
          <span class="w-20 flex-shrink-0 text-gray-500">模板内容:</span>
          <div class="flex-1 rounded-md bg-gray-50 p-3">
            <p class="text-gray-700">{{ template.content }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 发送表单 -->
    <div class="rounded-lg border border-gray-200 bg-white">
      <div
        class="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3"
      >
        <Icon name="mdi:form-textbox" class="text-lg text-green-500" />
        <span class="text-sm font-semibold text-gray-700">发送参数</span>
      </div>

      <div class="p-4">
        <el-form
          ref="formRef"
          :model="formData"
          label-width="100px"
          label-position="left"
        >
          <!-- 手机号 -->
          <el-form-item
            label="手机号"
            prop="mobile"
            :rules="[
              { required: true, message: '请输入手机号', trigger: 'blur' },
              {
                pattern: /^1[3-9]\d{9}$/,
                message: '手机号格式不正确',
                trigger: 'blur',
              },
            ]"
          >
            <el-input
              v-model="formData.mobile"
              placeholder="请输入接收短信的手机号"
              maxlength="11"
              clearable
            >
              <template #prefix>
                <Icon name="mdi:cellphone" class="text-gray-400" />
              </template>
            </el-input>
          </el-form-item>

          <!-- 模板参数 -->
          <div v-if="templateParams.length > 0">
            <el-form-item
              v-for="param in templateParams"
              :key="param"
              :label="param"
              :prop="`templateParams.${param}`"
              :rules="[
                { required: true, message: `请输入${param}`, trigger: 'blur' },
              ]"
            >
              <el-input
                v-model="formData.templateParams[param]"
                :placeholder="`请输入${param}的值`"
                clearable
              >
                <template #prefix>
                  <Icon name="mdi:code-braces" class="text-gray-400" />
                </template>
              </el-input>
            </el-form-item>
          </div>

          <div
            v-else
            class="mb-4 flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-600"
          >
            <Icon name="mdi:information-outline" />
            该模板无需参数，可直接发送
          </div>
        </el-form>
      </div>
    </div>

    <!-- 预览区域 -->
    <div class="rounded-lg border border-blue-200 bg-blue-50">
      <div
        class="flex items-center gap-2 border-b border-blue-200 bg-blue-100 px-4 py-3"
      >
        <Icon name="mdi:eye-outline" class="text-lg text-blue-600" />
        <span class="text-sm font-semibold text-blue-700">短信预览</span>
      </div>
      <div class="p-4">
        <div class="rounded-md bg-white p-4 shadow-sm">
          <div class="flex items-start gap-3">
            <Icon
              name="mdi:message-text"
              class="mt-1 flex-shrink-0 text-blue-500"
            />
            <p class="flex-1 break-all text-gray-700">
              {{ getPreviewContent() }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="rounded-lg border border-yellow-200 bg-yellow-50">
      <div class="p-4">
        <div class="flex items-start gap-3">
          <Icon
            name="mdi:lightbulb-outline"
            class="flex-shrink-0 text-lg text-yellow-600"
          />
          <div class="flex-1 space-y-1 text-sm text-yellow-800">
            <p class="font-semibold">温馨提示：</p>
            <ul class="ml-4 list-disc space-y-1 text-xs">
              <li>测试发送仅用于验证模板内容，实际发送效果以短信平台为准</li>
              <li>请确保手机号正确，避免发送到错误的号码</li>
              <li>部分短信平台可能对测试发送有频率限制</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

