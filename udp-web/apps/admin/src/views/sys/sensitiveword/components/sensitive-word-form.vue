<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { Form, type FormItemConfig } from '@udp/component-ui';
import { ElMessage } from 'element-plus';
import { addSensitiveWord, updateSensitiveWord } from '#/api/sensitiveword';

const props = defineProps<{
  editData?: any;
  typeList?: any[];
  currentType?: any;
}>();

// 组件状态
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);
const formRef = ref();

// 表单数据
const defaultFormData = reactive({
  id: '',
  senTypeId: '',
  senContent: '',
  senReplace: '',
});

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'senTypeId',
    label: '敏感词类型',
    type: 'select',
    required: true,
    placeholder: '请选择敏感词类型',
    options:
      props.typeList?.map((type) => ({
        label: type.senTypeName,
        value: type.id,
      })) || [],
    rules: [{ required: true, message: '请选择敏感词类型', trigger: 'change' }],
  },
  {
    prop: 'senContent',
    label: '敏感词内容',
    type: 'input',
    required: true,
    placeholder: '请输入敏感词内容',
    trim: true,
    rules: [
      { required: true, message: '请输入敏感词内容', trigger: 'blur' },
      { min: 1, max: 20, message: '敏感词内容长度在 1 到 20 个字符', trigger: 'blur' },
    ],
  },
  {
    prop: 'senReplace',
    label: '替换内容',
    type: 'input',
    required: false,
    placeholder: '请输入替换内容',
    rules: [
      { max: 20, message: '替换内容长度不能超过 20 个字符', trigger: 'blur' },
    ],
  },
]);

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) {
      return false;
    }

    const submitData = formRef.value?.getValues();
    console.log('提交的表单数据:', submitData);
    console.log('当前模式:', isEdit.value ? '编辑' : '新增');

    // 调用API
    await (isEdit.value
      ? updateSensitiveWord(submitData)
      : addSensitiveWord(submitData));
    ElMessage.success(isEdit.value ? '更新敏感词成功!' : '创建敏感词成功!');
    return true;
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

// 初始化表单数据
const initFormData = (data?: any) => {
  if (data?.id) {
    // 保持响应式，逐个属性赋值
    Object.assign(defaultFormData, {
      id: data.id || '',
      senTypeId: data.senTypeId || '',
      senContent: data.senContent || '',
      senReplace: data.senReplace || '',
    });
  } else {
    // 重置表单数据
    Object.assign(defaultFormData, {
      id: '',
      senTypeId: props.currentType?.id || '',
      senContent: '',
      senReplace: '',
    });
  }
  formRef.value?.setValues(defaultFormData);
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

// 监听当前选中类型变化
watch(
  () => props.currentType,
  (newType) => {
    if (!isEdit.value) {
      defaultFormData.senTypeId = newType?.id || '';
      formRef.value?.setValue('senTypeId', newType?.id || '');
    }
  },
);

// 重置表单
const resetForm = () => {
  // 重置表单数据
  initFormData();
  // 清除表单验证
  formRef.value?.clearValidate();
};

defineExpose({
  handleSubmit,
  handleCancel,
  resetForm,
  initFormData,
});
</script>

<template>
  <Form
    ref="formRef"
    :items="formItems"
    :initial-values="defaultFormData"
    :show-actions="false"
    label-width="100px"
    label-position="left"
    @submit="handleSubmit"
  />
</template>
