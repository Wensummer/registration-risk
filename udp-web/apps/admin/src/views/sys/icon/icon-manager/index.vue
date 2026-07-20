<script setup lang="ts">
import type { HxIconLib, HxIcon } from '#/api/icon/types'

import { ref, onMounted, computed, watch } from 'vue';
import {
  BusinessFilterBar,
  useTable,
  Icon,
  IconButton,
  Drawer,
} from '@udp/component-ui';
import type { BusinessFilterItem } from '@udp/component-ui';
import { MainContainer } from "#/components/main-container";
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getIconList,
  deleteByCondition,
  saveIconList
} from '#/api/icon';

import useDict from "#/hooks/useDict";
import IconManagerForm from "./icon-manager-form.vue";

import { iconToHTML, replaceIDs } from '@iconify/utils';
import IconImport from "./icon-import.vue";
import IconCopy from "./icon-copy.vue";
import IconBatchAdd from "./icon-batch-add.vue";

const props = defineProps<{
  library: HxIconLib
}>();

const emit = defineEmits(['back']);

const { getDict } = useDict();

const iconTypeList = computed(() => {
  return getDict('icon_type', 'base')
    .map((item) => ({
      label: item.itemValue,
      value: item.itemCode,
    }));
});

const currentTypeId = ref('');
const typeSearch = ref('');

const filteredTypes = computed(() => {
  return iconTypeList.value.filter(t => !typeSearch.value || t.label.includes(typeSearch.value));
});

const currentTypeLabel = computed(() => {
  return iconTypeList.value.find((item) => item.value === currentTypeId.value)?.label || '全部分类';
});

const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'likeQuaryIconifyName',
    type: 'input',
    width: 260,
    placeholder: '请输入图标名称',
  },
];

const selectedIcons = ref<string[]>([]);
const isBatchMode = ref(false); // 是否处于批量操作模式

const toggleBatchMode = () => {
  isBatchMode.value = !isBatchMode.value;
  if (!isBatchMode.value) {
    selectedIcons.value = []; // 退出模式时清空选中
  }
};

const {
  loading,
  data,
  refresh,
  search,
  reset,
  pagination,
  handleCurrentPageChange,
  handleSizeChange
} = useTable({
  api: {
    list: (params: any) => {
      params.model.libCode = props.library.libCode;
      params.model.typeId = currentTypeId.value;
      return getIconList(params)
    },
  },
  dataTransform(response) {
    response.records.forEach(item => {
      const attributes = item.attributes ? JSON.parse(item.attributes) : {}
      item.svg = iconToHTML(replaceIDs(item.body), {
        width: "36", // 跟当前样式设置的大小保持一致
        height: "36", // 跟当前样式设置的大小保持一致
        viewBox: attributes?.viewBox ?? `0 0 ${props.library.width ?? 1024} ${props.library.height ?? 1024}`, // viewBox优先取单个图标自己的配置，图标库饿viewBox保底
      });
    })
    return response;
  },
  pagination: {
    pageSize: 100,
  }
});

const handleDeleteIcon = (row: HxIcon) => {
  ElMessageBox.confirm(`确定要删除该图标吗？`, '警告', {
    type: 'warning',
      }).then(async () => {
        deleteByCondition([row.id!]).then(() => {
          refresh();
          ElMessage.success('删除成功');
        }).catch(err => {
          console.log(err)
        })
  });
};

