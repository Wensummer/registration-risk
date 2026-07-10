<script setup lang="ts">
import { computed } from 'vue';
import { ElDatePicker } from 'element-plus';

interface Props {
  showArrow?: boolean;
  [key: string]: any;
}

// 设置默认参数，showArrow 默认为 false
const props = withDefaults(defineProps<Props>(), {
  showArrow: false,
});

// 处理 props，把 udp-hide-arrow 加到 popperClass
const commonProps = computed(() => {
  const { showArrow, popperClass, ...rest } = props;
  const classes = popperClass ? popperClass.split(' ') : [];
  if (!showArrow) {
    classes.push('udp-hide-arrow');
  }
  return {
    ...rest,
    popperClass: classes.join(' '),
  };
});
</script>

<template>
  <ElDatePicker v-bind="commonProps">
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope || {}" />
    </template>
  </ElDatePicker>
</template>
