<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';

import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { RichEditor } from '@udp/component-ui';
import { ElMessage } from 'element-plus';

import {
  createActivity,
  getActivityDetail,
  getDepartmentOptions,
  updateActivity,
} from '#/api/activity';
import type { ActivitySaveParams, DepartmentOption } from '#/api/activity/types';
import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'ActivityEdit' });

type EditMode = 'create' | 'edit' | 'view';

const route = useRoute();
const router = useRouter();

// ==================== 模式与标题 ====================
const mode = computed<EditMode>(() => {
  const m = route.query.mode;
  return m === 'edit' || m === 'view' ? m : 'create';
});

const isView = computed(() => mode.value === 'view');

const pageTitle = computed(() => {
  if (mode.value === 'create') return '新增活动';
  if (mode.value === 'edit') return '编辑活动';
  return '查看活动';
});

// ==================== 社区下拉 ====================
const departmentOptions = ref<DepartmentOption[]>([]);

const loadDepartments = async () => {
  try {
    departmentOptions.value = await getDepartmentOptions();
  } catch {
    // 错误提示由请求拦截器统一处理
  }
};

// ==================== 表单 ====================
const formRef = ref<FormInstance>();
const detailLoading = ref(false);
const saving = ref(false);

const form = reactive({
  title: '',
  departmentId: '' as string,
  departmentName: '',
  timeRange: [] as string[],
  content: '',
});

/** 富文本去标签判空 */
const stripHtml = (html: string): string =>
  (html || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

const validateContent = (
  _rule: any,
  value: string,
  callback: (error?: Error) => void,
) => {
  if (!stripHtml(value)) {
    return callback(new Error('请输入活动内容'));
  }
  callback();
};

const rules: FormRules = {
  title: [
    { required: true, message: '请输入活动名称', trigger: 'blur' },
    { max: 30, message: '活动名称不超过 30 个字符', trigger: 'blur' },
  ],
  departmentId: [
    { required: true, message: '请选择活动社区', trigger: 'change' },
  ],
  timeRange: [
    {
      required: true,
      type: 'array',
      message: '请选择活动时间',
      trigger: 'change',
    },
  ],
  content: [{ required: true, validator: validateContent, trigger: 'blur' }],
};

const handleDepartmentChange = (val: string) => {
  const opt = departmentOptions.value.find(
    (o) => String(o.departmentId) === val,
  );
  form.departmentName = opt?.departmentName || '';
};

// ==================== 详情回填(edit / view) ====================
const loadDetail = async (id: string) => {
  detailLoading.value = true;
  try {
    const d = await getActivityDetail({ id });
    form.title = d.title || '';
    form.departmentId =
      d.departmentId != null ? String(d.departmentId) : '';
    form.departmentName = d.departmentName || '';
    form.timeRange =
      d.startTime && d.endTime ? [d.startTime, d.endTime] : [];
    form.content = d.content || '';
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    detailLoading.value = false;
  }
};

// ==================== 保存与返回 ====================
const buildSaveParams = (): ActivitySaveParams => {
  const [startTime = '', endTime = ''] = form.timeRange;
  return {
    ...(mode.value === 'edit' && route.query.id
      ? { id: String(route.query.id) }
      : {}),
    title: form.title.trim(),
    departmentId: form.departmentId,
    departmentName: form.departmentName,
    address: '',
    content: form.content,
    startTime,
    endTime,
    sortWeight: 0,
  };
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    const params = buildSaveParams();
    if (mode.value === 'edit') {
      await updateActivity(params);
      ElMessage.success('保存成功');
    } else {
      await createActivity(params);
      ElMessage.success('新增成功');
    }
    router.back();
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    saving.value = false;
  }
};

const handleBack = () => {
  router.back();
};

// ==================== 初始化 ====================
onMounted(async () => {
  await loadDepartments();
  if (mode.value !== 'create' && route.query.id) {
    await loadDetail(String(route.query.id));
  }
});
</script>

<template>
  <MainContainer :title="pageTitle">
    <div v-loading="detailLoading" class="activity-edit">
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        :disabled="isView"
        label-width="100px"
        class="activity-form"
      >
        <ElFormItem label="活动名称" prop="title">
          <ElInput
            v-model="form.title"
            placeholder="请输入"
            maxlength="30"
            show-word-limit
            class="form-input"
          />
        </ElFormItem>

        <ElFormItem label="活动社区" prop="departmentId">
          <ElSelect
            v-model="form.departmentId"
            placeholder="请选择"
            class="form-input"
            @change="handleDepartmentChange"
          >
            <ElOption
              v-for="item in departmentOptions"
              :key="item.departmentId"
              :label="item.departmentName"
              :value="String(item.departmentId)"
            />
          </ElSelect>
          <div class="field-tip">可选社区范围：本账号权限下的所有社区</div>
        </ElFormItem>

        <ElFormItem label="活动时间" prop="timeRange">
          <ElDatePicker
            v-model="form.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            class="form-input"
          />
        </ElFormItem>

        <ElFormItem label="活动内容" prop="content">
          <!-- TODO: 图片上传未配置 uploadUrl/accessToken,后续按 FileHub 接入 -->
          <RichEditor v-model="form.content" :readonly="isView" />
        </ElFormItem>
      </ElForm>

      <div class="action-bar">
        <ElButton
          v-if="!isView"
          type="primary"
          :loading="saving"
          @click="handleSubmit"
        >
          保存
        </ElButton>
        <ElButton @click="handleBack">返回</ElButton>
      </div>
    </div>
  </MainContainer>
</template>

<style scoped lang="scss">
.activity-edit {
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 100%;
  overflow: hidden;

  .activity-form {
    flex: 1;
    padding: 24px 24px 8px;
    overflow-y: auto;
    background: #fff;
    border-radius: 8px;

    .form-input {
      width: 420px;
    }

    .field-tip {
      margin-top: 4px;
      font-size: 12px;
      line-height: 1.4;
      color: var(--el-text-color-secondary);
    }
  }

  .action-bar {
    display: flex;
    flex-shrink: 0;
    gap: 12px;
    justify-content: center;
    padding: 16px 0;
  }
}
</style>
