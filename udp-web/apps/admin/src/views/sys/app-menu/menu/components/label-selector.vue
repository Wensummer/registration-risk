<script setup lang="ts">
import type { MenuLabelResponse } from '#/api/app-menu/menuTypes';

import { computed, onMounted, ref, watch } from 'vue';

import { Close, Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { getAppMenuLabelList } from '#/api/app-menu/menu';

interface Props {
  menuLabels?: MenuLabelResponse[];
  excludeIds?: string[];
  menuStyle?: number; // 菜单样式：0-Web菜单，1-App菜单
  applicationId?: string | number; // 应用ID
}

const props = withDefaults(defineProps<Props>(), {
  menuLabels: () => [],
  excludeIds: () => [],
  menuStyle: 0,
  applicationId: undefined,
});

const emit = defineEmits<{
  cancel: [];
  confirm: [labels: MenuLabelResponse[]];
}>();

// 搜索关键词
const searchKeyword = ref('');

// 所有标签
const allLabels = ref<MenuLabelResponse[]>([]);

// 选中的标签（临时状态，不立即同步到父组件）
const selectedLabels = ref<MenuLabelResponse[]>([...props.menuLabels]);

// 原始标签（用于取消时恢复）
const originalLabels = ref<MenuLabelResponse[]>([...props.menuLabels]);

// 可选标签（排除已选和排除的标签）
const availableLabels = computed(() => {
  const selectedIds = new Set(selectedLabels.value.map((l) => l.id));
  const excludeIds = props.excludeIds || [];
  return allLabels.value.filter(
    (label: any) =>
      !selectedIds.has(label.id) && !excludeIds.includes(label.id),
  );
});

// 过滤后的可选标签（搜索通过接口实现，这里直接返回可选标签）
const filteredAvailableLabels = computed(() => {
  return availableLabels.value;
});

// 监听props变化
watch(
  () => props.menuLabels,
  (newValue) => {
    console.log('LabelSelector 接收到标签变化:', newValue?.length || 0, '个');
    selectedLabels.value = [...(newValue || [])];
    originalLabels.value = [...(newValue || [])];
  },
  { deep: true, immediate: true },
);

// 监听menuStyle变化，重新加载标签列表
watch(
  () => props.menuStyle,
  () => {
    loadLabels(searchKeyword.value);
  },
);

// 加载标签列表
const loadLabels = async (keyword = '') => {
  try {
    const params: any = {
      labelName: keyword, // 根据关键词搜索
      labelStyle: props.menuStyle ?? 0, // 根据菜单样式过滤：0-Web菜单，1-App菜单
    };

    // 如果有applicationId，则添加到参数中
    if (props.applicationId !== undefined) {
      params.applicationId = props.applicationId;
    }

    const response = await getAppMenuLabelList(params);
    allLabels.value = response || [];
  } catch (error) {
    console.error('获取标签列表失败:', error);
    ElMessage.error('获取标签列表失败');
  }
};

// 搜索处理 - 实时查询
const handleSearch = () => {
  loadLabels(searchKeyword.value);
};

// 判断标签是否已选
const isSelected = (label: MenuLabelResponse) => {
  return selectedLabels.value.some((l: any) => l.id === label.id);
};

// 切换标签选择状态（仅更新临时状态，不立即同步到父组件）
const toggleLabel = (label: MenuLabelResponse) => {
  const index = selectedLabels.value.findIndex((l: any) => l.id === label.id);
  if (index === -1) {
    // 检查标签数量限制
    if (selectedLabels.value.length >= 10) {
      ElMessage.warning('菜单绑定的标签数量不能超过10个');
      return;
    }
    selectedLabels.value.push(label);
  } else {
    selectedLabels.value.splice(index, 1);
  }
};

// 移除标签（仅更新临时状态，不立即同步到父组件）
const removeLabel = (label: MenuLabelResponse) => {
  const index = selectedLabels.value.findIndex((l: any) => l.id === label.id);
  if (index !== -1) {
    selectedLabels.value.splice(index, 1);
  }
};

// 清空所有标签（仅更新临时状态，不立即同步到父组件）
const clearAllLabels = () => {
  selectedLabels.value = [];
};

// 取消选择（恢复到原始状态）
const handleCancel = () => {
  selectedLabels.value = [...originalLabels.value];
  emit('cancel');
};

// 初始化
onMounted(() => {
  loadLabels();
});

// 暴露方法给父组件
defineExpose({
  handleCancel,
  getSelectedLabels: () => selectedLabels.value,
});
</script>

<template>
  <div class="label-selector">
    <div class="selector-content">
      <!-- 左侧：搜索和全部标签 -->
      <div class="left-panel">
        <!-- 搜索框 -->
        <div class="search-section">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入标签"
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <!-- 全部标签 -->
        <div class="all-labels-section">
          <div class="section-title">全部标签</div>
          <div class="labels-list">
            <div class="label-checkbox-list">
              <el-checkbox
                v-for="label in filteredAvailableLabels"
                :key="label.id"
                :model-value="isSelected(label)"
                @change="toggleLabel(label)"
                class="label-checkbox-item"
              >
                {{ label.labelName }}
              </el-checkbox>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：已选标签 -->
      <div class="right-panel">
        <!-- 已选标签标题和清空按钮 -->
        <div class="selected-header">
          <div class="selected-title-wrapper">
            <span class="selected-title">已选标签</span>
            <span
              class="label-count"
              :class="{ 'count-warning': selectedLabels.length >= 10 }"
            >
              ({{ selectedLabels.length }}/10)
            </span>
          </div>
          <el-button
            text
            type="primary"
            @click="clearAllLabels"
            v-if="selectedLabels.length > 0"
          >
            清空列表
          </el-button>
        </div>

        <!-- 已选标签展示 -->
        <div class="selected-labels-display">
          <div v-if="selectedLabels.length === 0" class="empty-selected">
            暂无已选标签
          </div>
          <div v-else class="selected-labels-grid">
            <div
              v-for="label in selectedLabels"
              :key="label.id"
              class="selected-label-item"
            >
              <el-checkbox :model-value="true" @change="removeLabel(label)">
                {{ label.labelName }}
              </el-checkbox>
              <el-icon class="remove-icon" @click="removeLabel(label)">
                <Close />
              </el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.label-selector {
  display: flex;
  flex-direction: column;
  height: 500px;
}

.selector-content {
  display: flex;
  flex: 1;
  gap: 20px;
  overflow: hidden;
}

.left-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding-right: 20px;
  border-right: 1px solid #e4e7ed;
}

.right-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.search-section {
  margin-bottom: 16px;
}

.all-labels-section {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

.section-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.labels-list {
  flex: 1;
  overflow-y: auto;
}

.label-checkbox-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label-checkbox-item {
  margin: 0;
}

.selected-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.selected-title-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.selected-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.label-count {
  font-size: 12px;
  font-weight: normal;
  color: #909399;
}

.label-count.count-warning {
  font-weight: 600;
  color: #f56c6c;
}

.selected-labels-display {
  flex: 1;
  overflow-y: auto;
}

.empty-selected {
  padding: 20px;
  font-size: 14px;
  color: #909399;
  text-align: center;
}

.selected-labels-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-label-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
}

.remove-icon {
  font-size: 14px;
  color: #909399;
  cursor: pointer;
}

.remove-icon:hover {
  color: #f56c6c;
}

.footer-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: flex-end;
  padding: 16px 0 0;
  margin-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
}
</style>
