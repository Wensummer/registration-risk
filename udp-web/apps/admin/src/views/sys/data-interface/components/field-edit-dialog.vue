<script setup lang="ts">
import type { Field } from '#/api/data-interface/types';

import { reactive, ref, watch } from 'vue';

import { Dialog } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

// 表单项配置
interface FormItem {
  prop: string;
  label: string;
  required?: boolean;
  placeholder?: string;
}

// 组件属性
interface Props {
  visible: boolean;
  title: string;
  field: Field;
  formItems: FormItem[];
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '编辑',
  field: () => ({ id: '', field: '', defaultValue: '' }),
  formItems: () => [
    {
      prop: 'field',
      label: '字段名称',
      required: true,
      placeholder: '请输入字段名称',
    },
    {
      prop: 'defaultValue',
      label: '默认值',
      required: true,
      placeholder: '请输入默认值',
    },
  ],
});

// 组件事件
const emit = defineEmits(['update:visible', 'save', 'cancel']);

// 表单数据
const formData = reactive<Field>({ id: '', field: '', defaultValue: '' });

// 表单规则
const rules: Record<string, any> = {};

// 动态生成表单规则
watch(
  () => props.formItems,
  (items) => {
    if (items && items.length > 0) {
      for (const item of items) {
        if (item.required) {
          rules[item.prop] = [
            {
              required: true,
              message: `请输入${item.label}`,
              trigger: 'blur',
            },
          ];
        }
      }
    }
  },
  { immediate: true, deep: true },
);

// 表单引用
const formRef = ref();

// 监听字段变化
watch(
  () => props.field,
  (val: typeof props.field) => {
    if (val) {
      // 深拷贝防止直接修改props
      Object.assign(formData, JSON.parse(JSON.stringify(val)));
    }
  },
  { immediate: true, deep: true },
);

// 监听弹窗可见性
watch(
  () => props.visible,
  (val: boolean) => {
    if (
      val && // 重置表单验证
      formRef.value
    ) {
      formRef.value.clearValidate();
    }
  },
);

// 关闭弹窗
const handleClose = () => {
  emit('update:visible', false);
  emit('cancel');
};

// 提交表单
const handleSubmit = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      emit('save', { ...formData });
      emit('update:visible', false);
    } else {
      ElMessage.error('请完善表单信息');
      return false;
    }
  });
};
</script>

<template>
  <Dialog
    :title="title"
    :model-value="visible"
    @update:model-value="(val: boolean) => emit('update:visible', val)"
    width="500px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @closed="handleClose"
    @confirm="handleSubmit"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="80px"
      label-position="right"
      status-icon
    >
      <el-form-item
        v-for="item in formItems"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        :required="item.required"
      >
        <el-input
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || `请输入${item.label}`"
        />
      </el-form-item>
    </el-form>
  </Dialog>
</template>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
