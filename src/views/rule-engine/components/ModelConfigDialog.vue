<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

import type { ModelConfig, ModelType } from '../data';
import { MODEL_TYPE_OPTIONS, MOCK_MODELS } from '../data';

defineOptions({ name: 'ModelConfigDialog' });

const props = defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void;
}>();

// 模型配置列表
const models = ref<ModelConfig[]>([...MOCK_MODELS]);

// 编辑弹窗
const editDialogVisible = ref(false);
const editingModel = ref<Partial<ModelConfig>>({});

const openEditDialog = (model: ModelConfig) => {
  editingModel.value = { ...model };
  editDialogVisible.value = true;
};

const openAddDialog = () => {
  editingModel.value = {
    id: Date.now(),
    modelName: '',
    modelType: 'NLP解析' as ModelType,
    apiUrl: '',
    apiKey: '',
    timeout: 30,
    params: '{}',
    status: true,
  };
  editDialogVisible.value = true;
};

const saveModel = () => {
  const idx = models.value.findIndex((m) => m.id === editingModel.value.id);
  if (idx >= 0) {
    models.value[idx] = editingModel.value as ModelConfig;
    ElMessage.success('模型配置已更新');
  } else {
    models.value.push(editingModel.value as ModelConfig);
    ElMessage.success('模型配置已添加');
  }
  editDialogVisible.value = false;
};

const deleteModel = (model: ModelConfig) => {
  models.value = models.value.filter((m) => m.id !== model.id);
  ElMessage.success(`已删除模型：${model.modelName}`);
};

const testConnection = (model: ModelConfig) => {
  ElMessage.success(`正在测试连接：${model.apiUrl}...`);
  // 模拟连接测试
  setTimeout(() => {
    ElMessage.success(`模型「${model.modelName}」连接正常`);
  }, 1500);
};

const handleClose = () => {
  emit('update:visible', false);
};
</script>

<template>
  <el-dialog
    :model-value="props.visible"
    title="模型配置"
    width="700px"
    :close-on-click-modal="true"
    :close-on-press-escape="true"
    draggable
    @update:model-value="emit('update:visible', $event)"
  >
    <div class="model-list-header">
      <el-button type="primary" @click="openAddDialog">
        新增模型配置
      </el-button>
    </div>

    <div class="model-list">
      <el-table
        :data="models"
        border
        stripe
        style="width: 100%"
        size="small"
      >
        <el-table-column prop="modelName" label="模型名称" min-width="140" />
        <el-table-column prop="modelType" label="模型类型" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small">
              {{ row.modelType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="apiUrl" label="API地址" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'info'" size="small">
              {{ row.status ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button
              text
              type="primary"
              size="small"
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              text
              type="success"
              size="small"
              @click="testConnection(row)"
            >
              测试
            </el-button>
            <el-button
              text
              type="danger"
              size="small"
              @click="deleteModel(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 编辑/新增弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="editingModel.id ? '编辑模型配置' : '新增模型配置'"
      width="560px"
      append-to-body
      draggable
    >
      <el-form
        :model="editingModel"
        label-width="100px"
        label-position="right"
        size="default"
      >
        <el-form-item label="模型名称" required>
          <el-input
            v-model="editingModel.modelName"
            placeholder="请输入模型名称"
          />
        </el-form-item>
        <el-form-item label="模型类型" required>
          <el-select
            v-model="editingModel.modelType"
            placeholder="请选择模型类型"
            style="width: 100%"
          >
            <el-option
              v-for="t in MODEL_TYPE_OPTIONS"
              :key="t.value"
              :label="t.label"
              :value="t.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="API地址" required>
          <el-input
            v-model="editingModel.apiUrl"
            placeholder="https://api.example.com/v1/xxx"
          />
        </el-form-item>
        <el-form-item label="API密钥">
          <el-input
            v-model="editingModel.apiKey"
            type="password"
            show-password
            placeholder="输入API密钥"
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="超时(s)">
              <el-input-number
                v-model="editingModel.timeout"
                :min="5"
                :max="120"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-switch
                v-model="editingModel.status"
                active-text="启用"
                inactive-text="停用"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="参数配置">
          <el-input
            v-model="editingModel.params"
            type="textarea"
            :rows="3"
            placeholder='{"temperature": 0.1, "max_tokens": 2048}'
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveModel">保存</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<style scoped lang="scss">
.model-list-header {
  margin-bottom: 16px;
}

.model-list {
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
}
</style>