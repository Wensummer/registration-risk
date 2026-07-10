<script setup lang="ts">
import type { SearchItemConfig } from '@udp/component-ui';

import { nextTick, ref } from 'vue';

import { Drawer, Search, Table, useTable } from '@udp/component-ui';

import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import {
  getColumMangerList,
  deleteColumnManger,
  listByCondition,
} from '#/api/column-manager';
import { MainContainer } from '#/components/main-container';

import ColumnForm from './column-form.vue';
import RecycleBin from './RecycleBin.vue';
// 常量定义
const RECYCLE_STATUS = {
  NORMAL: '0',
  RECYCLED: '1',
} as const;

// 页面状态管理
const currentView = ref<'main' | 'recycle'>('main');

// 控制表格组件的显示/隐藏，用于彻底重建表格组件
const tableShow = ref(true);
const addChildFlag = ref(false);
// 查询
const searchParams = ref({});
const searchItems: SearchItemConfig[] = [
  {
    prop: 'columnName',
    label: '栏目名称',
    type: 'input' as const,
    gridCols: 2,
    showInCollapsed: true,
    placeholder: '请输入',
  },
];

const treeProps = {
  children: 'children',
  label: 'columnName',
  hasChildren: 'hasChild',
};

// 列表信息
const columns = [
  { prop: 'columnName', label: '栏目名称' },
  { prop: 'id', label: '栏目id' },
  { prop: 'createUser', label: '创建人', width: 120 },
  { prop: 'createTime', label: '创建时间' },
];

// 公共工具函数：重建表格组件
const rebuildTable = (callback?: () => void) => {
  tableShow.value = false;
  nextTick(() => {
    tableShow.value = true;
    callback?.();
  });
};

// 配置 API
const api = {
  list: (params: any) => {
    params.model.isRecycle = RECYCLE_STATUS.NORMAL;
    return getColumMangerList(params);
  },
  delete: (id: string) => deleteColumnManger(id),
};

// 重写refresh方法，使用老版本懒加载搜索的实现方式
const refresh = () => {
  rebuildTable(() => {
    dicItemRefresh();
  });
};

// 自定义重置函数
const reset = () => {
  // 清空搜索参数
  searchParams.value = {};

  rebuildTable(() => {
    // 调用表格重置
    tableReset();
    // 重新获取数据
    dicItemRefresh();
  });
};

// 自定义搜索函数
const handleSearch = (params: any) => {
  rebuildTable(() => {
    dicItemSearch(params);
  });
};

// 使用 Hook
const {
  loading,
  data,
  refresh: dicItemRefresh,
  reset: tableReset,
  search: dicItemSearch,
  // deleteRow,
  batchDelete,
  handleSelectionChange,
} = useTable({
  api,
  dataTransform: (res: any) => {
    return {
      list: res.records.map((item: any) => {
        return {
          ...item,
          hasChild: +item.hasChild,
          children: item.children || [],
        };
      }),
      total: 0,
    };
  },
});

const drawerVisible = ref(false);
const columnFormRef = ref<typeof ColumnForm>();
const addFlag = ref(true);

const handleAdd = () => {
  drawerVisible.value = true;
  addChildFlag.value = false;
  addFlag.value = true;
};

const addChild = (row: any) => {
  editRow.value = row;
  drawerVisible.value = true;
  addChildFlag.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any) => {
  editRow.value = row;
  drawerVisible.value = true;
  addChildFlag.value = false;
  addFlag.value = false;
};

const handleAddSuccess = async () => {
  const flag = await columnFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    // 显示加载提示
    const loadingMsg = ElMessage({
      type: 'info',
      message: '正在刷新数据...',
      duration: 0,
    });

    // 使用统一的表格重建方法
    rebuildTable(() => {
      refresh();
      // 关闭加载提示
      loadingMsg.close();
    });
  }
};

// 自定义删除方法
const handleDelete = async (row: any) => {
  if (row.hasChild) {
    ElMessage.error('字典项存在子节点，不可移入回收站！');
    return;
  }
  try {
    await ElMessageBox.confirm(
      `确定要把字典项"${row.columnName}"移入回收站？`,
      '移入确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
    await api.delete(row.id);
    ElMessage.success('移入回收站成功');

    // 使用统一的表格重建方法
    rebuildTable(() => {
      refresh();
    });
  } catch (error) {
    if (error !== 'cancel') {
      console.error('移入回收站失败:', error);
      ElMessage.error('移入回收站失败');
    }
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

// 回收站处理方法
const handleRecycleBin = () => {
  currentView.value = 'recycle';
};

// 返回主页面
const handleBackToMain = () => {
  currentView.value = 'main';
};

const lazyLoad = async (
  row: any,
  _treeNode: any,
  resolve: (data: any) => void,
) => {
  try {
    const data = await listByCondition({ parentId: row.id });
    resolve(data); // 必须调用 resolve
  } catch (error) {
    console.error('懒加载失败:', error);
    ElMessage.error('加载子节点失败');
    resolve([]); // 错误时也要调用 resolve
  }
};
</script>
<template>
  <!-- 主页面 -->
  <MainContainer v-if="currentView === 'main'">
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        button-align="left"
        @search="handleSearch"
        @reset="reset"
      />
    </template>
    <Table
      v-if="tableShow"
      row-key="id"
      :data="data"
      :columns="columns"
      :loading="loading"
      :tree-props="treeProps"
      lazy
      :load="lazyLoad"
      show-toolbar
      show-action
      :show-layout="false"
      layout-type="table"
      action-width="240px"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      :on-batch-delete="batchDelete"
    >
      <template #top-actions>
        <el-button type="primary" :icon="Plus" @click="handleAdd">
          新增栏目
        </el-button>
        <el-button @click="handleRecycleBin">回收站</el-button>
      </template>

      <template #action="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">
          编辑
        </el-button>
        <el-button type="primary" link @click="addChild(row)">
          添加子栏目
        </el-button>
        <el-button type="danger" link @click="handleDelete(row)">
          移入回收站
        </el-button>
      </template>
    </Table>
    <Drawer
      v-model="drawerVisible"
      :title="addFlag ? '新增栏目' : '编辑栏目'"
      :type="addFlag ? 'add' : 'edit'"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <ColumnForm
        ref="columnFormRef"
        :edit-data="editRow"
        :add-child-flag="addChildFlag"
      />
    </Drawer>
  </MainContainer>

  <!-- 回收站页面 -->
  <RecycleBin v-else-if="currentView === 'recycle'" @back="handleBackToMain" />
</template>

