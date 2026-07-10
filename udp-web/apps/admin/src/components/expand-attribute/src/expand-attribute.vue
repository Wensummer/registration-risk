<script setup lang="ts">
import { computed } from 'vue';

import { Form } from '@udp/component-ui';

const props = defineProps<{
  disabled?: boolean;
  modelValue: any[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: any[]): void;
}>();

// 表单数据
const formModel = computed({
  get: () => {
    if (props.modelValue.length === 0) {
      return {};
    }
    const model: Record<string, any> = {};
    props.modelValue.forEach((item) => {
      // 检查是否为 checkbox 类型（不区分大小写）
      if (item.fieldType.toLowerCase() === 'checkbox') {
        // 如果是 checkbox 类型，确保值是数组
        if (!item.fieldValue || item.fieldValue === '') {
          // 空字符串或空值转换为空数组
          model[item.fieldsId] = [];
        } else if (Array.isArray(item.fieldValue)) {
          // 已经是数组，直接使用
          model[item.fieldsId] = item.fieldValue;
        } else {
          // 如果值不是数组但有值，尝试转换为数组
          try {
            // 尝试解析 JSON 字符串
            const parsedValue = JSON.parse(item.fieldValue);
            model[item.fieldsId] = Array.isArray(parsedValue)
              ? parsedValue
              : [item.fieldValue];
          } catch {
            // 解析失败则将值放入数组
            model[item.fieldsId] = [item.fieldValue];
          }
        }
      } else {
        // 非 checkbox 类型，保持原样
        model[item.fieldsId] = item.fieldValue;
      }
    });
    return model;
  },
  set: (value) => {
    const modelValue: any[] = [...props.modelValue];
    Object.keys(value).forEach((key) => {
      const item = modelValue.find((item) => item.fieldsId === key);
      if (item) {
        item.fieldValue = value[key];
      }
    });
    emit('update:modelValue', modelValue);
  },
});

const formItems = computed(() => {
  return props.modelValue.map((item) => ({
    prop: item.fieldsId,
    label: item.fieldName,
    type: item.fieldType.toLowerCase(),
    options: item.fieldOption ? JSON.parse(item.fieldOption) : [],
  }));
});
</script>
<template>
  <div class="expand-attribute w-full">
    <el-collapse>
      <el-collapse-item title="扩展属性" name="1">
        <template #title>
          <div class="text-foreground text-base font-semibold">扩展属性</div>
        </template>
        <Form
          v-if="formItems.length > 0"
          :items="formItems"
          v-model="formModel"
          :show-actions="false"
          label-width="auto"
          :disabled="disabled"
        />
        <div v-else class="empty-data">
          <el-empty description="暂无数据" />
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<style scoped lang="scss">
.expand-attribute :deep(.el-form-item) {
  @extend .el-form-item !optional;

  margin-bottom: 16px;

  .el-form-item__label {
    box-sizing: border-box;
    display: inline-flex;
    flex: 0 0 auto;
    align-items: flex-start;
    height: 32px;
    padding: 0 12px 0 0;
    margin-bottom: 0;
    font-size: var(--el-form-label-font-size);
    line-height: 32px;
    color: var(--el-text-color-regular);
    text-align: right;
  }
}
</style>
