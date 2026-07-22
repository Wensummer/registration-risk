<script setup lang="ts">
import { ref } from 'vue';
import {
  Check,
  Close,
  Download,
  Upload,
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import type { ParsedDocItem, RuleType } from '../data';
import {
  MOCK_PARSED_DOCS,
  RULE_TYPE_OPTIONS,
} from '../data';

defineOptions({ name: 'DocParser' });

const props = defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void;
  (e: 'sync-all', ids: number[]): void;
}>();

// ==================== 状态 ====================
const parsing = ref(false);
const parsed = ref(false);
const parsedItems = ref<ParsedDocItem[]>([]);
const uploadedFile = ref<string>('');

// ==================== 方法 ====================
const handleFileChange = (file: File) => {
  uploadedFile.value = file.name;
  // 关闭自动上传，我们手动控制
  return false;
};

const startParsing = () => {
  if (!uploadedFile.value) {
    ElMessage.warning('请先上传文件');
    return;
  }

  parsing.value = true;
  parsed.value = false;

  // 模拟解析过程
  setTimeout(() => {
    parsedItems.value = MOCK_PARSED_DOCS.map((item) => ({ ...item }));
    parsing.value = false;
    parsed.value = true;
    ElMessage.success('文件解析完成');
  }, 2000);
};

const confirmItem = (item: ParsedDocItem) => {
  item.confirmed = true;
  ElMessage.success(`已确认：${item.ruleName}`);
};

const ignoreItem = (item: ParsedDocItem) => {
  item.confirmed = false;
  ElMessage.info(`已忽略：${item.ruleName}`);
};

const syncAllToKnowledgeBase = () => {
  const confirmedIds = parsedItems.value
    .filter((item) => item.confirmed)
    .map((item) => item.id);

  if (confirmedIds.length === 0) {
    ElMessage.warning('请先确认至少一条解析结果');
    return;
  }

  emit('sync-all', confirmedIds);
  parsedItems.value = [];
  uploadedFile.value = '';
  parsed.value = false;
};

const handleClose = () => {
  emit('update:visible', false);
};
</script>

<template>
  <el-dialog
    :model-value="props.visible"
    title="红头文件智能解析"
    width="720px"
    :close-on-click-modal="true"
    :close-on-press-escape="true"
    draggable
    @update:model-value="emit('update:visible', $event)"
  >
    <!-- 文件上传区 -->
    <div class="upload-section">
      <el-upload
        drag
        :auto-upload="false"
        :show-file-list="false"
        :on-change="(e: any) => handleFileChange(e.raw)"
        accept=".docx,.pdf,.txt"
        class="upload-area"
      >
        <el-icon class="el-icon--upload" :size="48">
          <Upload />
        </el-icon>
        <div class="el-upload__text">
          <em>点击上传</em> 或拖拽文件到此处
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 .docx / .pdf / .txt 格式的红头文件
          </div>
        </template>
      </el-upload>
      <div v-if="uploadedFile" class="file-info">
        <el-tag type="info" closable @close="uploadedFile = ''">
          已选择：{{ uploadedFile }}
        </el-tag>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-section">
      <el-button
        type="primary"
        :icon="Download"
        :loading="parsing"
        :disabled="!uploadedFile"
        @click="startParsing"
      >
        {{ parsing ? '解析中...' : '开始解析' }}
      </el-button>
    </div>

    <!-- 解析结果预览 -->
    <div v-if="parsed" class="result-section">
      <div class="result-header">
        <span class="result-title">解析结果（{{ parsedItems.length }} 条）</span>
        <el-tag type="success" size="small">
          已确认 {{ parsedItems.filter((i) => i.confirmed).length }}
        </el-tag>
      </div>

      <div class="result-list">
        <div
          v-for="item in parsedItems"
          :key="item.id"
          class="result-item"
          :class="{ confirmed: item.confirmed }"
        >
          <div class="item-content">
            <div class="item-row">
              <span class="item-label">法条锚点</span>
              <span class="item-value">{{ item.lawAnchor }}</span>
            </div>
            <div class="item-row">
              <span class="item-label">建议规则名</span>
              <span class="item-value">{{ item.ruleName }}</span>
            </div>
            <div class="item-row">
              <span class="item-label">适用省份</span>
              <el-tag size="small" type="info">{{ item.province }}</el-tag>
            </div>
            <div class="item-row">
              <span class="item-label">判定摘要</span>
              <span class="item-value">{{ item.logicSummary }}</span>
            </div>
            <div class="item-row">
              <span class="item-label">建议类型</span>
              <el-tag size="small" type="warning">{{ item.suggestType }}</el-tag>
            </div>
          </div>
          <div class="item-actions">
            <el-button
              v-if="!item.confirmed"
              type="success"
              :icon="Check"
              size="small"
              circle
              @click="confirmItem(item)"
            />
            <el-button
              v-if="item.confirmed"
              type="info"
              :icon="Close"
              size="small"
              circle
              @click="ignoreItem(item)"
            />
            <span class="action-text">
              {{ item.confirmed ? '已确认' : '待确认' }}
            </span>
          </div>
        </div>
      </div>

      <!-- 一键同步 -->
      <div class="sync-section">
        <el-button
          type="primary"
          size="large"
          @click="syncAllToKnowledgeBase"
          style="width: 100%"
        >
          一键同步到知识库
        </el-button>
      </div>
    </div>

    <!-- 空状态 -->
    <div
      v-if="!parsed && !parsing && !uploadedFile"
      class="empty-hint"
    >
      <el-empty description="上传文件后点击「开始解析」" />
    </div>
  </el-dialog>
</template>

<style scoped lang="scss">
.upload-section {
  margin-bottom: 16px;

  .upload-area {
    :deep(.el-upload) {
      width: 100%;
    }
  }

  .file-info {
    margin-top: 8px;
  }
}

.action-section {
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
}

.result-section {
  margin-top: 16px;
  border-top: 1px solid var(--el-border-color-light);
  padding-top: 16px;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;

  .result-title {
    font-weight: 600;
    font-size: 15px;
  }
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.result-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 12px;
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
  background: var(--el-bg-color-page);
  transition: all 0.3s;

  &.confirmed {
    border-color: var(--el-color-success);
    background: var(--el-color-success-light-9);
  }
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
}

.item-label {
  color: var(--el-text-color-secondary);
  white-space: nowrap;
  min-width: 70px;
}

.item-value {
  color: var(--el-text-color-primary);
}

.item-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-left: 16px;
  min-width: 48px;

  .action-text {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

.sync-section {
  margin-top: 16px;
}

.empty-hint {
  padding: 40px 0;
}
</style>
