<script setup lang="ts">
import type { ActionButton, BusinessFilterItem, TableColumn } from '@udp/component-ui'; // fjl modify

import { ref, reactive, computed } from 'vue';

import { BusinessFilterBar, Dialog, RichEditor, Table, useTable } from '@udp/component-ui'; // fjl modify

import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import * as ConsultApi from '#/api/consult';
import { baseUrlFile } from '#/api/request';
import { MainContainer } from '#/components/main-container';
import { UploadImgNew } from '#/components/upload-img-new';
import { useAppConfig } from '@udp/hooks';
import { useAccessStore } from '@udp/stores';

// 生成附件编号
const generateAnnexNum = (suffix = ''): string => {
  const rndNum = (n: number) => {
    let result = '';
    for (let i = 0; i < n; i++) {
      result += Math.floor(Math.random() * 10);
    }
    return result;
  };
  return rndNum(10) + new Date().getTime() + suffix;
};

// fjl modify: SearchItemConfig -> BusinessFilterItem
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'title',
    type: 'input',
    width: 240,
    placeholder: '请输入新闻标题',
  },
  {
    prop: 'publishTime',
    type: 'daterange',
    placeholder: '请选择日期范围',
    props: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      rangeSeparator: '至',
      startPlaceholder: '开始日期',
      endPlaceholder: '结束日期',
    },
  },
];

const searchParams = ref({});

const selectedIds = ref<string[]>([]);

const columns: TableColumn[] = [
  {
    prop: 'title',
    label: '标题',
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: 'source',
    label: '新闻来源',
    width: 120,
    align: 'center',
  },
  {
    prop: 'peopleName',
    label: '发布人',
    width: 100,
    align: 'center',
  },
  {
    prop: 'time',
    label: '发布时间',
    width: 180,
    align: 'center',
  },
  {
    prop: 'topFlag',
    label: '是否置顶',
    width: 100,
    align: 'center',
    slot: 'topFlag',
  },
  {
    prop: 'hidingFlag',
    label: '是否推送',
    width: 100,
    align: 'center',
    slot: 'hidingFlag',
  },
];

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
    visible: (row: any) => row.topFlag === 0 && row.hidingFlag === 0,
    onClick: (row: any) => handleEdit(row),
  },
  {
    text: '删除',
    type: 'danger',
    link: true,
    visible: (row: any) => row.topFlag === 0 && row.hidingFlag === 0,
    onClick: (row: any) => handleDelete(row),
  },
];

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const params = {
      page: current,
      size,
      title: model?.title || null,
      startTime: model?.publishTime?.[0] ? `${model.publishTime[0]} 00:00:00` : null,
      endTime: model?.publishTime?.[1] ? `${model.publishTime[1]} 23:59:59` : null,
    };
    return ConsultApi.queryPageTbNewsByCondition(params);
  },
  delete: (id: string) => ConsultApi.removeTbNewsByTableId(id),
};

const {
  loading,
  data,
  pagination,
  refresh,
  search,
  reset,
  deleteRow,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api,
  dataTransform: (response: any) => {
    const list = response.data || response.records || response.list || [];
    return {
      list,
      total: response.total || response.recordsTotal || 0,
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
  source: '',
  content: '',
  thumbnailUrl: '',
  topFlag: 0,
  hidingFlag: 0,
  bannerShowFlag: 0,
});

const formRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
};

// 图片相关
const imageUrl = ref('');
const imageFileList = ref<{ url: string; fileUrl: string; annexNum?: string; id?: string }[]>([]);
const annexNum = ref('');

// 富文本编辑器配置
const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);
const accessStore = useAccessStore();
const uploadUrl = computed(() => `${apiURL}/api/common/upload/file`);
const accessToken = computed(() => accessStore.accessToken || '');

// 处理富文本编辑器内容变化
const handleContentChange = (value: string) => {
  formData.content = value;
};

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
    // 逐个删除
    for (const id of selectedIds.value) {
      await ConsultApi.removeTbNewsByTableId(id);
    }
    ElMessage.success('删除成功');
    selectedIds.value = [];
    refresh();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

// 切换置顶状态
const handleTopChange = async (row: any) => {
  try {
    await ConsultApi.changeTbNewsTopStatus(row.id);
    ElMessage.success('修改成功');
    refresh();
  } catch {
    ElMessage.error('修改失败');
  }
};

// 切换推送状态
const handlePushChange = async (row: any) => {
  try {
    await ConsultApi.changeTbNewsPushStatus(row.id);
    ElMessage.success('修改成功');
    refresh();
  } catch {
    ElMessage.error('修改失败');
  }
};

// 新增
const handleAdd = () => {
  annexNum.value = generateAnnexNum('news');
  formData.id = '';
  formData.title = '';
  formData.source = '';
  formData.content = '';
  formData.thumbnailUrl = '';
  formData.topFlag = 0;
  formData.hidingFlag = 0;
  formData.bannerShowFlag = 0;
  imageUrl.value = '';
  imageFileList.value = [];
  dialogTitle.value = '新增时政要闻';
  isView.value = false;
  dialogVisible.value = true;
};

