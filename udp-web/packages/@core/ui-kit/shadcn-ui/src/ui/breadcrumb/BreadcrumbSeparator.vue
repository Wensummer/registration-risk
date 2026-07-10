<script lang="ts" setup>
import { cn } from '@udp-core/shared/utils';

import { ChevronRight } from 'lucide-vue-next';

const props = defineProps<{
  class?: any;
}>();
</script>

<template>
  <li
    :class="cn('[&>svg]:size-3.5', props.class)"
    aria-hidden="true"
  >
    <slot>
      <ChevronRight />
    </slot>
  </li>
</template>
