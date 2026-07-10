<script lang="ts" setup>
import type { DropdownMenuProps } from '@udp-core/shadcn-ui';
import type { TabsStyleType } from '@udp-core/typings';

import { ChevronDown } from '@udp-core/icons';
import { VbenDropdownMenu } from '@udp-core/shadcn-ui';

interface Props extends DropdownMenuProps {
  styleType: TabsStyleType;
}

defineProps<Props>();
</script>

<template>
  <VbenDropdownMenu :menus="menus" :modal="false">
    <div
      class="flex-center hover:bg-muted hover:text-foreground text-muted-foreground border-border h-full cursor-pointer border-l px-2 text-lg font-semibold"
      :class="{
        'bg-background hover:bg-background hover:text-primary w-[36px] rounded-[var(--radius)] border-none':
          styleType === 'card',
      }"
    >
      <ChevronDown class="size-4 transition-all hover:scale-125" />
    </div>
  </VbenDropdownMenu>
</template>
