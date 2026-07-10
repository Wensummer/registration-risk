<script setup lang="ts">
import type { ActionButton, BusinessFilterItem, TableColumn } from '@udp/component-ui'; // fjl modify

import { ref, reactive, computed } from 'vue';

import { BusinessFilterBar, Dialog, RichEditor, Table, useTable } from '@udp/component-ui'; // fjl modify

import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import * as ConsultApi from '#/api/consult';
import { MainContainer } from '#/components/main-container';
import { useAppConfig } from '@udp/hooks';
import { useAccessStore } from '@udp/stores';

// fjl modify: SearchItemConfig -> BusinessFilterItem
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'title',
    type: 'input',
    width: 240,
    placeholder: '请输入公告标题',
  },
  {
    prop: 'noticeType',
    type: 'select',
    placeholder: '请选择类型',
    options: [
      { label: '通知', value: '1' },
      { label: '公告', value: '2' },
    ],
  },
  {
    prop: 'peopleName',
    type: 'input',
    width: 240,
    placeholder: '请输入发布人员',
  },
];

const searchParams = ref({});

const selectedIds = ref<string[]>([]);

const columns: TableColumn[] = [
  {
    prop: 'title',
    label: '公告标题',
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: 'noticeType',
    label: '公告类型',
    width: 100,
    align: 'center',
    slot: 'noticeType',
  },
  {
    prop: 'status',
    label: '状态',
    width: 100,
    align: 'center',
    slot: 'status',
  },
  {
    prop: 'peopleName',
    label: '发布人',
    width: 100,
    align: 'center',
  },
  {
    prop: 'time',
    label: '创建时间',
    width: 180,
    align: 'center',
  },
];

// 富文本编辑器配置
const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);
const accessStore = useAccessStore();
const uploadUrl = computed(() => `${apiURL}/api/common/upload/file`);
const accessToken = computed(() => accessStore.accessToken || '');

// 处理富文本编辑器内容变化
const handleContentChange = (value: string) => {
  formData.content = value;
};

// 配置 API
const api = {
  list: async ({ current, size, model }: any) => {
    const params: any = {
      page: current - 1,
      size,
    };
    if (model?.title) {
      params.noticeTitle = model.title;
    }
    if (model?.noticeType) {
      params.noticeType = model.noticeType;
    }
    if (model?.peopleName) {
      params.createUserName = model.peopleName;
    }
    const res = await ConsultApi.queryPageNoticeByCondition(params);
    // 接口可能返回纯数组或 { data, total } 对象，统一标准化
    if (Array.isArray(res)) {
      return { data: res, total: res.length };
    }
    return res;
  },
};

const {
  loading,
  data,
  pagination,
  refresh,
  search,
  reset,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api,
  dataTransform: (response: any) => {
    const rawList = Array.isArray(response) ? response : (response.data || []);
    const mappedList = rawList.map((item: any) => ({
      id: item.noticeId,
      title: item.noticeTitle,
      noticeType: item.noticeType,
      content: item.noticeContent,
      status: item.status,
      peopleName: item.createUserName,
      time: item.createTime,
      topFlag: item.topFlag ?? 0,
    }));
    return {
      list: mappedList,
      total: response.total || response.recordsTotal || rawList.length,
    };
  },
});

const dialogVisible = ref(false);
const dialogTitle = ref('');
const isView = ref(false);
const formRef = ref();

const formData = reactive({
  id: '',
  title: '',
  noticeType: '',
  status: '0',
  content: '',
});

const formRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  noticeType: [{ required: true, message: '请选择公告类型', trigger: 'change' }],
};

// 公告类型映射
const noticeTypeMap: Record<string, string> = {
  '1': '通知',
  '2': '公告',
};

// 状态映射
const statusMap: Record<string, string> = {
  '0': '正常',
  '1': '关闭',
};

// 操作按钮
const actionBtns: ActionButton[] = [
  {
    text: '查看',
    type: 'primary',
    link: true,
    onClick: (row: any) => handleView(row),
  },
  {
    text: '编辑',
    type: 'primary',
    link: true,
    onClick: (row: any) => handleEdit(row),
  },
  {
    text: '删除',
    type: 'danger',
    link: true,
    onClick: (row: any) => handleDelete(row),
  },
];

