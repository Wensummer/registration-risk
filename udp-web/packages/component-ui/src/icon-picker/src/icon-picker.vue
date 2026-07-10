<script setup lang="ts">
import type { Recordable } from '@udp/types';

import { computed, onMounted, ref, watch } from 'vue';

import { useIconStore } from '@udp/stores';

import { listIcons } from '@iconify/vue';
import { ElMessage } from 'element-plus';

import { Icon } from '../../icon';

interface IconifyResponse {
  aliases?: Recordable<string>;
  categories?: Recordable<string[]>;
  prefix: string;
  title: string;
  total: number;
  uncategorized?: string[];
}

interface IconCollection {
  icons: string[];
  prefix: string;
  title: string;
  total: number;
}

interface Props {
  // 高度
  height?: string;
  // 图标大小
  iconSize?: number;
  // 选中的图标
  modelValue?: string;
  // 每页显示数量
  pageSize?: number;
  // 图标集合前缀，如 'ep', 'mdi', 'lucide' 等
  prefix?: string;
  // 是否显示图标名称
  showName?: boolean;
  // 是否显示图标集合选择
  showPrefix?: boolean;
  // 是否显示搜索框
  showSearch?: boolean;
  // 是否显示已选中图标
  showSelectedIcon?: boolean;
  // 是否显示统计信息
  showTotal?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  prefix: 'hx-line-built-in',
  pageSize: 60,
  modelValue: '',
  showPrefix: true,
  showSearch: true,
  iconSize: 24,
  showName: false,
  height: '400px',
  showTotal: true,
  showSelectedIcon: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'select', iconName: string): void;
}>();

// 响应式数据
const loading = ref(false);
const iconCollection = ref<IconCollection | null>(null);
const allIcons = ref<string[]>([]);
const filteredIcons = ref<string[]>([]);
const currentPage = ref(1);
const searchText = ref('');
const selectedIcon = ref(props.modelValue);

const iconStore = useIconStore();
const prefixOptions = computed(() => iconStore.customOptions);

const currentPrefix = ref(props.prefix);

// 计算属性
const totalPages = computed(() => {
  return Math.ceil(filteredIcons.value.length / props.pageSize);
});

const currentPageIcons = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize;
  const end = start + props.pageSize;
  return filteredIcons.value.slice(start, end);
});

const selectedIconName = computed(() => {
  return selectedIcon.value
    ? `${currentPrefix.value}:${selectedIcon.value}`
    : '';
});

// 加载图标集合
const loadIconCollection = async (prefix: string) => {
  try {
    loading.value = true;

    const list = listIcons('', prefix)?.map((icon) => icon.split(':')[1]) || [];

    iconCollection.value = {
      prefix,
      title: prefix,
      icons: [...(list || [])],
      total: list.length || 0,
    };

    // 转换为数组格式
    allIcons.value = [...(list || [])];

    filteredIcons.value = allIcons.value;
    currentPage.value = 1;
  } catch (error) {
    console.error('Failed to load icon collection:', error);
    ElMessage.error(
      `加载图标集合失败: ${error instanceof Error ? error.message : '未知错误'}`,
    );
    allIcons.value = [];
    filteredIcons.value = [];
  } finally {
    loading.value = false;
  }
};

// 搜索过滤
const filterIcons = () => {
  if (searchText.value.trim()) {
    const keyword = searchText.value.toLowerCase();
    filteredIcons.value = allIcons.value.filter((icon) =>
      icon.toLowerCase().includes(keyword),
    );
  } else {
    filteredIcons.value = allIcons.value;
  }
  currentPage.value = 1;
};

// 选择图标
const selectIcon = (iconName: string) => {
  selectedIcon.value = iconName;
  const fullIconName = `${currentPrefix.value}:${iconName}`;
  emit('update:modelValue', fullIconName);
  emit('select', fullIconName);
};

// 切换图标集合
const changePrefix = (newPrefix: string) => {
  currentPrefix.value = newPrefix;
  searchText.value = '';
  selectedIcon.value = '';
  loadIconCollection(newPrefix);
};

// 分页
const handlePageChange = (page: number) => {
  currentPage.value = page;
};

// 监听搜索文本变化
watch(searchText, filterIcons);

// 监听 modelValue 变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal && newVal.includes(':')) {
      const [prefix, iconName] = newVal.split(':');
      if (prefix === currentPrefix.value && iconName) {
        selectedIcon.value = iconName as string;
      }
    } else {
      selectedIcon.value = '';
    }
  },
);

