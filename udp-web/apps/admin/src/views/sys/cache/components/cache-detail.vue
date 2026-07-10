<script setup lang="ts">
import type { CacheItem } from '#/api/cache';

import { computed } from 'vue';

interface Props {
  cacheData: CacheItem;
}

const props = defineProps<Props>();

// 格式化缓存值显示
const formattedValue = computed(() => {
  if (
    props.cacheData.cacheValue === null ||
    props.cacheData.cacheValue === undefined
  ) {
    return 'null';
  }

  if (typeof props.cacheData.cacheValue === 'string') {
    return props.cacheData.cacheValue;
  }

  try {
    return JSON.stringify(props.cacheData.cacheValue, null, 2);
  } catch {
    return String(props.cacheData.cacheValue);
  }
});

// 判断是否为JSON格式
const isJsonValue = computed(() => {
  if (typeof props.cacheData.cacheValue === 'object') {
    return true;
  }

  if (typeof props.cacheData.cacheValue === 'string') {
    try {
      JSON.parse(props.cacheData.cacheValue);
      return true;
    } catch {
      return false;
    }
  }

  return false;
});

// 格式化过期时间显示
const expireTimeDisplay = computed(() => {
  if (props.cacheData.expireTime === -1) {
    return '永不过期';
  }
  return props.cacheData.expireTimeStr;
});

// TTL显示
const ttlDisplay = computed(() => {
  // 直接使用后端格式化的ttlStr
  return props.cacheData.ttlStr || '未知';
});
</script>

<template>
  <el-descriptions :column="1" border>
    <!-- 缓存Key -->
    <el-descriptions-item label="缓存Key">
      <el-input
        :model-value="cacheData.cacheKey"
        type="textarea"
        :rows="3"
        readonly
      />
    </el-descriptions-item>

    <!-- 过期时间 -->
    <el-descriptions-item label="过期时间">
      <el-tag v-if="cacheData.expireTime === -1" type="success">
        {{ expireTimeDisplay }}
      </el-tag>
      <span v-else class="field-text">{{ expireTimeDisplay }}</span>
    </el-descriptions-item>

    <!-- 剩余时间 -->
    <el-descriptions-item label="剩余时间">
      <el-tag v-if="cacheData.ttl === -1" type="success">
        {{ ttlDisplay }}
      </el-tag>
      <span v-else>{{ ttlDisplay }}</span>
    </el-descriptions-item>

    <!-- 数据大小 -->
    <el-descriptions-item label="数据大小">
      <div class="flex items-center gap-2">
        <el-tag type="info">
          {{ cacheData.dataSizeFormatted }}
        </el-tag>
        ({{ cacheData.dataSize }} 字节)
      </div>
    </el-descriptions-item>

    <!-- 缓存值 -->
    <el-descriptions-item label="缓存值">
      <div class="cache-value-section">
        <div class="cache-value-header">
          <el-tag v-if="isJsonValue" type="warning" size="small">
            JSON格式
          </el-tag>
        </div>
        <el-input
          :model-value="formattedValue"
          type="textarea"
          :rows="isJsonValue ? 15 : 8"
          readonly
          class="cache-value-textarea"
        />
      </div>
    </el-descriptions-item>
  </el-descriptions>
</template>

<style scoped lang="scss">
:deep(.el-descriptions__table) {
  width: 100%;
}
</style>
