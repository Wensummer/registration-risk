<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { create, listTree, update } from '#/api/column-manager';

export type ColumnOptions = {
  children?: ColumnOptions[];
  id: string;
  label: string;
};

const props = defineProps<{
  addChildFlag?: any;
  editData?: any;
}>();

// 组件状态
const isEdit = computed(() => props.editData?.id);
const loading = ref(false);
const childAddedFlag = ref(false);
const formRef = ref();

// 表单数据
const formData = reactive({
  id: '',
  parentId: '',
  columnName: '',
});

const validateItemCode = (
  _: any,
  val: string,
  callback: (error?: Error) => void,
) => {
};

const columnList = ref<ColumnOptions[]>([]);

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
    prop: 'parentId',
    label: '父级节点',
    type: 'tree-select',
    data: columnList,
    props: {
      nodeKey: 'id',
      props: {
        label: 'columnName',
        value: 'id',
        children: 'children',
      },
      checkStrictly: true,
    },
  },
  {
    prop: 'columnName',
    label: '栏目名称',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入栏目名称',
    rules: [
      // { validator: validateItemCode, trigger: ['blur', 'input'] },
      {
        required: true,
        message: '请输入栏目名称',
        trigger: ['blur', 'input'],
      },
      {
        min: 2,
        max: 20,
        message: '栏目名称长度应在 2-20 个字符',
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
      ...formData,
    };
    // 模拟API调用
    const res = await (isEdit.value && !props?.addChildFlag
      ? update(submitData)
      : create(submitData));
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

// 获取父级节点下拉数据
const getColumnData = async () => {
  const res = await listTree({ id: formData.id });

  columnList.value = res || [];
};
const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

// 初始化表单数据
const initFormData = (data?: any) => {
  if (props?.addChildFlag && !childAddedFlag.value) {
    Object.assign(formData, {
      id: null,
      parentId: data.id || '',
      columnName: '',
    });
  } else if (data?.id) {
    // 保持响应式，逐个属性赋值
    Object.assign(formData, {
      id: data.id || null,
      parentId: data.parentId || '',
      columnName: data.columnName,
    });
  } else {
    // 重置表单数据
    Object.assign(formData, {
      id: null,
      parentId: '',
      columnName: '',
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
  getColumnData();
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

