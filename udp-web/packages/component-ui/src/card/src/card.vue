<script setup lang="ts">
import type { CardData, CardOptions } from './types';

import { computed, ref } from 'vue';

import { IconButton } from '../../icon-button';

import { Icon } from '../../icon';

interface Props {
  cardOptions: CardOptions;
  data: CardData;
  index?: number;
}
const props = withDefaults(defineProps<Props>(), {
  cardOptions: () => ({
    title: '',
    columns: [],
    onItemClick: () => {},
  }),
  data: () => ({}),
  index: 0,
});

const iconInfo = computed(() => {
  if (typeof props.cardOptions?.icon === 'string') {
    return {
      name: props.cardOptions.icon,
      color: 'white',
      size: 22,
      backgroundColor: 'var(--el-color-primary)',
    };
  }
  return {
    name:
      props.cardOptions?.icon?.name ||
      'material-symbols:cards-stack-outline-rounded',
    color: props.cardOptions?.icon?.color || 'white',
    size: props.cardOptions?.icon?.size || 22,
    backgroundColor:
      props.cardOptions?.icon?.backgroundColor || 'var(--el-color-primary)',
  };
});

const isHover = ref(false);
</script>
<template>
  <div
    class="card-container bg-background border-border/100 relative w-full cursor-pointer overflow-hidden rounded-[calc(var(--radius)+6px)] border-[1px] shadow-sm transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl"
    @click.stop="
      cardOptions.onItemClick && cardOptions.onItemClick(data, index)
    "
    @mouseenter="isHover = true"
    @mouseleave="isHover = false"
  >
    <slot name="card-item" v-bind="{ row: data, $index: index }">
      <div
        class="w-full p-4"
        :class="cardOptions.showActions ? 'pb-0' : 'pb-4'"
      >
        <!-- 卡片标题 -->
        <slot name="card-title" v-bind="{ row: data, $index: index }">
          <div class="mb-3 flex w-full items-center gap-2">
            <!-- 图标 -->
            <slot name="card-icon" v-bind="{ row: data, $index: index }">
              <div
                class="bg-primary text-primary-foreground flex h-6 w-6 items-center justify-center rounded-[var(--radius)]"
                :style="{
                  backgroundColor: iconInfo.backgroundColor,
                }"
              >
                <Icon
                  :name="iconInfo.name"
                  :size="14"
                  :color="iconInfo.color"
                />
              </div>
            </slot>
            <el-tooltip
              :content="String(data[cardOptions.title] || '')"
              :disabled="!data[cardOptions.title] || String(data[cardOptions.title]).length <= 20"
              placement="top"
            >
              <div class="card-title-text text-base font-semibold">
                {{ data[cardOptions.title] }}
              </div>
            </el-tooltip>
          </div>
        </slot>
        <!-- 卡片内容 -->
        <div class="flex flex-wrap gap-2">
          <div
            v-for="column in (cardOptions.columns || []).filter(
              (col) => col !== null && col !== undefined,
            )"
            :key="column.prop"
            class="flex items-center gap-2"
            :class="column.className"
          >
            <span
              class="font-regular text-muted-foreground text-xs leading-[17px]"
            >
              {{ column.label }}
            </span>
            <el-tooltip
              v-if="!column.render"
              :content="String(data[column.prop || ''] || '')"
              :disabled="!data[column.prop || ''] || String(data[column.prop || '']).length <= 30"
              placement="top"
            >
              <span class="card-column-text font-regular text-foreground text-xs leading-[17px]">
                {{ data[column.prop || ''] }}
              </span>
            </el-tooltip>
            <span
              v-else
              class="font-regular text-foreground text-xs leading-[17px]"
            >
              <component
                :is="column.render"
                v-bind="{ row: data, $index: index }"
              />
            </span>
          </div>
        </div>
        <!-- 卡片徽章 -->
        <div v-if="cardOptions.badge" class="absolute right-0 top-0">
          <template v-if="cardOptions.badge.render">
            <component
              :is="cardOptions.badge.render"
              v-bind="{ row: data, $index: index }"
            />
          </template>
          <div
            v-else
            class="c-white h-full w-full rounded-es-md bg-[var(--udp-color-primary-light-5)] px-2 py-1 text-sm"
          >
            {{ data[cardOptions.badge.prop || ''] }}
          </div>
        </div>
        <!-- 卡片操作 -->
        <div
          v-if="cardOptions.showActions"
          class="card-actions mt-2 flex h-[48px] gap-2 border-t-[1px] border-[#E7E7E7] py-2"
        >
          <slot
            name="card-actions"
            v-bind="{ row: data, $index: index, isHover }"
          >
            <IconButton
              v-if="cardOptions.isEdit && cardOptions.onEdit"
              :type="isHover ? 'primary' : 'default'"
              link
              class="card-action-btn"
              @click.stop="cardOptions.onEdit(data, index)"
              icon-type="edit"
            >
              编辑
            </IconButton>
            <IconButton
              v-if="cardOptions.isView && cardOptions.onView"
              :type="isHover ? 'primary' : 'default'"
              link
              class="card-action-btn"
              @click.stop="cardOptions.onView(data, index)"
              icon-type="view"
            >
              查看
            </IconButton>
            <el-popconfirm
              v-if="cardOptions.isDelete && cardOptions.onDelete"
              title="确定要删除这条数据吗？"
              @confirm="cardOptions.onDelete(data, false)"
            >
              <template #reference>
                <IconButton
                  :type="isHover ? 'danger' : 'default'"
                  link
                  class="card-delete-btn"
                  icon-type="delete"
                  @click.stop
                >
                  删除
                </IconButton>
              </template>
            </el-popconfirm>
          </slot>
        </div>
      </div>
    </slot>
  </div>
</template>

<style scoped lang="scss">
/* 卡片容器基础样式 */
.card-container {
  // 只设置渐变背景
  background: linear-gradient(180deg, #f3f8ff 0%, #fff 50%);

  // 使用 ::before 伪元素添加模糊的图片背景
  &::before {
    position: absolute;
    top: -35px;
    right: -22px;
    z-index: 0; // 确保在内容下方
    width: 135px; // 图片占据的宽度
    height: 135px;
    pointer-events: none; // 确保伪元素不影响点击事件
    content: '';
    background-image: url('data:image/png;base64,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');
    background-repeat: no-repeat;
    background-position: top right;
    background-size: contain;
    opacity: 0.07; // 可选：降低透明度让效果更柔和
  }

  // 确保内容在伪元素上方
  > * {
    position: relative;
    z-index: 1;
  }

  /* 标题文本省略 */
  .card-title-text {
    flex: 1;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* 列文本省略 */
  .card-column-text {
    display: inline-block;
    max-width: 200px; // 可根据需要调整最大宽度
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* 卡片hover状态 */
  &:hover {
    @apply border-border/90 shadow-xl;

    background: linear-gradient(180deg, #eff5ff 0%, #fafcff 100%);

    // hover 时可以调整模糊效果
    &::before {
      opacity: 0.2; // hover 时降低透明度
    }
  }
}

.dark .card-container {
  @apply dark:bg-gradient-to-tr dark:from-gray-800 dark:to-gray-950;

  &:hover {
    @apply dark:from-gray-700 dark:to-gray-950;
  }
}
</style>
