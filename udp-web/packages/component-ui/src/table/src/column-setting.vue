<script setup lang="ts">
import type { TableColumn } from './types';

import { computed, nextTick, ref, watch } from 'vue';

import { ElMessage, ElMessageBox } from 'element-plus';
import draggable from 'vuedraggable';

import { Drawer } from '../../drawer';
import { Icon } from '../../icon';

interface ColumnSettingItem extends TableColumn {
  required?: boolean;
  visible: boolean;
}

interface Props {
  columns: TableColumn[];
  modelValue: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save', columns: TableColumn[]): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const localColumns = ref<ColumnSettingItem[]>([]);
const originalColumns = ref<ColumnSettingItem[]>([]);
const openingSnapshot = ref<ColumnSettingItem[]>([]); // 打开时的状态快照
const isDragging = ref(false);

// 初始化列数据
const initColumns = () => {
  const columns = props.columns.map((col, index) => ({
    ...col,
    visible: !col.hidden,
    required:
      ['action', 'index', 'selection'].includes(col.type || '') ||
      ['id', 'name', 'title'].includes(col.prop || ''), // 根据实际业务调整必须列
    originalIndex: index,
  }));

  localColumns.value = [...columns];
  originalColumns.value = [...columns];
};

// 监听抽屉打开状态，保存打开时的快照
watch(visible, (newVisible) => {
  if (newVisible) {
    // 抽屉打开时，保存当前状态作为快照
    openingSnapshot.value = JSON.parse(JSON.stringify(localColumns.value));
  }
});

// 监听columns变化
watch(() => props.columns, initColumns, { immediate: true, deep: true });

// 处理列显隐变化
const handleColumnVisibleChange = (
  column: ColumnSettingItem,
  visible: boolean,
) => {
  column.visible = visible;
};

// 全选
const handleSelectAll = () => {
  let changedCount = 0;
  localColumns.value.forEach((col) => {
    if (!col.fixed && !col.required && !col.visible) {
      col.visible = true;
      changedCount++;
    }
  });

  if (changedCount > 0) {
    ElMessage.success(`已选中 ${changedCount} 个列`);
  } else {
    ElMessage.info('所有可选列已经是选中状态');
  }
};

// 全不选
const handleSelectNone = () => {
  let changedCount = 0;
  localColumns.value.forEach((col) => {
    if (!col.fixed && !col.required && col.visible) {
      col.visible = false;
      changedCount++;
    }
  });

  if (changedCount > 0) {
    ElMessage.success(`已取消选中 ${changedCount} 个列`);
  } else {
    ElMessage.info('所有可选列已经是取消选中状态');
  }
};

// 拖拽移动限制
const onMove = (evt: any) => {
  // 不允许拖拽固定列
  if (
    evt.dragged?.dataset &&
    localColumns.value[evt.draggedContext.index]?.fixed
  ) {
    return false;
  }
  // 不允许将非固定列拖拽到固定列的位置
  const relatedElement = localColumns.value[evt.relatedContext.index];
  if (relatedElement?.fixed) {
    return false;
  }
  return true;
};

// 重置
const handleReset = () => {
  // 完全重新初始化列数据，回到真正的初始状态
  const resetColumns = props.columns.map((col, index) => ({
    ...col,
    visible: !col.hidden, // 使用原始的hidden状态
    required:
      ['action', 'index', 'selection'].includes(col.type || '') ||
      ['id', 'name', 'title'].includes(col.prop || ''),
    originalIndex: index,
  }));

  // 检查是否有变化
  const hasChanges =
    JSON.stringify(localColumns.value) !== JSON.stringify(resetColumns);

  if (!hasChanges) {
    ElMessage.info('当前已经是初始设置，无需重置');
    return;
  }

  localColumns.value = [...resetColumns];

  // 重置后更新快照，避免用户取消时又恢复到重置前的状态
  openingSnapshot.value = JSON.parse(JSON.stringify(resetColumns));

  // 使用nextTick确保DOM更新完成
  nextTick(() => {
    ElMessage.success('已重置为初始设置');
  });
};

// 取消
const handleCancel = () => {
  // 恢复到打开抽屉时的状态，而不是上次保存的状态
  if (openingSnapshot.value.length > 0) {
    localColumns.value = JSON.parse(JSON.stringify(openingSnapshot.value));
    ElMessage.info('已取消所有未保存的更改');
  }
  visible.value = false;
};

// 保存
const handleSave = () => {
  // 检查是否至少有一列可见
  const visibleColumns = localColumns.value.filter((col) => col.visible);
  if (visibleColumns.length === 0) {
    ElMessage.warning('至少需要显示一列');
    return;
  }

  // 转换为TableColumn格式并保持顺序
  const savedColumns = localColumns.value.map((col) => ({
    ...col,
    hidden: !col.visible,
  }));

  // 更新原始数据 - 保存成功后的状态成为新的基准状态
  originalColumns.value = JSON.parse(JSON.stringify(localColumns.value));

  emit('save', savedColumns);
  // visible.value = false;

  // ElMessage.success('列设置已保存');
};

// 关闭前确认
const handleClose = (done: () => void) => {
  // 检查是否有未保存的更改 - 与打开时的状态比较
  const hasChanges =
    JSON.stringify(localColumns.value) !==
    JSON.stringify(openingSnapshot.value);

  if (hasChanges) {
    ElMessageBox.confirm('有未保存的更改，确定要关闭吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        // 恢复到打开时的状态
        localColumns.value = JSON.parse(JSON.stringify(openingSnapshot.value));
        done();
      })
      .catch(() => {
        // 取消关闭
      });
  } else {
    done();
  }
};
</script>

