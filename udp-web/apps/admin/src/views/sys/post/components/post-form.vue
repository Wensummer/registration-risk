<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { listDepartment } from '#/api/department';
import { addPost, updatePost } from '#/api/post';
import { ExpandAttribute } from '#/components/expand-attribute';

interface Props {
  editData?: any;
  expandFields?: any[];
}

const props = withDefaults(defineProps<Props>(), {
  editData: () => ({}),
  expandFields: () => [],
});

// 组件状态
const loading = ref(false);
const formRef = ref();

// 表单数据
const initialValues = reactive<{
  departId: string;
  extendValues: any[];
  postCode: string;
  postName: string;
  postSort: number;
}>({
  departId: '',
  postCode: '',
  postName: '',
  postSort: 1,
  extendValues: [],
});

const extendValues = ref<any[]>([]);

// 加载部门树数据
const loadNode = (node: any, resolve: (data: any[]) => void) => {
  listDepartment({ departId: (node as any)?.data?.id, status: 1 }).then(
    (res) => {
      resolve(
        res?.length > 0
          ? res.map((item: any) => {
              return {
                ...item,
                isLeaf: !item.hasChild,
              };
            })
          : [],
      );
    },
  );
};
const cacheData = ref<any[]>([]);

// 表单配置
const formItems = reactive<FormItemConfig[]>([
  {
    prop: 'departId',
    label: '归属机构',
    type: 'tree-select',
    required: true,
    placeholder: '请选择归属机构',
    rules: [
      {
        required: true,
        message: '请选择归属机构',
        trigger: ['change'],
      },
    ],
    slot: 'departId',
  },
  {
    prop: 'postCode',
    label: '岗位编码',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入',
    rules: [
      { required: true, message: '请输入岗位编码', trigger: ['blur', 'input'] },
      {
        min: 1,
        max: 20,
        message: '岗位编码不能超过20个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'postName',
    label: '岗位名称',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入',
    rules: [
      { required: true, message: '请输入岗位名称', trigger: ['blur', 'input'] },
      {
        min: 1,
        max: 20,
        message: '岗位名称不能超过20个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'postSort',
    label: '排序号',
    type: 'number',
    required: true,
    placeholder: '请输入',
    rules: [
      { required: true, message: '请输入排序号', trigger: ['blur', 'change'] },
    ],
    props: {
      min: 1,
      max: 999_999,
    },
  },
  {
    prop: 'extendValues',
    label: '',
    formItemProps: {
      labelPosition: 'top',
    },
    slot: 'extendValues',
  },
]);

// 提交表单
const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) {
      ElMessage.error('请检查表单数据');
      return false;
    }

    const formValues = formRef.value?.getValues();

    // 准备提交的数据
    const submitData = {
      ...formValues,
      extendValues: extendValues.value?.filter((item) => item.fieldValue) || [],
    };

    // 调用API
    await (props.editData?.id ? updatePost(submitData) : addPost(submitData));

    ElMessage.success(props.editData?.id ? '更新成功!' : '创建成功!');
    return true;
  } catch {
    return false;
  } finally {
    loading.value = false;
  }
};

// 初始化表单数据
const initFormData = () => {
  if (props.editData?.id) {
    Object.assign(initialValues, props.editData);
    cacheData.value = [
      {
        id: props.editData.departId,
        departName: props.editData.departName,
      },
    ];
    // 初始化扩展属性值映射
    if (props.editData.extendValues) {
      extendValues.value =
        props.expandFields.map((item) => ({
          fieldsId: item.id,
          fieldName: item.fieldName,
          fieldValue:
            props.editData.extendValues.find(
              (_item: any) => _item.fieldsId === item.id,
            )?.fieldValue || '',
          fieldOption: item.fieldOption,
          fieldType: item.fieldType,
        })) || [];
    }
  } else if (props.expandFields?.length) {
    extendValues.value = props.expandFields.map((item) => ({
      fieldsId: item.id,
      fieldName: item.fieldName,
      fieldValue: '',
      fieldOption: item.fieldOption,
      fieldType: item.fieldType,
    }));
  }
};

// 监听props变化
watch(() => props.editData, initFormData, { immediate: true, deep: true });

defineExpose({
  handleSubmit,
});
</script>

<template>
  <div
    class="text-foreground mb-4 border-b border-gray-200 pb-2 text-base font-semibold"
  >
    基础信息
  </div>
  <Form
    ref="formRef"
    :items="formItems"
    :initial-values="initialValues"
    :show-actions="false"
    label-width="auto"
    @submit="handleSubmit"
  >
    <template #departId="{ model }">
      <el-tree-select
        v-model="model.departId"
        lazy
        :load="loadNode"
        node-key="id"
        check-strictly
        :show-arrow="false"
        :props="{
          children: 'children',
          label: 'departName',
          value: 'id',
          isLeaf: 'isLeaf',
        }"
        :cache-data="cacheData"
      />
    </template>
    <!-- 自定义扩展属性插槽 -->
    <template #extendValues>
      <ExpandAttribute v-model="extendValues" />
    </template>
  </Form>
</template>

