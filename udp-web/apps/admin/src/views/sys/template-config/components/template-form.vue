<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';

import { Dialog, Form, Icon } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  addTemplate,
  checkTempLateName,
  deleteBeforeImager,
  updateTemplate,
} from '#/api/template-config';
import { requestClient } from '#/api/request';
import { AvatarCropper } from '#/components/avatar-cropper';

const props = defineProps<{
  editData?: any;
}>();

// 组件状态
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);
const formRef = ref();
const updateAvatarVisible = ref(false);
const originImageId = ref();

// 表单数据
const formData = reactive({
  templateName: '',
  templateIcon: '',
  loginSlogan: '',
  loginDescribe: '',
  imageId: '',
  templateStatus: 0, // 是否开启：0-关 1-开（默认关闭）
});

const formValues = computed(() => formRef.value?.getValues());

// ---- 图片 blob URL 管理 ----
const avatarBlobUrl = ref('');
let currentBlobImageId = '';

async function fetchImageBlob(imageId: string): Promise<string> {
  const res = await requestClient.get(
    `/api/common/preview/file?id=${encodeURIComponent(imageId)}`,
    { responseType: 'blob', responseReturn: 'raw' },
  );
  return URL.createObjectURL(res.data);
}

watch(
  () => formData.imageId,
  async (newId) => {
    if (!newId) {
      if (avatarBlobUrl.value) URL.revokeObjectURL(avatarBlobUrl.value);
      avatarBlobUrl.value = '';
      currentBlobImageId = '';
      return;
    }
    if (newId === currentBlobImageId && avatarBlobUrl.value) return;
    if (avatarBlobUrl.value) URL.revokeObjectURL(avatarBlobUrl.value);
    currentBlobImageId = newId;
    avatarBlobUrl.value = await fetchImageBlob(newId);
  },
);

