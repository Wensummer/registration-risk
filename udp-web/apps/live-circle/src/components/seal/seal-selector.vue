<script setup lang="ts">
import type { Seal } from '#/api/seal/types';
import { ref, computed, onMounted } from 'vue';
import { getSealList } from '#/api/seal';
import { ElMessage } from 'element-plus';

interface Props {
  modelValue?: number[];
  multiple?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  multiple: false,
  disabled: false,
});

const emits = defineEmits<{
  'update:modelValue': [value: number[]];
  'change': [value: number[]];
  'sign': [sealId: number, position: { x: number; y: number }];
}>();

const sealList = ref<Seal[]>([]);
const selectedSeals = ref<number[]>([...props.modelValue]);
const draggedSeal = ref<Seal>();
const isDragging = ref(false);
const loading = ref(false);

// 计算属性
const availableSeals = computed(() => 
  sealList.value.filter(seal => seal.status === 1)
);

// 获取印章列表
const fetchSeals = async () => {
  try {
    loading.value = true;
    const result = await getSealList({ 
      current: 1, 
      size: 100, 
      model: { status: 1 } 
    });
    sealList.value = result.records;
  } catch (error) {
    console.error('获取印章列表失败:', error);
    ElMessage.error('获取印章列表失败');
  } finally {
    loading.value = false;
  }
};

// 选择印章
const handleSealSelect = (seal: Seal) => {
  if (props.disabled) return;
  
  const sealId = seal.id;
  let newSelected = [...selectedSeals.value];
  
  if (props.multiple) {
    const index = newSelected.indexOf(sealId);
    if (index > -1) {
      newSelected.splice(index, 1);
    } else {
      newSelected.push(sealId);
    }
  } else {
    newSelected = newSelected.includes(sealId) ? [] : [sealId];
  }
  
  selectedSeals.value = newSelected;
  emits('update:modelValue', newSelected);
  emits('change', newSelected);
};

// 开始拖拽印章
const handleDragStart = (event: DragEvent, seal: Seal) => {
  if (props.disabled) return;
  
  draggedSeal.value = seal;
  isDragging.value = true;
  
  // 设置拖拽数据
  if (event.dataTransfer) {
    event.dataTransfer.setData('application/json', JSON.stringify(seal));
    event.dataTransfer.effectAllowed = 'copy';
  }
};

// 拖拽结束
const handleDragEnd = () => {
  draggedSeal.value = undefined;
  isDragging.value = false;
};

onMounted(() => {
  fetchSeals();
});
</script>

<template>
  <div class="seal-signature" v-loading="loading">
    <div class="seal-list">
      <h4>可用印章</h4>
      <div class="seal-grid" v-if="availableSeals.length > 0">
        <div
          v-for="seal in availableSeals"
          :key="seal.id"
          class="seal-item"
          :class="{ 
            'selected': selectedSeals.includes(seal.id),
            'disabled': disabled,
            'dragging': draggedSeal?.id === seal.id
          }"
          draggable="true"
          @click="handleSealSelect(seal)"
          @dragstart="handleDragStart($event, seal)"
          @dragend="handleDragEnd"
        >
          <div class="seal-preview">
            <img 
              v-if="seal.sealImage" 
              :src="seal.sealImage" 
              :alt="seal.sealName"
              class="seal-image"
            />
            <div v-else class="seal-placeholder">
              {{ seal.sealName }}
            </div>
          </div>
          <div class="seal-name">{{ seal.sealName }}</div>
          <div class="seal-type">{{ seal.sealTypeName }}</div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无可用印章</p>
      </div>
    </div>
    
    <div class="selected-seals" v-if="selectedSeals.length > 0">
      <h4>已选择的印章</h4>
      <div class="selected-list">
        <div
          v-for="sealId in selectedSeals"
          :key="sealId"
          class="selected-item"
        >
          {{ sealList.find(s => s.id === sealId)?.sealName }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.seal-signature {
  padding: 20px;
}

.seal-list h4,
.selected-seals h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-weight: 600;
}

.seal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
}

.seal-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  border: 2px solid #eee;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.seal-item:hover:not(.disabled) {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.seal-item.selected {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.seal-item.disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.seal-item.dragging {
  opacity: 0.5;
}

.seal-preview {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.seal-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.seal-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 50%;
  font-size: 12px;
  color: #666;
  text-align: center;
}

.seal-name {
  font-size: 14px;
  color: #333;
  text-align: center;
  word-break: break-all;
  margin-bottom: 4px;
}

.seal-type {
  font-size: 12px;
  color: #666;
  text-align: center;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.selected-seals {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.selected-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.selected-item {
  padding: 4px 12px;
  background: #409eff;
  color: white;
  border-radius: 14px;
  font-size: 14px;
}
</style>