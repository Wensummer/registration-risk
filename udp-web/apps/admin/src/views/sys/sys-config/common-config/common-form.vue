<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';

import { QuestionFilled } from '@element-plus/icons-vue';
import { useDebounceFn } from '@vueuse/core';
import { ElMessage, ElTooltip } from 'element-plus';

import { list, saveBatch } from '#/api/sys-config';
import { syncConfigToStorage } from '#/utils/config-sync';

/**
 * SysConfig 通用配置项
 */
export interface SysConfig {
  id?: string;
  configType?: string;
  configKey?: string;
  configName?: string;
  configKeyName?: string;
  configStatus?: number;
  configValue?: string;
  createTime?: string;
  createUser?: string;
  updateTime?: string;
  updateUser?: string;
  tenantId?: string;
  delFlag?: number;
  configOrder?: number;
  [property: string]: any;
}

const emit = defineEmits<(e: 'loading-change', val: boolean) => void>();

const data = ref<SysConfig[]>([]);
const loading = ref(false);

// fjl modify 分组配置
const groupConfig: Record<string, { label: string; span: number }> = {
  'common-base': { label: '公共', span: 8 },
  'ai-switch': { label: 'AI开关', span: 8 },
  'ai-key': { label: 'AI-key', span: 8 },
};

// 按 configType 分组
const groupedData = computed(() => {
  const groups: Record<string, SysConfig[]> = {};
  for (const item of data.value) {
    const type = item.configType || 'other';
    if (!groups[type]) groups[type] = [];
    groups[type].push(item);
  }
  // 按 groupConfig 的顺序排列
  return Object.keys(groupConfig)
    .filter((key) => groups[key])
    .map((key) => ({ type: key, items: groups[key] }));
});

// 需要输入 configValue 的配置项
const valueInputKeys = [
  'front.name',
  'map.center',
  'file.upload.url',
  'map.region',
];

// fjl modify 密钥类配置项（密码输入框）
const passwordInputKeys = [
  'smart_classification_ai_key',
  'measure_recommendation_ai_key',
  'risk_warning_ai_key',
  'file_preview_ai_key',
  'grid_daily_report_ai_key',
  'audio_to_text_ai_key',
  'attachment_to_text_ai_key',
  'smart_department_recommendation_ai_key',
  'policy_support_ai_key',
  'upload_before_audio_recognition_ai_key',
  'upload_before_image_recognition_ai_key',
  'robot_intelligent_qa_ai_key',
  'amap_web_key',
  'amap_web_security_key',
  'amap_web_service_key',
];

const isValueInput = (configKey: string) => {
  return valueInputKeys.includes(configKey);
};

const isPasswordInput = (configKey: string) => {
  return passwordInputKeys.includes(configKey);
};

const isMapCenter = (configKey: string) => {
  return configKey === 'map.center';
};

const queryList = () => {
  loading.value = true;
  emit('loading-change', true);
  list({ configType: 'common' })
    .then((res) => {
      loading.value = false;
      if (res) {
        data.value = res || [];
      } else {
        ElMessage.error('配置列表获取失败');
      }
    })
    .catch((error) => {
      loading.value = false;
      ElMessage.error(error || '配置列表获取失败');
    })
    .finally(() => {
      emit('loading-change', false);
    });
};

// 点击保存
const handleSave = useDebounceFn(() => {
  emit('loading-change', true);

  const saveData = data.value.map((item) => {
    return {
      ...item,
    };
  });

  saveBatch(saveData as unknown as [])
    .then((res) => {
      if (res) {
        ElMessage.success('保存配置成功');
        syncConfigToStorage(data.value);
        queryList();
      }
    })
    .catch((error) => {
      ElMessage.error(error || '保存配置失败');
    })
    .finally(() => {
      emit('loading-change', false);
    });
}, 500);

onMounted(() => {
  queryList();
});

defineExpose({
  queryList,
});
</script>

<template>
  <div id="outbox" class="pl-10px w-full overflow-x-hidden">
    <div v-loading="loading">
      <div v-for="group in groupedData" :key="group.type" class="mb-20px">
        <!-- 分组标题 -->
        <div class="mb-12px flex items-center text-base font-bold">
          <span class="mr-2 h-4 w-1 rounded bg-blue-500" />
          {{ groupConfig[group.type]?.label || group.type }}
        </div>
        <ElRow :gutter="20">
          <template v-for="(item, index) in group.items" :key="item.id">
            <!-- 公共区域第5个后面插入空占位，使第二行只显示2个 -->
            <ElCol v-if="group.type === 'common-base' && index === 5" :span="8" class="mb-20px" />
            <!-- AI-key: 第1行2个、第4行1个、第6行1个、第7行2个 -->
            <ElCol v-if="group.type === 'ai-key' && index === 2" :span="8" class="mb-20px" />
            <ElCol v-if="group.type === 'ai-key' && index === 9" :span="8" class="mb-20px" />
            <ElCol v-if="group.type === 'ai-key' && index === 9" :span="8" class="mb-20px" />
            <ElCol v-if="group.type === 'ai-key' && index === 13" :span="8" class="mb-20px" />
            <ElCol v-if="group.type === 'ai-key' && index === 13" :span="8" class="mb-20px" />
            <ElCol
              :span="groupConfig[group.type]?.span || 8"
              class="mb-20px p-4"
            >
            <div class="mb-2 flex items-center text-sm">
              {{ item.configName }}
              <ElTooltip
                v-if="isMapCenter(item.configKey || '')"
                content="经纬度逗号隔开，如：121.473701,31.230416"
                placement="top"
              >
                <el-icon class="ml-1 cursor-pointer text-gray-400">
                  <QuestionFilled />
                </el-icon>
              </ElTooltip>
            </div>
            <div class="flex w-full items-center justify-start pr-8">
              <!-- 输入框 -->
              <template v-if="isValueInput(item.configKey || '')">
                <el-input
                  v-model.trim="item.configValue"
                  :placeholder="`请输入${item.configName}`"
                  clearable
                  class="!flex-1"
                  :maxlength="200"
                />
              </template>
              <!-- 密码输入框 -->
              <template v-else-if="isPasswordInput(item.configKey || '') || group.type === 'ai-key'">
                <el-input
                  v-model.trim="item.configValue"
                  type="password"
                  show-password
                  :placeholder="`请输入${item.configName}`"
                  clearable
                  class="!flex-1"
                />
              </template>
              <!-- 开关 -->
              <template v-else>
                <el-switch
                  :active-value="1"
                  :inactive-value="0"
                  v-model="item.configStatus"
                />
              </template>
            </div>
            </ElCol>
          </template>
        </ElRow>
      </div>
    </div>
    <div class="flex items-center">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
