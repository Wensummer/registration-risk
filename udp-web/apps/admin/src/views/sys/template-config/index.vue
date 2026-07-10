<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import { h, onBeforeUnmount, ref, watch } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  Icon,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import {
  checkEnable as checkTemplateEnable,
  deletetempLateFormData,
  enableTemplate,
  getTemplateList,
} from '#/api/template-config';
import { requestClient } from '#/api/request';
import { MainContainer } from '#/components/main-container';

import TemplateForm from './components/template-form.vue';

// 定义模板属性类型
export interface ModelPropertyType {
  createTime?: string;
  delFlag?: number | string;
  id?: string;
  templateBuiltin?: number;
  templateIcon?: string;
  templateName?: string;
  templateStatus?: number;
  updateTime?: string;
  avatar?: string;
  status?: number; // 添加status字段
  imageId?: string;
}

// 查询
interface SearchParams {
  templateName?: string;
}
const searchParams = ref<SearchParams>({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'templateName',
    type: 'input',
    width: 260,
    placeholder: '请输入登录页名称',
  },
];

// 列表信息
const columns: TableColumn[] = [
  { prop: 'templateName', label: '模板名称' },
  {
    prop: 'avatar',
    label: '模板封面',
    render: ({ row }: { row: ModelPropertyType }) => {
      // 旧方式：src: `${apiURL}/api/common/image/queryById?id=${row.imageId}`
      if (row.imageId && imageBlobMap.value[row.imageId]) {
        return h('img', {
          src: imageBlobMap.value[row.imageId],
          alt: '模板封面',
          class: 'w-16 h-10 object-cover rounded',
        });
      }
      return h(
        'div',
        {
          class:
            'w-16 h-10 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-400',
        },
        '无封面',
      );
    },
  },
  {
    prop: 'templateStatus',
    label: '状态',
    render: ({ row }: { row: ModelPropertyType }) => {
      return h(
        'el-tag',
        {
          type: +(row.templateStatus || 0) === 1 ? 'success' : 'danger',
          size: 'small',
        },
        +(row.templateStatus || 0) === 1 ? '启用' : '禁用',
      );
    },
  },
  { prop: 'createTime', label: '创建时间' },
];

// 表格操作按钮
const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: ModelPropertyType) => handleEdit(row),
    show: (row: ModelPropertyType) =>
      row.templateBuiltin !== 0 && row.templateStatus === 0,
  },
  {
    key: 'enable',
    label: '启用',
    icon: 'mdi:play-circle-outline',
    onClick: (row: ModelPropertyType) => handleEnableModel(row),
    show: (row: ModelPropertyType) => +(row.templateStatus || 0) !== 1,
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: ModelPropertyType) => handleDelete(row),
    show: (row: ModelPropertyType) =>
      row.templateBuiltin !== 0 && row.templateStatus === 0,
  },
];

// 卡片配置
const cardOptions = ref({
  title: 'templateName',
  columns: [
    { prop: 'templateName', label: '模板名称' },
    { prop: 'createTime', label: '创建时间' },
  ],
  showActions: true,
});

// 配置 API
const api = {
  list: (params: any) => getTemplateList(params),
  delete: (id: string) => deletetempLateFormData(id),
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  deleteRow,
  batchDelete,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

// ---- 图片 blob URL 缓存 ----
const imageBlobMap = ref<Record<string, string>>({});

async function loadImageBlob(imageId: string): Promise<string> {
  if (imageBlobMap.value[imageId]) return imageBlobMap.value[imageId];
  const res = await requestClient.get(
    `/api/common/preview/file?id=${encodeURIComponent(imageId)}`,
    { responseType: 'blob', responseReturn: 'raw' },
  );
  const blobUrl = URL.createObjectURL(res.data);
  imageBlobMap.value[imageId] = blobUrl;
  return blobUrl;
}

watch(data, async (rows) => {
  if (!rows) return;
  const ids: string[] = rows
    .map((r: any) => r.imageId)
    .filter((id: any): id is string => !!id)
    .filter((id: string) => !imageBlobMap.value[id]);
  await Promise.allSettled(ids.map((id: string) => loadImageBlob(id)));
}, { immediate: true });

onBeforeUnmount(() => {
  Object.values(imageBlobMap.value).forEach(url => URL.revokeObjectURL(url));
});
// ---- END 图片 blob URL 缓存 ----

const drawerVisible = ref(false);
const templateFormRef = ref<typeof TemplateForm>();
const addFlag = ref(true);

const handleAdd = () => {
  drawerVisible.value = true;
  addFlag.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: ModelPropertyType) => {
  if (row.templateBuiltin === 0) {
    ElMessage.warning('内置模板不可编辑');
    return;
  }
  // 校验是否启用中
  if (row.id) {
    checkTemplateEnable({ id: row.id }).then((res) => {
      if (res == 0) {
        console.log('handleEdit', row);
        editRow.value = row;
        drawerVisible.value = true;
      }
    });
  }
  addFlag.value = false;
};

// 添加处理删除的包装函数
const handleDelete = (row: ModelPropertyType) => {
  if (row.templateBuiltin === 0) {
    ElMessage.warning('内置模板不可删除');
    return;
  }
  deleteRow(row, true);
};

const handleAddSuccess = async () => {
  const flag = await templateFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

// 启用/停用模板
function handleEnableModel(row: ModelPropertyType) {
  if (row.templateStatus === 1) {
    ElMessage.warning('当前模板已启用');
    return;
  }
  const templateName = row.templateName || '未命名模板';
  ElMessageBox.confirm('确定要启用这条数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    if (row.id) {
      enableTemplate({ id: row.id }).then((res) => {
        if (res == 1) {
          ElMessage.success(`"${templateName}"启用成功`);
          refresh(); // 使用 useTable 的 refresh 方法
        }
      });
    }
  });
}

