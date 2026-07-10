<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { Signature } from '#/api/seal/types';

import { computed, nextTick, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { createSignature, updateSignature } from '#/api/seal';

import SignatureEditor from './signature-editor.vue';

interface Props {
  type: 'add' | 'edit' | 'view';
  editData?: Signature;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'add',
  editData: undefined,
});

// 表单数据
const formData = ref({
  signatureName: '',
  svgData: '',
  isDefault: false,
  recordSort: 1,
  description: '',
  status: 0, // 状态：0-未启用，1-已启用
});

// 表单配置项
const formItems: FormItemConfig[] = [
  {
    prop: 'signatureName',
    label: '签名名称',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入签名名称', trigger: 'blur' },
      {
        min: 2,
        max: 100,
        message: '签名名称长度为2-100个字符',
        trigger: 'blur',
      },
    ],
  },
  {
    prop: 'recordSort',
    label: '排序',
    type: 'number',
    props: {
      min: 1,
      max: 999_999,
    },
  },
  {
    prop: 'isDefault',
    label: '设为默认',
    type: 'switch',
  },
  {
    prop: 'status',
    label: '启用状态',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '已启用',
      inactiveText: '未启用',
    },
  },
  {
    prop: 'description',
    label: '描述信息',
    type: 'textarea',
    placeholder: '请输入签名描述信息',
    gridCols: 1,
    rules: [
      {
        max: 500,
        message: '描述长度不能超过500个字符',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      rows: 3,
      maxlength: 500,
      showWordLimit: true,
    },
  },
  {
    prop: 'svgData',
    label: '签名内容',
    slot: 'svgData',
    required: true,
    rules: [{ required: true, message: '请输入签名内容', trigger: 'change' }],
  },
];

// 组件引用
const formRef = ref();
const editorRef = ref<InstanceType<typeof SignatureEditor>>();

// 计算属性
const isReadonly = computed(() => props.type === 'view');

// 初始化表单数据
const initFormData = () => {
  console.log('初始化表单数据', {
    editData: props.editData,
    type: props.type,
    hasEditData: !!props.editData?.id,
  });

  if (props.editData && props.type !== 'add' && props.editData.id) {
    // 编辑模式，加载现有数据
    formData.value.signatureName = props.editData.signatureName || '';
    formData.value.svgData = props.editData.svgData || '';
    formData.value.isDefault = props.editData.isDefault || false;
    formData.value.description = props.editData.description || '';
    formData.value.status = props.editData.status ?? 0;

    console.log('设置编辑数据:', formData.value);

    // 加载SVG到编辑器
    nextTick(() => {
      if (props.editData?.svgData) {
        console.log('加载SVG到编辑器:', props.editData.svgData);
        editorRef.value?.loadFromSVG(props.editData.svgData);
      }
    });
  } else {
    // 新建模式，重置为空数据
    formData.value.signatureName = '';
    formData.value.svgData = '';
    formData.value.isDefault = false;
    formData.value.description = '';
    formData.value.status = 0;

    console.log('重置为空数据:', formData.value);

    // 清空编辑器
    nextTick(() => {
      editorRef.value?.clearCanvas();
    });
  }
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    console.log('编辑数据变化:', newData, '类型:', props.type);
    initFormData();
  },
  { immediate: true, deep: true },
);

// 签名编辑器数据变化处理
const onSignatureChange = (signatureData: { svgData: string }) => {
  console.log('签名编辑器数据变化:', signatureData);
  formData.value.svgData = signatureData.svgData;
  signatureData.svgData && formRef.value?.clearValidate(['svgData']);
};

// 提交表单
const handleSubmit = async (): Promise<boolean> => {
  try {
    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) {
      return false;
    }

    // 验证签名内容
    if (!formData.value.svgData || editorRef.value?.isEmpty()) {
      ElMessage.warning('请先绘制签名内容');
      return false;
    }

    if (props.type === 'add') {
      await createSignature({
        signatureName: formData.value.signatureName,
        svgData: formData.value.svgData,
        isDefault: formData.value.isDefault,
        description: formData.value.description,
        recordSort: formData.value.recordSort,
        status: formData.value.status,
      });
      ElMessage.success('签名创建成功');
    } else if (props.type === 'edit' && props.editData) {
      await updateSignature({
        id: props.editData.id,
        signatureName: formData.value.signatureName,
        svgData: formData.value.svgData,
        isDefault: formData.value.isDefault,
        recordSort: formData.value.recordSort,
        description: formData.value.description,
        status: formData.value.status,
      });
      ElMessage.success('签名更新成功');
    }

    return true;
  } catch (error: any) {
    console.error('提交失败:', error);
    ElMessage.error(error.message || '操作失败');
    return false;
  }
};

// 暴露方法给父组件
defineExpose({
  handleSubmit,
});
</script>

<template>
  <div>
    <Form
      ref="formRef"
      v-model="formData"
      :items="formItems"
      :readonly="isReadonly"
      :show-actions="false"
      label-width="auto"
      @submit="handleSubmit"
    >
      <template #svgData>
        <div class="flex w-full flex-col gap-2">
          <SignatureEditor
            ref="editorRef"
            :width="482"
            :height="150"
            :readonly="isReadonly"
            @change="onSignatureChange"
          />
        </div>
      </template>
    </Form>

  </div>
</template>
