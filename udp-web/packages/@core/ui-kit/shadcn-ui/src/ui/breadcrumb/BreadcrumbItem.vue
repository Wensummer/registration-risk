<script lang="ts" setup>
import { cn } from '@udp-core/shared/utils';

const props = defineProps<{
  class?: any;
}>();
</script>

<template>
  <component
    :is="'li'"
    :class="
      cn('hover:text-foreground inline-flex items-center gap-1.5', props.class)
    "
  >
    <slot></slot>
  </component>
</template>