// 移除重复的 getList 函数，使用 useTable 的数据管理

const checkEnable = async ({ id }: { id: string }) => {
  try {
    return await checkTemplateEnable({ id });
  } catch {
    return 0;
  }
};

const handleFilterSearch = (params: Record<string, any>) => {
  searchParams.value = params;
  search(params);
};

const handleFilterReset = () => {
  reset();
};
</script>
<template>
  <div class="template-config-container h-full w-full">
    <MainContainer>
      <div class="flex h-full w-full flex-col overflow-hidden bg-background">
        <BusinessFilterBar
          v-model="searchParams"
          :items="filterItems"
          :loading="loading"
          @search="handleFilterSearch"
          @reset="handleFilterReset"
        />
        <Table
          :data="data"
          :columns="columns"
          :card-options="cardOptions"
          :loading="loading"
          :pagination="pagination"
          show-toolbar
          show-top-actions
          show-pagination
          show-action
          :show-setting="false"
          :show-layout="true"
          layout-type="table"
          action-width="84px"
          style="min-height: calc(100vh - 300px)"
          @refresh="refresh"
          @selection-change="handleSelectionChange"
          @size-change="handleSizeChange"
          @current-page-change="handleCurrentPageChange"
          :on-batch-delete="batchDelete"
        >
          <template #top-actions>
            <div class="flex flex-wrap items-center gap-2">
              <IconButton type="primary" icon-type="add" @click="handleAdd">
                新增登录页
              </IconButton>
            </div>
          </template>
          <template #action="{ row }">
            <IconActionGroup :actions="actionBtns" :row="row" />
          </template>

          <!-- 卡片自定义内容 -->
          <template #card-item="{ row: item }">
            <div class="group overflow-hidden rounded-lg pb-4">
              <div class="relative mb-2 h-min w-full">
                <!-- 悬浮操作栏 -->
                <div
                  class="absolute bottom-0 left-0 flex h-0 w-full items-end justify-center overflow-hidden bg-black/50 transition-all duration-200 group-hover:h-full group-hover:pb-5"
                >
                  <div
                    class="flex items-center gap-2 rounded-md bg-white px-3 py-2 shadow-lg"
                  >
                    <IconButton
                      type="primary"
                      link
                      icon-type="edit"
                      :disabled="item.templateStatus == 1"
                      @click.stop="handleEdit(item)"
                    >
                      编辑
                    </IconButton>
                    <IconButton
                      type="danger"
                      link
                      icon-type="delete"
                      :disabled="item.templateStatus == 1"
                      @click.stop="handleDelete(item)"
                    >
                      删除
                    </IconButton>
                  </div>
                </div>

                <!-- 模板封面（旧方式：:src="`${apiURL}/api/common/image/queryById?id=${item.imageId}`"） -->
                <img
                  v-if="item.imageId && imageBlobMap[item.imageId]"
                  class="aspect-[16/9] w-full rounded object-cover"
                  :src="imageBlobMap[item.imageId]"
                  alt="模板封面"
                />
                <div
                  v-else
                  class="flex min-h-[120px] w-full items-center justify-center rounded bg-gray-50 text-gray-400"
                >
                  <Icon name="ant-design:picture-outlined" size="32" />
                </div>
              </div>

              <!-- 模板信息 -->
              <div class="flex w-full items-center justify-between px-4">
                <el-tooltip
                  effect="dark"
                  :content="item.templateName || '暂无名称'"
                  placement="top"
                >
                  <div class="truncate text-base font-500 text-foreground leading-[22px]">
                    {{ item.templateName || '暂无名称' }}
                  </div>
                </el-tooltip>
                <el-switch
                  :model-value="item.templateStatus === 1"
                  :disabled="item.templateStatus === 1"
                  @change="() => handleEnableModel(item)"
                />
              </div>

              <div class="mt-1 w-full truncate px-4 text-xs font-400 leading-[17px] text-muted-foreground">
                {{ item.createTime || '-' }}
              </div>
            </div>
          </template>
        </Table>

        <Drawer
          v-model="drawerVisible"
          :title="addFlag ? '新增登录页' : '编辑登录页'"
          :type="addFlag ? 'add' : 'edit'"
          size="600px"
          @confirm="handleAddSuccess"
          @closed="handleDrawerClosed"
        >
          <TemplateForm ref="templateFormRef" :edit-data="editRow" />
        </Drawer>
      </div>
    </MainContainer>
  </div>
</template>

<style lang="scss">
.template-config-container {
  .card-container {
    border-width: 0;
    box-shadow: unset;
  }
}
</style>