// 监听 prefix 变化
watch(
  () => props.prefix,
  (newPrefix) => {
    if (newPrefix && newPrefix !== currentPrefix.value) {
      changePrefix(newPrefix);
    }
  },
);

// 组件挂载时加载图标
onMounted(() => {
  loadIconCollection(currentPrefix.value || 'ep');
});
</script>

<template>
  <div class="icon-picker flex w-full flex-col">
    <!-- 头部控制区 -->
    <div
      v-if="showPrefix || showSearch || showSelectedIcon"
      class="mb-4 space-y-4"
    >
      <!-- 图标集合选择 -->
      <div v-if="showPrefix" class="flex items-center gap-3">
        <span class="whitespace-nowrap text-sm font-medium text-gray-700">
          图标集合:
        </span>
        <el-select
          v-model="currentPrefix"
          @change="changePrefix"
          class="flex-1"
        >
          <el-option
            v-for="option in prefixOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </div>

      <!-- 搜索框 -->
      <div v-if="showSearch" class="flex items-center gap-3">
        <span class="whitespace-nowrap text-sm font-medium text-gray-700">
          搜索图标:
        </span>
        <el-input
          v-model="searchText"
          placeholder="输入图标名称或关键词..."
          clearable
          class="flex-1"
        >
          <template #prefix>
            <Icon name="ep:search" class="text-gray-400" />
          </template>
        </el-input>
      </div>

      <!-- 当前选中的图标 -->
      <div
        v-if="showSelectedIcon && selectedIconName"
        class="flex items-center gap-3 rounded-lg bg-blue-50 p-3"
      >
        <span class="text-sm font-medium text-blue-700">已选中:</span>
        <div class="flex items-center gap-2">
          <Icon
            :name="selectedIconName"
            :size="iconSize"
            class="text-blue-600"
          />
          <code class="rounded bg-blue-100 px-2 py-1 text-sm text-blue-800">{{
            selectedIconName
          }}</code>
        </div>
      </div>
    </div>

    <!-- 图标网格 -->
    <div
      class="w-full flex-1 overflow-hidden rounded-lg border border-gray-200"
      :style="{ height }"
    >
      <div v-if="loading" class="flex h-full items-center justify-center">
        <div class="text-center">
          <Icon
            name="ep:loading"
            class="mb-2 animate-spin text-2xl text-blue-500"
          />
          <p class="text-sm text-gray-500">加载图标中...</p>
        </div>
      </div>

      <div
        v-else-if="currentPageIcons.length === 0"
        class="flex h-full items-center justify-center"
      >
        <div class="flex gap-2 pb-6 pt-8 text-gray-500">
          <Icon name="ep:document" class="mb-2 text-4xl" />
          <p>{{ searchText ? '未找到匹配的图标' : '暂无图标数据' }}</p>
        </div>
      </div>

      <div v-else class="h-full w-full overflow-y-auto">
        <div
          class="grid w-full grid-cols-6 p-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10"
        >
          <div
            v-for="icon in currentPageIcons"
            :key="icon"
            class="group flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-[9px] transition-all duration-200 hover:bg-gray-100 hover:shadow-sm"
            :class="[
              selectedIcon === icon
                ? 'border-blue-500 bg-blue-100 shadow-md'
                : 'border border-transparent',
            ]"
            :title="icon"
            @click="selectIcon(icon)"
          >
            <Icon
              :name="`${currentPrefix}:${icon}`"
              :size="iconSize"
              :class="
                selectedIcon === icon
                  ? 'scale-125 text-blue-600 transition-colors duration-200'
                  : 'text-gray-500 transition-all duration-200 group-hover:scale-125 group-hover:text-gray-700'
              "
            />
            <span
              v-if="showName"
              class="mt-1 w-full truncate text-center text-xs leading-tight text-gray-500"
            >
              {{ icon }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="totalPages > 1" class="mt-4 flex justify-center">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="filteredIcons.length"
        layout="prev, pager, next, total"
        size="small"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 统计信息 -->
    <div v-if="showTotal" class="mt-2 text-center text-xs text-gray-500">
      {{ iconCollection?.title || currentPrefix }} - 共
      {{ filteredIcons.length }} 个图标
      <span v-if="searchText">（搜索结果）</span>
    </div>
  </div>
</template>

<style scoped>
.icon-picker {
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial, sans-serif;
}

/* 自定义滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