onBeforeUnmount(() => {
  if (avatarBlobUrl.value) URL.revokeObjectURL(avatarBlobUrl.value);
});
// ---- END 图片 blob URL 管理 ----

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'templateName',
    label: '登录页名称',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入登录页名称',
    rules: [
      { validator: validateTempLateName, trigger: ['blur', 'input'] },
      {
        required: true,
        message: '请输入登录页名称',
        trigger: ['blur', 'input'],
      },
      {
        min: 2,
        max: 20,
        message: '登录页名称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'loginSlogan',
    label: '登录页标题',
    type: 'input',
    trim: true,
    placeholder: '请输入登录页标题',
    props: {
      maxlength: 20,
    },
    rules: [
      {
        min: 2,
        max: 20,
        message: '登录页标题长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
      {
        validator: validateNoSpace,
        message: '登录页标题不能包含空格',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'loginDescribe',
    label: '登录页描述',
    type: 'input',
    trim: true,
    placeholder: '请输入登录页描述',
    props: {
      maxlength: 20,
    },
    rules: [
      {
        min: 2,
        max: 20,
        message: '登录页描述长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
      {
        validator: validateNoSpace,
        message: '登录页描述不能包含空格',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'templateStatus',
    label: '启用状态',
    type: 'switch',
    props: {
      'inline-prompt': true,
      activeText: '开',
      inactiveText: '关',
      activeValue: 1,
      inactiveValue: 0,
    },
  },
  {
    prop: 'imageId',
    label: '登录页背景',
    slot: 'avatar',
    rules: [{ required: true, message: '请上传登录页背景图片' }],
  },
]);

const validateTempLateName = (
  _: unknown,
  val: string,
  callback: (error?: Error) => void,
) => {
  checkTempLateName({
    id: props?.editData?.id,
    templateName: val,
  }).then((res) => {
    if (res == -1) {
      callback(new Error('模板名称已存在'));
    } else {
      callback();
    }
  });
};

// 验证不包含空格
const validateNoSpace = (
  _: unknown,
  val: string,
  callback: (error?: Error) => void,
) => {
  if (val && /\s/.test(val)) {
    callback(new Error('不能包含空格'));
  } else {
    callback();
  }
};

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) {
      ElMessage.error('请检查表单数据');
      return false;
    }

    const submitData = {
      ...formValues.value,
    };
    // 模拟API调用
    const res = await (isEdit.value
      ? updateTemplate(submitData)
      : addTemplate(submitData));
    if (res) {
      ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};
const avatarCropperRef = ref();
const beforeImageBusinessId = ref();
const avatarCommitLoading = ref(false);

const updateAvatarCommit = async () => {
  avatarCommitLoading.value = true;
  try {
  // 删除之前上传的图片
  if (
    formValues.value.imageId &&
    originImageId.value !== formValues.value.imageId
  ) {
    deleteBeforeImager({ id: formValues.value.imageId });
  }
  const imageId = await avatarCropperRef.value.getImageId();
  if (imageId) {
    formRef.value?.setValue('imageId', imageId);
    // 同步更新 formData 以触发 blob URL watch
    formData.imageId = imageId;

    await nextTick();

    if (typeof formRef.value?.clearValidate === 'function') {
      formRef.value?.clearValidate('imageId');
    }

    if (typeof formRef.value?.validateField === 'function') {
      formRef.value?.validateField('imageId');
    }
  }

  updateAvatarVisible.value = false;
  } finally {
    avatarCommitLoading.value = false;
  }
};
const updateAvatarClose = () => {
  updateAvatarVisible.value = false;
};

// 初始化表单数据
const initFormData = (data?: any) => {
  if (data?.id) {
    beforeImageBusinessId.value = data.id;
    // 保持响应式，逐个属性赋值
    Object.assign(formData, {
      id: data.id || null,
      templateName: data.templateName || '',
      templateIcon: data.templateIcon || '',
      loginSlogan: data.loginSlogan || '',
      loginDescribe: data.loginDescribe || '',
      templateStatus: data.templateStatus ?? 0,
      imageId: data.imageId || null,
    });
    originImageId.value = data.imageId;
  }
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    console.log('编辑数据变化:', newData);
    initFormData(newData);
  },
  { immediate: true, deep: true },
);

// 生命周期
onMounted(() => {
  console.log('表单组件已挂载');
  // 初始化数据已在watch中处理
});

// 重置表单
const resetForm = () => {
  // 重置表单数据
  initFormData();

  // 清除表单验证
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

defineExpose({
  handleSubmit,
  handleCancel,
  resetForm,
  initFormData,
});
</script>

<template>
  <div class="h-full w-full">
    <Form
      ref="formRef"
      :items="formItems"
      :initial-values="formData"
      :show-actions="false"
      label-width="auto"
      @submit="handleSubmit"
    >
      <!-- 登录页背景 -->
      <template #avatar="{ model }">
        <div class="w-full">
          <div
            class="hover:border-primary group flex aspect-[16/9] w-full items-center justify-center rounded-[var(--radius)] border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
            @click="updateAvatarVisible = true"
          >
            <!-- 旧方式：:src="avatar" 直接拼接 URL -->
            <img
              v-if="avatarBlobUrl"
              :src="avatarBlobUrl"
              class="h-full w-full rounded-[var(--radius)]"
            />
            <Icon
              v-else
              name="ep:plus"
              class="group-hover:text-primary h-8 w-8"
            />
          </div>
          <div class="text-muted-foreground mt-2 text-xs">
            限制图片格式为png, jpg, jpeg，不得超过10MB
          </div>
        </div>
      </template>
    </Form>
    <Dialog
      v-model="updateAvatarVisible"
      title="背景图设计"
      icon="mdi:crop-rotate"
      width="800px"
      :confirm-loading="avatarCommitLoading"
      @confirm="updateAvatarCommit"
      @closed="updateAvatarClose"
    >
      <!-- 旧方式：:url="avatar" 直接拼接 URL -->
      <AvatarCropper
        ref="avatarCropperRef"
        :url="avatarBlobUrl"
        :crop-box-width="320"
        :crop-box-height="180"
        box-width="100%"
        :box-height="400"
        :show-result="false"
      />
    </Dialog>
  </div>
</template>