const handleDownSvg = (row: HxIcon) => {
  if (!row.svg) {
    ElMessage.warning('SVG内容为空，无法下载');
    return;
  }
  const attributes = row.attributes ? JSON.parse(row.attributes) : {}
  const svg = iconToHTML(replaceIDs(row.body), {
    width: attributes.width || "1024", // 保持原始大小
    height: attributes.height || "1024", // 保持原始大小
    viewBox: attributes?.viewBox ?? `0 0 ${props.library.width ?? 1024} ${props.library.height ?? 1024}`, // viewBox优先取单个图标自己的配置，图标库饿viewBox保底
  });
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  // 使用 props.library.libCode 作为前缀，确保能够获取到库编码
  const libCode = props.library.libCode;
  // 注意：Windows文件名不支持冒号，浏览器通常会自动替换，但这里按用户要求拼接
  a.download = `${libCode}:${row.iconifyName}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const handleBatchDelete = () => {
  if (selectedIcons.value.length === 0) return;

  ElMessageBox.confirm(`确定要删除选中的 ${selectedIcons.value.length} 个图标吗？`, '警告', {
    type: 'warning',
  }).then(async () => {
    try {
      await deleteByCondition(selectedIcons.value);
      ElMessage.success('批量删除成功');
      selectedIcons.value = [];
      refresh();
    } catch (e) {
      console.error(e);
    }
  });
};

const lastSelectedIndex = ref<number>(-1); // 记录上一次选中的索引

const handleIconClick = (icon: HxIcon, index: number, event?: MouseEvent) => {
  if (!icon.id) return;

  // Shift 连选逻辑
  if (event && event.shiftKey && lastSelectedIndex.value !== -1 && isBatchMode.value) {
    const start = Math.min(lastSelectedIndex.value, index);
    const end = Math.max(lastSelectedIndex.value, index);

    // 获取区间内的所有图标 ID
    const rangeIcons = data.value.slice(start, end + 1).map(i => i.id!);

    // 将区间内的图标全部加入选中（去重）
    rangeIcons.forEach(id => {
      if (!selectedIcons.value.includes(id)) {
        selectedIcons.value.push(id);
      }
    });

    // 更新最后点击位置
    lastSelectedIndex.value = index;
    return;
  }

  // 普通点击逻辑
  const selectedIndex = selectedIcons.value.indexOf(icon.id);
  if (selectedIndex === -1) {
    selectedIcons.value.push(icon.id);
    lastSelectedIndex.value = index; // 仅在选中时更新索引
  } else {
    selectedIcons.value.splice(selectedIndex, 1);
    lastSelectedIndex.value = index;
  }
};

/**** 新增图标 / 导入图标 **********/
const dialogVisible = ref(false);
const dialogType = ref('add');
const dialogTitle = computed(() => dialogType.value === 'edit' ? '编辑图标' : '新增图标');
const currentRow = ref<HxIcon | null>(null);
const iconManagerFormRef = ref();

const importVisible = ref(false);
const iconImportRef = ref();

const handleAdd = () => {
  currentRow.value = null;
  dialogType.value = 'add';
  dialogVisible.value= true;
}
const handleEdit = (row: HxIcon) => {
  currentRow.value = row;
  dialogType.value = 'edit';
  dialogVisible.value= true;
}

const handleConfirm = async () => {
  try {
    const formData = await iconManagerFormRef.value.submit();
    if (!formData) return;
    await saveIconList(formData)
    ElMessage.success('保存成功');
    dialogVisible.value = false;
    refresh();
  } catch (e) {
    console.log(e)
  }
}
const handleImportConfirm = async () => {
  try {
    const formData = await iconImportRef.value.getIconfiyJson();
    if (!formData) return;
    await saveIconList(formData)
    ElMessage.success('导入成功');
    importVisible.value = false
    refresh();
  } catch (e) {
    console.log(e)
  }
}

/**** 批量新增图标 **********/
const batchAddVisible = ref(false);
const handleAddBath = () => {
  batchAddVisible.value = true;
};

const handleBatchAddConfirm = async (formData: any) => {
  try {
    await saveIconList(formData);
    ElMessage.success(`成功添加 ${Object.keys(formData.iconifyJson.icons).length} 个图标`);
    batchAddVisible.value = false;
    refresh();
  } catch (e) {
    console.error(e);
    // 错误处理通常由 request 拦截器处理，这里只需捕获
  }
};

/**** 复制图标 **********/
const copyVisible = ref(false);
const handleCopyIcon = async (row) => {
  currentRow.value = row;
  copyVisible.value = true;
}

watch(currentTypeId, () => {
  refresh();
});

onMounted(() => {
  refresh();
});

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};
</script>

<template>
  <MainContainer v-loading="loading" show-header show-back @back="emit('back')">
    <template #header-title>
      {{ library.libName }} <span class="text-gray-400 font-normal ml-2">({{ library.libCode }})</span>
    </template>

    <!-- 左侧分类侧边栏 -->
    <template #side>
      <div class="flex h-full w-[220px] flex-col border-r border-[var(--el-border-color-light)] bg-background">
        <div class="p-4 pb-2">
          <el-input
            v-model="typeSearch"
            placeholder="搜索分类"
            prefix-icon="Search"
            clearable
          />
        </div>
        <div class="flex-1 overflow-y-auto p-2">
          <div
            v-for="item in filteredTypes"
            :key="item.value"
            class="group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors"
            :class="currentTypeId === item.value ? 'bg-primary/10 text-primary' : 'hover:bg-gray-100'"
            @click="currentTypeId = currentTypeId === item.value ? '' : item.value"
          >
            <span class="truncate">{{ item.label }}</span>
          </div>
        </div>
        <div class="m-auto mb-2 w-[90%] rounded-md bg-gray-100 px-2 py-1 text-xs leading-4 text-gray-400">
          该分类在字典管理-基础字典中维护。字典编码：icon_type。
        </div>
      </div>
    </template>

    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      >
        <template #actions>
          <IconButton type="primary" icon-type="add" @click="handleAdd">新增图标</IconButton>
          <IconButton type="primary" icon-type="add" @click="handleAddBath">批量新增图标</IconButton>
          <IconButton
            :type="isBatchMode ? 'info' : 'default'"
            @click="toggleBatchMode"
          >
            {{ isBatchMode ? '退出批量操作' : '批量操作' }}
          </IconButton>
          <IconButton
            v-if="isBatchMode"
            type="danger"
            icon-type="delete"
            :disabled="selectedIcons.length === 0"
            @click="handleBatchDelete"
          >
            批量删除
          </IconButton>
          <IconButton icon-type="import" @click="importVisible = true">
            导入
          </IconButton>
        </template>
      </BusinessFilterBar>

      <div class="flex items-center justify-between gap-4 border-b border-[var(--el-border-color-light)] py-3">
        <div class="min-w-0">
          <div class="text-sm font-medium text-[var(--el-text-color-primary)]">
            {{ currentTypeLabel }}
          </div>
          <div class="mt-1 text-xs text-[var(--el-text-color-secondary)]">
            共 {{ pagination.total || 0 }} 个图标
            <span v-if="isBatchMode">，已选 {{ selectedIcons.length }} 个</span>
          </div>
        </div>
        <div class="text-xs text-[var(--el-text-color-secondary)]">
          图标库编码：{{ library.libCode }}
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-auto pt-3">
        <div
          v-if="data.length > 0"
          class="grid auto-rows-max grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2 p-1"
        >
          <div
            v-for="(icon, index) in data"
            :key="icon.iconifyName"
            class="group relative h-[100px] w-[100px] cursor-pointer select-none rounded-md transition-all hover:text-primary hover:shadow-lg"
            :class="{ 'ring-2 ring-primary bg-primary/5': selectedIcons.includes(icon.id!) }"
            @click="isBatchMode && handleIconClick(icon, index, $event)"
          >
            <div v-if="selectedIcons.includes(icon.id!)" class="absolute right-1 top-1 z-10">
              <Icon name="ep:success-filled" class="text-primary" size="16" />
            </div>

            <div v-if="isBatchMode" class="absolute inset-0 z-20 bg-transparent"></div>

            <div class="flex h-full w-full flex-col items-center justify-center gap-2">
              <div v-html="icon.svg" class="h-10 w-10 text-[#606266]"></div>
              <div class="max-w-full px-1 text-center text-xs leading-4">
                <div class="truncate">{{ icon.iconifyName }}</div>
              </div>
            </div>

            <div
              v-if="!isBatchMode"
              class="absolute left-0 top-0 z-30 hidden h-full w-full cursor-pointer flex-wrap items-center rounded-md bg-gray-800/90 group-hover:flex"
            >
              <div class="flex h-1/2 w-1/2 items-center justify-center rounded-md hover:bg-gray-800/95" @click.stop="handleEdit(icon)">
                <Icon name="hx-line-built-in:edit-line" size="22" class="mr-1 text-[#ffffff]" />
              </div>
              <div class="flex h-1/2 w-1/2 items-center justify-center rounded-md hover:bg-gray-800/95" @click.stop="handleDeleteIcon(icon)">
                <Icon name="hx-line-built-in:delete-bin-6-line" size="22" class="mr-1 text-[#ffffff]" />
              </div>
              <div class="flex h-1/2 w-1/2 items-center justify-center rounded-md hover:bg-gray-800/95" @click.stop="handleCopyIcon(icon)">
                <Icon name="hx-line-built-in:file-copy-2-line" size="22" class="mr-1 text-[#ffffff]" />
              </div>
              <div class="flex h-1/2 w-1/2 items-center justify-center rounded-md hover:bg-gray-800/95" @click.stop="handleDownSvg(icon)">
                <Icon name="hx-line-built-in:download-2-line" size="22" class="mr-1 text-[#ffffff]" />
              </div>
            </div>
          </div>
        </div>
        <div
          v-else
          class="flex h-full min-h-[240px] items-center justify-center rounded-md border border-dashed border-[var(--el-border-color)] bg-[var(--el-fill-color-light)] text-sm text-[var(--el-text-color-secondary)]"
        >
          当前条件下暂无图标
        </div>
      </div>

      <div class="border-t border-[var(--el-border-color-light)] pt-3">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          background
          :page-sizes="[100, 150, 200]"
          :layout="pagination.layout"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentPageChange"
        />
      </div>
    </div>

    <!--  新增图标  -->
    <Drawer
      v-model="dialogVisible"
      :title="dialogTitle"
      :type="dialogType"
      size="500px"
      @confirm="handleConfirm"
    >
      <IconManagerForm ref="iconManagerFormRef" :icon-lib="library" :current-type-id="currentTypeId" :edit-data="currentRow" />
    </Drawer>

    <!--  导入  -->
    <Drawer
      v-model="importVisible"
      title="导入图标"
      type="import"
      size="500px"
      @confirm="handleImportConfirm"
      @cancel="importVisible = false"
    >
      <IconImport ref="iconImportRef" :icon-lib="library" :current-type-id="currentTypeId" />
    </Drawer>

    <!--  复制图标  -->
    <Drawer
      v-model="copyVisible"
      title="复制图标"
      type="copy"
      size="500px"
      :show-confirm-button="false"
      @cancel="copyVisible = false"
    >
      <IconCopy ref="iconCopyRef" :icon-data="currentRow" :lib-code="library.libCode" />
    </Drawer>

    <!-- 批量新增图标 -->
    <Drawer
      v-model="batchAddVisible"
      title="批量新增图标"
      type="page"
      size="900px"
      :hide-footer="true"
    >
      <IconBatchAdd
        v-if="batchAddVisible"
        :icon-lib="library"
        :icon-type-list="iconTypeList"
        :type-id="currentTypeId"
        @cancel="batchAddVisible = false"
        @confirm="handleBatchAddConfirm"
      />
    </Drawer>
  </MainContainer>
</template>

<style scoped lang="scss">
.text-primary {
  color: var(--el-color-primary);
}

.bg-primary\/10 {
  background-color: var(--el-color-primary-light-9);
}
</style>
