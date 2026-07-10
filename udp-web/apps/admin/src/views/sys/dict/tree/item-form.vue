<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  addDicItem,
  checkItemCode,
  getTreeDicOptions,
  updateDicItem,
} from '#/api/dic';

export type TreeDicOptions = {
  children?: TreeDicOptions[];
  id: string;
  label: string;
};

const props = defineProps<{
  addChildFlag?: any;
  dicId?: any;
  editData?: any;
}>();

// 组件状态
const isEdit = computed(() => props.editData?.id);
const loading = ref(false);
const childAddedFlag = ref(false);
const formRef = ref();

// 表单数据
const defaultFormData = reactive({
  id: '',
  dicId: props?.dicId,
  itemParentId: '',
  itemCode: '',
  itemValue: '',
  itemSort: 1,
  itemDescription: '',
});

const formData = computed(() => formRef.value?.getValues());

const validateItemCode = (
  _: any,
  val: any,
  callback: (error?: Error) => void,
) => {
  checkItemCode({
    dicId: props?.dicId,
    itemCode: val,
    id: formData.value.id,
  }).then((res) => {
    if (res == -1) {
      callback(new Error('字典项编码已存在'));
    } else {
      callback();
    }
  });
};

const treeDicList = ref<TreeDicOptions[]>([]);

// 表单配置
const formItems = reactive<FormItemConfig[]>([
  // {
  //   prop: 'itemParentId',
  //   label: '父级节点',
  //   type: 'input',
  //   placeholder: '选择父级节点',
  //   rules: [

  //   ],
  // },
  {
    prop: 'itemParentId',
    label: '父级节点',
    type: 'tree-select',
    data: treeDicList,
    props: {
      nodeKey: 'id',
      props: {
        label: 'label',
        value: 'id',
        children: 'children',
      },
      checkStrictly: true,
    },
  },
  {
    prop: 'itemCode',
    label: '字典项编码',
    type: 'input',
    required: true,
    trim: true,
    props: { disabled: isEdit.value && !props?.addChildFlag },
    placeholder: '请输入字典项编码',
    rules: [
      { validator: validateItemCode, trigger: ['blur', 'input'] },
      {
        required: true,
        message: '请输入字典项编码',
        trigger: ['blur', 'input'],
      },
      {
        // fjl modify min: 2 -> 1
        min: 1,
        max: 50,
        message: '字典项编码长度应在 1-50 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'itemValue',
    label: '字典值',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入字典值',
    rules: [
      { required: true, message: '请输入字典值', trigger: ['blur', 'input'] },
      {
        min: 1,
        max: 20,
        message: '字典名称长度应在 1-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'itemSort',
    label: '显示排序',
    type: 'number',
    required: true,
    placeholder: '请输入排序',
    props: {
      min: 1,
      max: 999_999,
    },
    rules: [
      { required: true, message: '请输入排序', trigger: ['blur', 'input'] },
    ],
  },
  {
    prop: 'itemDescription',
    label: '字典项描述',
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
        message: '字典项描述长度不能超过 200 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
]);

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
    const res = await (isEdit.value && !props?.addChildFlag
      ? updateDicItem(submitData)
      : addDicItem(submitData));
    console.log(res);
    if (res) {
      if (props?.addChildFlag) {
        childAddedFlag.value = true;
      }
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

// 获取父级节点下拉数据
const getTreeDicData = async () => {
  const res = await getTreeDicOptions({
    dicId: props?.dicId,
    id: formData.value.id,
  });
  treeDicList.value = res || [];
};
const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

// 初始化表单数据
const initFormData = (data?: any) => {
  if (props?.addChildFlag && !childAddedFlag.value) {
    Object.assign(defaultFormData, {
      dicId: props?.dicId,
      itemParentId: data.id || '',
    });
    formRef.value?.setValues(defaultFormData);
  } else {
    if (data?.id) {
      data.itemParentId = data.itemParentId === '0' ? '' : data.itemParentId;
      // 保持响应式，逐个属性赋值
      Object.assign(defaultFormData, {
        id: data.id || null,
        dicId: props?.dicId,
        itemParentId: data.itemParentId || '',
        itemCode: data.itemCode || '',
        itemValue: data.itemValue || '',
        itemSort: data.itemSort || '',
        itemDescription: data.itemDescription || '',
      });
      formRef.value?.setValues(defaultFormData);
    }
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
  getTreeDicData();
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

<style scoped lang="scss"></style>
