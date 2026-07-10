<script setup lang="ts">
import type { MailTemplate } from '#/api/mail/types';

import { onMounted, ref, watch } from 'vue';

import { Icon } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { getMailTemplate, sendMailByTemplate } from '#/api/mail';

const props = defineProps<{
  templateId: string;
}>();

const loading = ref(false);
const formRef = ref();
const template = ref<MailTemplate | null>(null);
const templateParams = ref<string[]>([]);

// 表单数据
const formData = ref({
  toEmail: '',
  templateParams: {} as Record<string, string>,
});

// 提取模板参数（从 subject 和 content 中提取 ${paramName} 格式的参数）
const extractParams = (text: string): string[] => {
  if (!text) return [];
  const params = new Set<string>();
  const regex = /\$\{(\w+)\}/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    params.add(match[1]);
  }
  return [...params];
};

// 加载模板信息
const loadTemplate = async () => {
  if (!props.templateId) return;

  try {
    template.value = await getMailTemplate(props.templateId);

    // 从 subject 和 content 中提取参数
    const subjectParams = extractParams(template.value.subject || '');
    const contentParams = extractParams(template.value.content || '');
    const allParams = new Set([...contentParams, ...subjectParams]);
    templateParams.value = [...allParams];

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
const getPreviewSubject = () => {
  if (!template.value) return '';
  let subject = template.value.subject || '';
  Object.entries(formData.value.templateParams).forEach(([key, value]) => {
    subject = subject.replaceAll(
      new RegExp(`\\$\\{${key}\\}`, 'g'),
      value || `\${${key}}`,
    );
  });
  return subject;
};

const getPreviewContent = () => {
  if (!template.value) return '';
  let content = template.value.content || '';
  Object.entries(formData.value.templateParams).forEach(([key, value]) => {
    content = content.replaceAll(
      new RegExp(`\\$\\{${key}\\}`, 'g'),
      value || `\${${key}}`,
    );
  });
  return content;
};

// 发送测试邮件
const handleSend = async () => {
  try {
    // 验证表单
    const valid = await formRef.value?.validate();
    if (!valid) {
      return false;
    }

    // 验证邮箱
    const emailPattern = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/;
    if (!emailPattern.test(formData.value.toEmail)) {
      ElMessage.error('请输入正确的邮箱地址');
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

    await sendMailByTemplate(
      template.value!.templateCode,
      formData.value.toEmail,
      formData.value.templateParams,
    );

    ElMessage.success('发送成功！');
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
          <span class="w-20 flex-shrink-0 text-gray-500">模板名称:</span>
          <span class="font-medium text-gray-700">{{
            template.templateName
          }}</span>
        </div>
        <div class="flex items-center gap-4 text-sm">
          <span class="w-20 flex-shrink-0 text-gray-500">模板编码:</span>
          <div class="flex-1 break-all font-mono text-gray-700">
            {{ template.templateCode }}
          </div>
        </div>
        <div class="flex gap-4 text-sm">
          <span class="w-20 flex-shrink-0 text-gray-500">邮件主题:</span>
          <div class="flex-1 rounded-md bg-gray-50 p-3">
            <p class="text-gray-700">{{ template.subject }}</p>
          </div>
        </div>
        <div class="flex gap-4 text-sm">
          <span class="w-20 flex-shrink-0 text-gray-500">邮件内容:</span>
          <div class="flex-1 rounded-md bg-gray-50 p-3">
            <div class="text-gray-700" v-html="template.content"></div>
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
          <!-- 收件人邮箱 -->
          <el-form-item
            label="收件人邮箱"
            prop="toEmail"
            :rules="[
              { required: true, message: '请输入收件人邮箱', trigger: 'blur' },
              {
                type: 'email',
                message: '邮箱格式不正确',
                trigger: 'blur',
              },
            ]"
          >
            <el-input
              v-model="formData.toEmail"
              placeholder="请输入接收邮件的邮箱地址"
              clearable
            >
              <template #prefix>
                <Icon name="mdi:email" class="text-gray-400" />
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
            class="mb-4 flex items-center gap-2 rounded-md bg-blue-50 p-3 text-sm text-blue-600"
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
        <span class="text-sm font-semibold text-blue-700">邮件预览</span>
      </div>
      <div class="p-4">
        <div class="space-y-4">
          <div class="rounded-md bg-white p-4 shadow-sm">
            <div class="mb-2 text-xs font-semibold text-gray-500">主题:</div>
            <div class="text-gray-700">{{ getPreviewSubject() }}</div>
          </div>
          <div class="rounded-md bg-white p-4 shadow-sm">
            <div class="mb-2 text-xs font-semibold text-gray-500">内容:</div>
            <div class="text-gray-700" v-html="getPreviewContent()"></div>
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
              <li>测试发送仅用于验证模板内容，实际发送效果以邮件服务器为准</li>
              <li>请确保邮箱地址正确，避免发送到错误的邮箱</li>
              <li>部分邮件服务器可能对测试发送有频率限制</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

