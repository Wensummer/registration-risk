<script setup lang="ts">
import type { Parameter } from '#/api/data-interface/types';

import { computed, reactive, ref, watch } from 'vue';

import { Dialog } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

// 表单项配置
interface FormItem {
  prop: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  type?: string; // input, select, switch
  options?: Array<{ label: string; value: boolean | number | string }>;
}

// 组件属性
interface Props {
  visible: boolean;
  title: string;
  parameter: Parameter;
  formItems: FormItem[];
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '编辑',
  parameter: () => ({ id: '', field: '', dataType: 'varchar' }),
  formItems: () => [
    {
      prop: 'field',
      label: '参数名称',
      required: true,
      placeholder: '请输入参数名称',
    },
    {
      prop: 'dataType',
      label: '参数类型',
      required: true,
      type: 'select',
      options: [
        { label: '字符串', value: 'varchar' },
        { label: '整型', value: 'int' },
        { label: '日期时间', value: 'datetime' },
        { label: '浮点型', value: 'decimal' },
      ],
    },
    { prop: 'defaultValue', label: '默认值', placeholder: '请输入默认值' },
    { prop: 'required', label: '必填', type: 'switch' },
    {
      prop: 'description',
      label: '参数说明',
      placeholder: '请输入参数说明',
      type: 'textarea',
    },
  ],
});

// 组件事件
const emit = defineEmits(['update:visible', 'save', 'cancel']);

// 表单数据
const formData = reactive<Parameter>({
  id: '',
  field: '',
  dataType: 'varchar',
});

// 使用计算属性动态生成表单规则
const rules = computed(() => {
  const baseRules: Record<string, any> = {};

  // 处理基本必填项
  if (props.formItems && props.formItems.length > 0) {
    for (const item of props.formItems) {
      if (item.required) {
        baseRules[item.prop] = [
          {
            required: true,
            message: `请输入${item.label}`,
            trigger: item.type === 'select' ? 'change' : 'blur',
          },
        ];
      }
    }
  }

  // 如果必填开关打开，为默认值添加必填校验
  if (formData.required === true) {
    console.log('添加默认值必填校验'); // 调试日志
    baseRules.defaultValue = [
      {
        required: true,
        message: '请输入默认值',
        trigger: 'blur',
      },
    ];
  }

  return baseRules;
});

// 表单引用
const formRef = ref();

// 监听参数变化
watch(
  () => props.parameter,
  (val: typeof props.parameter) => {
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

// 监听必填开关变化，触发表单验证
watch(
  () => formData.required,
  () => {
    console.log('必填状态变更:', formData.required);
    // 延迟一下确保DOM更新完成
    setTimeout(() => {
      if (formRef.value) {
        formRef.value.validateField('defaultValue');
      }
    }, 0);
  },
);

// 关闭弹窗
const handleClose = () => {
  emit('update:visible', false);
  emit('cancel');
};

// 提交表单
const handleSubmit = () => {
  // 手动触发一次验证，确保规则已更新
  if (formData.required === true && !formData.defaultValue) {
    ElMessage.error('参数设置为必填时，默认值也必须填写');
    return;
  }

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
        :required="
          item.required ||
          (item.prop === 'defaultValue' && formData.required === true)
        "
      >
        <!-- 输入框 -->
        <el-input
          v-if="!item.type || item.type === 'input'"
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || `请输入${item.label}`"
        />

        <!-- 文本域 -->
        <el-input
          v-else-if="item.type === 'textarea'"
          v-model="formData[item.prop]"
          :placeholder="item.placeholder || `请输入${item.label}`"
          type="textarea"
          :rows="3"
        />

        <!-- 下拉选择 -->
        <el-select
          v-else-if="item.type === 'select'"
          v-model="formData[item.prop]"
          :show-arrow="false"
          :placeholder="item.placeholder || `请选择${item.label}`"
          style="width: 100%"
        >
          <el-option
            v-for="option in item.options"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>

        <!-- 开关 -->
        <el-switch
          v-else-if="item.type === 'switch'"
          v-model="formData[item.prop]"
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
