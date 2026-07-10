<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from '@udp-core/shadcn-ui';

defineOptions({
  name: 'PreferenceColorMode',
});

const modelValue = defineModel<string | undefined>('themeRadius', {
  default: '6px',
});

const items = [
  { label: '直角', value: '0px' },
  { label: '小', value: '4px' },
  { label: '标准', value: '6px' },
  { label: '大', value: '12px' },
  { label: '超大', value: '18px' },
];
</script>

<template>
  <ToggleGroup
    v-model="modelValue"
    class="gap-2"
    size="sm"
    type="single"
    variant="outline"
  >
    <template v-for="item in items" :key="item.value">
      <ToggleGroupItem
        :value="item.value"
        class="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-7 w-16 rounded-sm"
      >
        {{ item.label }}
      </ToggleGroupItem>
    </template>
  </ToggleGroup>
</template>
