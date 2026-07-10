<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { Form } from '@udp/component-ui';
import { ElMessage } from 'element-plus';
import { addBaseDic, updateBaseDic, checkDicColumnApi } from '#/api/dic';

const props = defineProps<{
  editData?: any;
}>();

// 组件状态
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);
const formRef = ref();

// 表单数据
const formData = reactive({
  jobName: '',
  jobGroup: '',
  invokeTarget: '',
  cronExpression: '',
  misfirePolicy: '',
  jobConcurrent: '',
  jobStatus: '',
});

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'jobName',
    label: '任务名称',
    type: 'input',
    required: true,
    placeholder: '请输入任务名称',
    rules: [
      { validator: validateDicName, trigger: ['blur', 'input'] },
      { required: true, message: '请输入任务名称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '任务名称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'jobGroup',
    label: '任务分组',
    type: 'select',
    required: true,
    options: [{label:'默认',value: '1'},{label:'系统',value: '0'}],
  },
  {
    prop: 'invokeTarget',
    label: '调用方法',
    type: 'input',
    required: true,
    placeholder: '请输入调用方法',
    rules: [
      { validator: validateDicName, trigger: ['blur', 'input'] },
      { required: true, message: '请输入调用方法', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '调用方法长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'invokeTarget',
    label: 'cron表达式',
    type: 'input',
    required: true,
    placeholder: '请输入调用方法',
    rules: [
      { validator: validateDicName, trigger: ['blur', 'input'] },
      { required: true, message: '请输入调用方法', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '调用方法长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
]);


const validateDicName = (_, val, callback) => {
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
      ...formData,
    };
    // 模拟API调用
    const res = await (isEdit.value
      ? updateBaseDic(submitData)
      : addBaseDic(submitData));
    console.log(res);
    if (res) {
      ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
      return true;
    } else {
      ElMessage.error(res.message || '操作失败');
      return false;
    }
  } catch (error) {
    console.error('提交失败:', error);
    ElMessage.error('提交失败，请重试');
    return false;
  } finally {
    loading.value = false;
  }
};

const handleFieldChange = (prop: string, value: any) => {
  console.log('字段变化:', { prop, value });

  // 更新表单数据（使用类型断言避免TypeScript错误）
  (formData as any)[prop] = value;

  // 使用nextTick确保DOM更新后再清除验证
  nextTick(() => {
    if (
      formRef.value &&
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {
      formRef.value.clearValidate(prop);
    }
  });
};

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

// 初始化表单数据
const initFormData = (data?: any) => {
  console.log(data);
  if (data?.id) {
    // 保持响应式，逐个属性赋值
    Object.assign(formData, {
      id: data.id || null,
      jobName: data.jobName ||'',
      jobGroup: data.jobGroup ||'',
      invokeTarget: data.invokeTarget ||'',
      cronExpression: data.cronExpression ||'',
      misfirePolicy: data.misfirePolicy ||'',
      jobConcurrent: data.jobConcurrent ||'',
      jobStatus: data.jobStatus ||'',
    });
  } else {
    // 重置表单数据
    Object.assign(formData, {
      id: null,
      jobName: '',
      jobGroup: '',
      invokeTarget: '',
      cronExpression: '',
      misfirePolicy: '',
      jobConcurrent: '',
      jobStatus: '',
    });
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
  <Form
    ref="formRef"
    :items="formItems"
    v-model="formData"
    :show-actions="false"
    label-width="auto"
    @submit="handleSubmit"
    @field-change="handleFieldChange"
  />
</template>

