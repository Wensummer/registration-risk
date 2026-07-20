<script setup lang="ts">
import { computed } from 'vue';

import { Icon } from '@udp/component-ui';

interface Props {
  /**
   * 性别值，可以是数字或字符串
   * 0/female/女: 女性
   * 1/male/男: 男性
   * 其他值: 未知
   */
  value: number | string;
  /**
   * 是否显示图标
   */
  showIcon?: boolean;
  /**
   * 是否显示文本
   */
  showText?: boolean;
  /**
   * 标签大小
   */
  size?: 'default' | 'large' | 'small';
  /**
   * 是否圆角
   */
  round?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showIcon: true,
  showText: true,
  size: 'default',
  round: false,
});

// 性别类型
const genderType = computed(() => {
  const gender = String(props.value).toLowerCase();
  if (['2', 'female', '女'].includes(gender)) {
    return 'female';
  } else if (['1', 'male', '男'].includes(gender)) {
    return 'male';
  } else {
    return 'unknown';
  }
});

// 性别文本
const genderText = computed(() => {
  switch (genderType.value) {
    case 'female': {
      return '女';
    }
    case 'male': {
      return '男';
    }
    default: {
      return '未知';
    }
  }
});

// 标签类型
const tagType = computed(() => {
  switch (genderType.value) {
    case 'female': {
      return 'danger';
    }
    case 'male': {
      return 'primary';
    }
    default: {
      return 'info';
    }
  }
});

// 图标
const iconName = computed(() => {
  switch (genderType.value) {
    case 'female': {
      return 'ep:female';
    }
    case 'male': {
      return 'ep:male';
    }
    default: {
      return 'proicons:question';
    }
  }
});
</script>

<template>
  <el-tag :type="tagType" :size="size" effect="light" :round="round">
    <div class="flex items-center gap-1">
      <Icon :name="iconName" :size="16" />
      <span v-if="showText">{{ genderText }}</span>
    </div>
  </el-tag>
</template>

<style scoped>
.gender-icon {
  margin-right: 4px;
  vertical-align: middle;
}
</style>
