<script setup lang="ts">
import { computed } from 'vue';

interface Option {
  label?: string;
  value: number | string;
  type?: 'danger' | 'info' | 'primary' | 'success' | 'warning';
  color?: string;
}

interface Props {
  /**
   * 标签值，可以是数字或字符串
   */
  value: number | number[] | string | string[];
  /**
   * 标签选项
   */
  options?: Option[];
  /**
   * 标签大小
   */
  size?: 'default' | 'large' | 'small';
  /**
   * Tag 的主题
   */
  effect?: 'dark' | 'light' | 'plain';
  /**
   * Tag 是否为圆形
   */
  round?: boolean;
  /**
   * 是否有边框描边
   */
  hit?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  size: 'default',
  effect: 'light',
  round: false,
  hit: false,
});

const tags = computed<Option[]>(() => {
  if (!props.value && props.value !== 0) return [];
  const values =
    typeof props.value === 'string' || typeof props.value === 'number'
      ? [props.value]
      : (props.value as number[] | string[]);
  if (!props.options || props.options.length === 0)
    return values.map((v) => ({
      value: v,
      label: v,
      type: 'primary',
    })) as Option[];
  return (
    props.options?.filter(
      (option) => values?.findIndex((v) => v === option.value) !== -1,
    ) || []
  );
});
</script>

<template>
  <div class="flex items-center">
    <el-tag
      v-for="tag in tags"
      :key="tag.value"
      :type="tag.type"
      :size="size"
      :effect="effect"
      :disable-transitions="true"
      :round="round"
      :hit="hit"
      :color="tag.color"
    >
      {{ tag.label }}
    </el-tag>
  </div>
</template>

<style scoped></style>