<template>
  <Drawer
    v-model="visible"
    title="列设置"
    icon="mdi:settings"
    :size="400"
    :before-close="handleClose"
    @confirm="handleSave"
    @cancel="handleCancel"
    confirm-text="保存"
    cancel-text="取消"
  >
    <div class="column-setting w-full h-full flex flex-col">
      <!-- 优化后的顶部操作区域 -->
      <div
        class="operation-header dark:bg-background mb-5 rounded-[var(--radius)] border border-gray-200 p-4 dark:border-gray-700"
      >
        <div class="mb-3 flex items-center font-[500]">
          <Icon name="ep:info-filled" class="text-primary mr-2" size="16" />
          <span class="text-muted-foreground text-sm"
            >拖拽调整列顺序，勾选控制列显示</span
          >
        </div>
        <div class="batch-actions flex justify-start gap-2 pl-6">
          <el-button type="primary" plain @click="handleSelectAll">
            <Icon name="ep:check" class="mr-1" size="14" />
            全选
          </el-button>
          <el-button plain @click="handleSelectNone">
            <Icon name="ep:close" class="mr-1" size="14" />
            全不选
          </el-button>
          <el-button plain @click="handleReset">
            <Icon name="ep:refresh" class="mr-1" size="14" />
            重置
          </el-button>
        </div>
      </div>

      <div class="column-list flex-1">
        <draggable
          v-model="localColumns"
          item-key="prop"
          handle=".drag-handle"
          :animation="200"
          ghost-class="ghost"
          :move="onMove"
          @start="isDragging = true"
          @end="isDragging = false"
        >
          <template #item="{ element, index }">
            <div
              class="column-item"
              :class="{
                'is-dragging': isDragging,
                'is-disabled': element.fixed,
              }"
            >
              <div
                class="bg-background mb-2 flex items-center justify-between rounded-md border border-gray-200 p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="drag-handle flex h-4 w-4 cursor-move items-center justify-center text-gray-400 hover:text-gray-600"
                    :class="{ 'cursor-not-allowed opacity-50': element.fixed }"
                  >
                    <Icon name="ep:operation" />
                  </div>

                  <el-checkbox
                    v-model="element.visible"
                    :disabled="element.required || element.fixed"
                    @change="handleColumnVisibleChange(element, $event)"
                  />

                  <span class="column-label text-sm">{{ element.label }}</span>

                  <el-tag v-if="element.fixed" size="small" type="info">
                    固定
                  </el-tag>
                  <el-tag v-if="element.required" size="small" type="warning">
                    必须
                  </el-tag>
                </div>
              </div>
            </div>
          </template>
        </draggable>
      </div>
    </div>
  </Drawer>
</template>

<style scoped lang="scss">
.column-setting {
  .operation-header {
    background-color: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);

    .batch-actions {
      .el-button {
        height: 28px;
        font-size: 12px;
        border-radius: 6px;
        transition: all 0.2s;

        // &:hover {
        //   box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
        //   transform: translateY(-1px);
        // }
      }
    }
  }

  .column-list {
    // max-height: calc(60vh - 80px);
    padding: 8px 4px 0;
    overflow-y: auto;

    /* 自定义滚动条样式 */
    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: #f1f5f9;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;

      &:hover {
        background: #94a3b8;
      }
    }
  }

  .column-item {
    &.is-dragging {
      opacity: 0.8;
    }

    &.is-disabled {
      .drag-handle {
        cursor: not-allowed;
        opacity: 0.5;
      }
    }

    .flex.items-center.justify-between {
      border-radius: 6px;
      transition: all 0.2s ease;

      &:hover {
        box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
        transform: translateY(-1px);
      }
    }

    .drag-handle {
      transition: all 0.2s ease;

      &:hover {
        // color: #3b82f6 !important;
        transform: scale(1.1);
      }
    }

    // .el-checkbox {
    //   :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
    //     background-color: #3b82f6;
    //     border-color: #3b82f6;
    //   }
    // }

    .el-tag {
      height: 20px;
      font-size: 11px;
      line-height: 18px;
      border-radius: 4px;
    }
  }

  .ghost {
    background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
    border: 2px dashed #3b82f6;
    border-radius: 6px;
    opacity: 0.6;
  }
}
</style>
