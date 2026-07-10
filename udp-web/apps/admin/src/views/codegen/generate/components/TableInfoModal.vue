<script setup lang="ts">
import type { DataModeling } from '#/api/data-modeling/types';

import { computed, ref, watch } from 'vue';

import { Drawer } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { getCommonFieldList, getDataModelingById } from '#/api/data-modeling';

interface Props {
  modelValue: boolean;
  modelId?: string;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const loading = ref(false);
const tableInfo = ref<DataModeling | null>(null);

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 监听弹窗打开
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal && props.modelId) {
      loadTableInfo(props.modelId);
    }
  },
);

/**
 * 加载表结构信息
 */
const loadTableInfo = async (modelId: string) => {
  loading.value = true;
  try {
    tableInfo.value = await getDataModelingById(modelId);
    tableInfo.value.columns = await getCommonFieldList(modelId);
  } catch (error) {
    console.error('加载表结构信息失败:', error);
    ElMessage.error('加载表结构信息失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  tableInfo.value = null;
};

/**
 * 格式化数字
 */
const formatNumber = (num: number): string => {
  return num.toLocaleString();
};

/**
 * 格式化日期时间
 */
const formatDateTime = (dateTime?: string): string => {
  if (!dateTime) return '无';
  try {
    return new Date(dateTime).toLocaleString();
  } catch {
    return dateTime;
  }
};
</script>

<template>
  <Drawer
    v-model="visible"
    :title="`表结构信息 - ${tableInfo?.tableName}`"
    size="50%"
    direction="rtl"
    icon="material-symbols:table"
    :before-close="handleClose"
  >
    <div v-if="loading" class="loading-container">
      <el-loading />
    </div>

    <div v-else-if="tableInfo" class="table-info-container">
      <!-- 表基本信息 -->
      <el-card class="info-card">
        <template #header>
          <span class="card-title">表基本信息</span>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="模型名称">
            {{ tableInfo.modelName || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="表名">
            <el-tag>{{ tableInfo.tableName }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="数据连接">
            {{ tableInfo.linkName }}
          </el-descriptions-item>
          <el-descriptions-item label="说明">
            {{ tableInfo.description || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDateTime(tableInfo.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ formatDateTime(tableInfo.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 字段信息 -->
      <el-card class="info-card">
        <template #header>
          <span class="card-title">字段信息</span>
          <span class="card-extra">
            共 {{ tableInfo.columns.length }} 个字段
          </span>
        </template>
        <el-table :data="tableInfo.columns" stripe>
          <el-table-column prop="columnName" label="字段名" width="150">
            <template #default="{ row }">
              <span class="column-name">{{ row.columnName }}</span>
              <el-tag
                v-if="row.isPrimary"
                type="danger"
                size="small"
                class="ml-1"
              >
                主键
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="columnType" label="数据类型" width="120">
            <template #default="{ row }">
              <el-tag type="info" size="small">{{ row.columnType }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="javaType" label="Java类型" width="120">
            <template #default="{ row }">
              <el-tag type="success" size="small">{{ row.javaType }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            prop="columnLength"
            label="长度"
            width="80"
            align="center"
          >
            <template #default="{ row }">
              {{ row.columnLength || '-' }}
            </template>
          </el-table-column>
          <el-table-column
            prop="isAllowNull"
            label="允许空"
            width="80"
            align="center"
          >
            <template #default="{ row }">
              <el-tag v-if="row.isAllowNull" type="warning" size="small">
                是
              </el-tag>
              <span v-else class="text-gray-400">否</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="isAutoInc"
            label="自增"
            width="60"
            align="center"
          >
            <template #default="{ row }">
              <el-tag v-if="row.isAutoInc" type="primary" size="small">
                是
              </el-tag>
              <span v-else class="text-gray-400">否</span>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="说明" min-width="200">
            <template #default="{ row }">
              {{ row.description || '无说明' }}
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </Drawer>
</template>

<style scoped>
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
}

.table-info-container {
  max-height: 78vh;
  overflow-y: auto;
}

.info-card {
  margin-bottom: 16px;
}

.info-card:last-child {
  margin-bottom: 0;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
}

.card-extra {
  float: right;
  font-size: 14px;
  color: #909399;
}

.column-name {
  font-weight: 500;
}

.ml-1 {
  margin-left: 4px;
}

.mr-1 {
  margin-right: 4px;
}

.text-gray-400 {
  color: #9ca3af;
}

.font-medium {
  font-weight: 500;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
