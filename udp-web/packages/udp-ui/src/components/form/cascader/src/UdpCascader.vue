<script setup lang="ts">
import { computed } from 'vue';
import { ElCascader as Cascader } from 'element-plus';

interface Props {
  showArrow?: boolean;
  [key: string]: any;
}

// 设置默认参数，showArrow 默认为 false
const props = withDefaults(defineProps<Props>(), {
  showArrow: false,
});

// 处理 props，把 udp-hide-arrow 加到 popperClass
const cascaderProps = computed(() => {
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
  <Cascader v-bind="cascaderProps">
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope || {}" />
    </template>
  </Cascader>
</template>