// fjl modify: handleSearch -> handleFilterSearch
const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

// fjl modify: handleReset -> handleFilterReset
const handleFilterReset = () => {
  reset();
};

// 选择变化
const handleSelectionChange = (rows: any[]) => {
  selectedIds.value = rows.map((row: any) => row.id);
};

// 批量删除
const handleDeleteMultiple = async () => {
  if (selectedIds.value.length < 1) {
    ElMessage.warning('请至少选择一条数据');
    return;
  }
  try {
    await ElMessageBox.confirm('确定删除选中的数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await ConsultApi.removeConsultBatch(selectedIds.value);
    ElMessage.success('删除成功');
    selectedIds.value = [];
    refresh();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

// 新增
const handleAdd = () => {
  formData.id = '';
  formData.title = '';
  formData.noticeType = '';
  formData.status = '0';
  formData.content = '';
  dialogTitle.value = '新增通知公告';
  isView.value = false;
  dialogVisible.value = true;
};

// 查看
const handleView = async (row: any) => {
  try {
    const res = await ConsultApi.queryConsultByTableId(row.id);
    formData.id = res.noticeId || '';
    formData.title = res.noticeTitle || '';
    formData.noticeType = res.noticeType || '';
    formData.status = res.status ?? '0';
    formData.content = res.noticeContent || '';
    dialogTitle.value = '查看通知公告';
    isView.value = true;
    dialogVisible.value = true;
  } catch {
    ElMessage.error('获取详情失败');
  }
};

// 编辑
const handleEdit = async (row: any) => {
  try {
    const res = await ConsultApi.queryConsultByTableId(row.id);
    formData.id = res.noticeId || '';
    formData.title = res.noticeTitle || '';
    formData.noticeType = res.noticeType || '';
    formData.status = res.status ?? '0';
    formData.content = res.noticeContent || '';
    dialogTitle.value = '编辑通知公告';
    isView.value = false;
    dialogVisible.value = true;
  } catch {
    ElMessage.error('获取详情失败');
  }
};

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定删除该条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await ConsultApi.removeConsultByTableId(row.id);
    ElMessage.success('删除成功');
    refresh();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

// 弹窗确认
const handleConfirm = async () => {
  try {
    const params = {
      noticeId: formData.id || undefined,
      noticeTitle: formData.title,
      noticeType: formData.noticeType,
      status: formData.status,
      noticeContent: formData.content,
    };
    if (formData.id) {
      await ConsultApi.updateNotice(params);
    } else {
      await ConsultApi.addNotice(params);
    }
    ElMessage.success('保存成功');
    dialogVisible.value = false;
    refresh();
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败');
  }
};

// 弹窗关闭
const handleClose = () => {
  dialogVisible.value = false;
};
</script>

<template>
  <MainContainer>
    <!-- fjl modify: Search -> BusinessFilterBar -->
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      />

    <Table
      :columns="columns"
      :data="data"
      :loading="loading"
      :pagination="pagination"
      show-pagination
      show-top-actions
      show-action
      selection
      action-width="180px"
      :column-action-btns="actionBtns"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增</el-button>
        <el-button type="danger" @click="handleDeleteMultiple">批量删除</el-button>
      </template>

      <template #noticeType="{ row }">
        <span>{{ noticeTypeMap[row.noticeType] || '-' }}</span>
      </template>

      <template #status="{ row }">
        <span>{{ statusMap[row.status] || '-' }}</span>
      </template>
    </Table>
    </div>

    <!-- 表单弹窗 -->
    <Dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      @confirm="handleConfirm"
      @close="handleClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="公告标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入公告标题"
            :disabled="isView"
            maxlength="50"
          />
        </el-form-item>

        <el-form-item label="公告类型" prop="noticeType">
          <el-select v-model="formData.noticeType" placeholder="请选择" :disabled="isView">
            <el-option label="通知" value="1" />
            <el-option label="公告" value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status" :disabled="isView">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">关闭</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="内容">
          <RichEditor
            v-model="formData.content"
            height="300px"
            :read-only="isView"
            :upload-url="uploadUrl"
            :access-token="accessToken"
            @update:model-value="handleContentChange"
          />
        </el-form-item>
      </el-form>
    </Dialog>
  </MainContainer>
</template>
