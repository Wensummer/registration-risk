<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

import { Form, type FormItemConfig } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { addSqlDic, updateSqlDic, checkDicColumnApi } from '#/api/dic';

const props = defineProps<{
  editData?: any;
}>();

// 组件状态
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);
const formRef = ref();

// 表单数据
const defaultFormData = reactive({
  sqlDicName: '',
  sqlDicSelectSql: '',
  sqlDicCode: '',
  sqlItemValueColumn: '',
  sqlDicItemCodeColumn: '',
  sqlDicDescription: '',
});

const formData = computed(() => formRef.value?.getValues());

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'sqlDicName',
    label: '字典名称',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入字典名称',
    rules: [
      { validator: validateDicName, trigger: ['blur', 'input'] },
      { required: true, message: '请输入字典名称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '字典名称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'sqlDicCode',
    label: '字典编码',
    type: 'input',
    required: true,
    trim: true,
    props: { disabled: isEdit.value },
    placeholder: '请输入字典编码',
    rules: [
      { validator: validateDicCode, trigger: ['blur', 'input'] },
      { required: true, message: '请输入字典编码', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '字典编码长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'sqlDicSelectSql',
    label: '查询sql',
    type: 'textarea',
    placeholder: '请输入查询sql',
    props: {
      rows: 3,
    },
    rules: [
      { required: true, message: '请输入查询sql', trigger: ['blur', 'input'] },
    ],
  },

  {
    prop: 'sqlItemValueColumn',
    label: '字典项值列',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入字典项值列',
    rules: [
      {
        required: true,
        message: '请输入字典项值列',
        trigger: ['blur', 'input'],
      },
      {
        min: 2,
        max: 20,
        message: '字典项值列长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'sqlDicItemCodeColumn',
    label: '字典项编码列',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入字典项编码列',
    rules: [
      {
        required: true,
        message: '请输入字典项编码列',
        trigger: ['blur', 'input'],
      },
      {
        min: 2,
        max: 20,
        message: '字典项编码长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'sqlDicDescription',
    label: '字典描述',
    type: 'textarea',
    trim: true,
    placeholder: '请输入描述信息',
    props: {
      showWordLimit: true,
      rows: 3,
      maxlength: 100,
    },
    rules: [
      {
        max: 200,
        message: '字典描述长度不能超过 200 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
]);

const validateDicCode = (_, val, callback) => {
  checkDicColumnApi({
    id: props?.editData?.id,
    dicCode: val,
    dicAttr: 'sql',
  }).then((res) => {
    if (res == -1) {
      callback(new Error('字典编码已存在'));
    } else {
      callback();
    }
  });
};

const validateDicName = (_, val, callback) => {
  checkDicColumnApi({
    id: props?.editData?.id,
    dicName: val,
    dicAttr: 'sql',
  }).then((res) => {
    if (res == -1) {
      callback(new Error('字典名称已存在'));
    } else {
      callback();
    }
  });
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
      ...formData.value,
    };
    // 模拟API调用
    const res = await (isEdit.value
      ? updateSqlDic(submitData)
      : addSqlDic(submitData));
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

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

// 初始化表单数据
const initFormData = (data?: any) => {
  console.log(data);
  if (data?.id) {
    // 保持响应式，逐个属性赋值
    Object.assign(defaultFormData, {
      id: data.id || null,
      sqlDicName: data.sqlDicName || '',
      sqlDicSelectSql: data.sqlDicSelectSql || '',
      sqlDicCode: data.sqlDicCode || '',
      sqlItemValueColumn: data.sqlItemValueColumn || '',
      sqlDicItemCodeColumn: data.sqlDicItemCodeColumn || '',
      sqlDicDescription: data.sqlDicDescription || '',
    });
    formRef.value?.setValues(defaultFormData);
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
    :initial-values="defaultFormData"
    :show-actions="false"
    label-width="auto"
    @submit="handleSubmit"
  />
</template>