// 查看
const handleView = async (row: any) => {
  try {
    const res = await ConsultApi.queryTbNewsByTableId(row.id);
    formData.id = res.id || '';
    formData.title = res.title || '';
    formData.source = res.source || '';
    formData.content = res.content || '';
    formData.thumbnailUrl = res.thumbnailUrl || '';
    formData.topFlag = res.topFlag || 0;
    formData.hidingFlag = res.hidingFlag || 0;
    formData.bannerShowFlag = res.bannerShowFlag || 0;
    // 处理图片回显（根据 fileRelations 判断）
    const fileRelations = (res as any).fileRelations;
    if (fileRelations && fileRelations.length > 0) {
      const firstFile = fileRelations[0];
      imageUrl.value = baseUrlFile + firstFile.fileUrl;
      annexNum.value = firstFile.annexNum || generateAnnexNum('news');
      imageFileList.value = [{
        url: baseUrlFile + firstFile.fileUrl,
        fileUrl: firstFile.fileUrl,
        annexNum: firstFile.annexNum,
        id: firstFile.id,
      }];
    } else {
      imageUrl.value = '';
      annexNum.value = (res as any).annexNo || generateAnnexNum('news');
      imageFileList.value = [];
    }
    dialogTitle.value = '查看时政要闻';
    isView.value = true;
    dialogVisible.value = true;
  } catch {
    ElMessage.error('获取详情失败');
  }
};

// 编辑
const handleEdit = async (row: any) => {
  try {
    const res = await ConsultApi.queryTbNewsByTableId(row.id);
    formData.id = res.id || '';
    formData.title = res.title || '';
    formData.source = res.source || '';
    formData.content = res.content || '';
    formData.thumbnailUrl = res.thumbnailUrl || '';
    formData.topFlag = res.topFlag || 0;
    formData.hidingFlag = res.hidingFlag || 0;
    formData.bannerShowFlag = res.bannerShowFlag || 0;
    // 处理图片回显（根据 fileRelations 判断）
    const fileRelations = (res as any).fileRelations;
    if (fileRelations && fileRelations.length > 0) {
      const firstFile = fileRelations[0];
      imageUrl.value = baseUrlFile + firstFile.fileUrl;
      annexNum.value = firstFile.annexNum || generateAnnexNum('news');
      imageFileList.value = [{
        url: baseUrlFile + firstFile.fileUrl,
        fileUrl: firstFile.fileUrl,
        annexNum: firstFile.annexNum,
        id: firstFile.id,
      }];
    } else {
      imageUrl.value = '';
      annexNum.value = (res as any).annexNo || generateAnnexNum('news');
      imageFileList.value = [];
    }
    dialogTitle.value = '编辑时政要闻';
    isView.value = false;
    dialogVisible.value = true;
  } catch {
    ElMessage.error('获取详情失败');
  }
};

// 上传成功回调
const handleUploadSuccess = (result: any) => {
  if (result.annexNum) {
    annexNum.value = result.annexNum;
  }
};

// 删除图片回调
const handleUploadRemove = () => {
  imageUrl.value = '';
  imageFileList.value = [];
};

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定删除该条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await ConsultApi.removeTbNewsByTableId(row.id);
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
    await ConsultApi.saveOrUpdateTbNews({
      id: formData.id || undefined,
      title: formData.title,
      source: formData.source,
      content: formData.content,
      thumbnailUrl: formData.thumbnailUrl,
      annexNo: annexNum.value,
      topFlag: formData.topFlag,
      hidingFlag: formData.hidingFlag,
      bannerShowFlag: formData.bannerShowFlag,
    });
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
      action-width="180px"
      :column-action-btns="actionBtns"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增</el-button>
      </template>

      <template #topFlag="{ row }">
        <el-switch
          :model-value="row.topFlag === 1"
          @change="handleTopChange(row)"
        />
      </template>

      <template #hidingFlag="{ row }">
        <el-switch
          :model-value="row.hidingFlag === 1"
          @change="handlePushChange(row)"
        />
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
        <el-form-item label="标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入标题"
            :disabled="isView"
            maxlength="50"
          />
        </el-form-item>

        <el-form-item label="详情">
          <RichEditor
            v-model="formData.content"
            height="300px"
            :read-only="isView"
            :upload-url="uploadUrl"
            :access-token="accessToken"
            @update:model-value="handleContentChange"
          />
        </el-form-item>

        <el-form-item label="新闻封面">
          <UploadImgNew
            v-model="imageUrl"
            :file-list="imageFileList"
            :annex-num="annexNum"
            :limit-size="5"
            :disabled="isView"
            @uploadSuccess="handleUploadSuccess"
            @remove="handleUploadRemove"
          />
        </el-form-item>

        <el-form-item label="是否推送">
          <el-switch
            v-model="formData.hidingFlag"
            :active-value="1"
            :inactive-value="0"
            :disabled="isView"
          />
        </el-form-item>

        <el-form-item label="是否置顶">
          <el-switch
            v-model="formData.topFlag"
            :active-value="1"
            :inactive-value="0"
            :disabled="isView"
          />
        </el-form-item>

        <el-form-item label="设为轮播图">
          <el-switch
            v-model="formData.bannerShowFlag"
            :active-value="1"
            :inactive-value="0"
            :disabled="isView"
          />
        </el-form-item>
      </el-form>
    </Dialog>
  </MainContainer>
</template>
