<template>
  <div class="flex h-full w-full flex-col">
    <div class="mb-4 w-full text-right">
      <IconButton type="primary" icon-type="refresh" @click="syncDic">字典同步</IconButton>
    </div>
    <el-form :model="formData" label-width="auto" disabled>
      <el-form-item label="查询SQL">
        <el-input v-model="formData.sqlDicSelectSql" type="textarea" />
      </el-form-item>
      <el-form-item label="字典名" style="margin-bottom: 10px">
        <el-input v-model="formData.sqlDicName" type="text" />
      </el-form-item>
      <el-form-item label="字典编码" style="margin-bottom: 10px">
        <el-input v-model="formData.sqlDicCode" type="text" />
      </el-form-item>
      <el-form-item label="字典项编码列" style="margin-bottom: 10px">
        <el-input v-model="formData.sqlDicItemCodeColumn" type="text" />
      </el-form-item>
      <el-form-item label="字典项值列" style="margin-bottom: 10px">
        <el-input v-model="formData.sqlItemValueColumn" type="text" />
      </el-form-item>
    </el-form>
    <el-divider>查询SQL执行结果</el-divider>
    <div class="flex-1">
      <el-table :data="resuleList" stripe height="100%">
        <el-table-column prop="itemCode" label="字典项编码" min-width="120" />
        <el-table-column prop="itemValue" label="字典项值" min-width="120" />
      </el-table>
    </div>
    <el-pagination
      background
      layout="total, ->, prev, pager, next, sizes, jumper"
      :page-sizes="[5, 10]"
      :pager-count="5"
      v-model:current-page="resultPageInfo.page"
      v-model:page-size="resultPageInfo.pageSize"
      :total="resultPageInfo.total"
      style="margin-top: 10px"
    />
    <el-divider>字典表预览</el-divider>
    <div class="flex-1">
      <el-table :data="itemList" stripe height="100%">
        <el-table-column prop="itemCode" label="字典项编码" min-width="120" />
        <el-table-column prop="itemValue" label="字典项值" min-width="120" />
      </el-table>
    </div>
    <el-pagination
      background
      layout="total, ->, prev, pager, next, sizes, jumper"
      :page-sizes="[5, 10]"
      :pager-count="5"
      v-model:current-page="itemPageInfo.page"
      v-model:page-size="itemPageInfo.pageSize"
      :total="itemPageInfo.total"
      style="margin-top: 10px;"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { IconButton } from '@udp/component-ui'
import { getSqlDicResultListApi, getDicItemList, syncSqlDic } from '#/api/dic';

export type SqlResultInfoType = {
  itemCode?: string;
  itemValue?: string;
};

export type DicItemInfoType = {
  id?: string;
  itemCode?: string;
  itemValue?: string;
  itemSort?: string;
  dicId?: string;
  itemParentId?: string;
};

const props = defineProps<{
  editData?: any;
}>();

// 字典同步
const syncDic = () => {
  ElMessageBox.confirm('确定同步？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    syncSqlDic({
      id: props?.editData.id,
      sqlDicSelectSql: props?.editData.sqlDicSelectSql,
      sqlItemValueColumn: props?.editData.sqlItemValueColumn,
      sqlDicItemCodeColumn: props?.editData.sqlItemValueColumn,
      sqlDicName: props?.editData.sqlDicName,
      sqlDicCode: props?.editData.sqlDicCode,
      sqlDicDescription: props?.editData.SqlDicDescription,
    }).then(() => {
      ElMessage.success('同步成功');
      getDicItemLists();
      getResultTableData();
      // cleanDicCache('sql', unref(props)?.dicCode)
    });
  });
};

/** 执行结果列表 */
const resuleList = ref<SqlResultInfoType[]>([]);
const resultPageInfo = ref({
  total: 0,
  pageSize: 5,
  page: 1,
});
const getResultTableData = () => {
  getSqlDicResultListApi({
    model: {
      id: props?.editData.id,
      sqlDicSelectSql: props?.editData.sqlDicSelectSql,
      sqlItemValueColumn: props?.editData.sqlItemValueColumn,
      sqlDicItemCodeColumn: props?.editData.sqlItemValueColumn,
    },
    current: resultPageInfo.value.page,
    size: resultPageInfo.value.pageSize,
  }).then((res) => {
    console.log(res);
    if (res) {
      resuleList.value = res.records;
      resultPageInfo.value.total = res.total;
      resultPageInfo.value.page = res.current;
      resultPageInfo.value.pageSize = res.size;
    } else {
      ElMessage.error(res.msg);
    }
  });
};
watch(
  () => resultPageInfo.value.page,
  () => getResultTableData(),
);
watch(
  () => resultPageInfo.value.pageSize,
  () => {
    if (resultPageInfo.value.page === 1) {
      getResultTableData();
    } else {
      resultPageInfo.value.page = 1;
    }
  },
);

/** 字典项列表 */
const itemList = ref<DicItemInfoType[]>([]);
const itemPageInfo = ref({
  total: 0,
  pageSize: 5,
  page: 1,
});

const getDicItemLists = () => {
  getDicItemList({
    model: {
      dicId: props?.editData.id,
    },
    current: itemPageInfo.value.page,
    size: itemPageInfo.value.pageSize,
  }).then((res) => {
    if (res.code !== -1) {
      itemList.value = res.records;
      itemPageInfo.value.total = res.total;
    } else {
      ElMessage.error(res.msg);
    }
  });
};
watch(
  () => itemPageInfo.value.page,
  () => getDicItemLists(),
);
watch(
  () => itemPageInfo.value.pageSize,
  () => {
    if (itemPageInfo.value.page === 1) {
      getDicItemLists();
    } else {
      itemPageInfo.value.page = 1;
    }
  },
);

onMounted(() => {
  // getDicInfo()
  getDicItemLists();
  getResultTableData();
});

const formRef = ref();

// 表单数据
const formData = reactive({
  sqlDicName: '',
  sqlDicSelectSql: '',
  sqlDicCode: '',
  sqlItemValueColumn: '',
  sqlDicItemCodeColumn: '',
  dicDescription: '',
});

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

// 初始化表单数据
const initFormData = (data?: any) => {
  if (data?.id) {
    // 保持响应式，逐个属性赋值
    Object.assign(formData, {
      id: data.id || null,
      sqlDicName: data.sqlDicName || '',
      sqlDicSelectSql: data.sqlDicSelectSql || '',
      sqlDicCode: data.sqlDicCode || '',
      sqlItemValueColumn: data.sqlItemValueColumn || '',
      sqlDicItemCodeColumn: data.sqlDicItemCodeColumn || '',
      dicDescription: data.dicDescription || '',
    });
  } else {
    // 重置表单数据
    Object.assign(formData, {
      id: null,
      sqlDicName: '',
      sqlDicSelectSql: '',
      sqlDicCode: '',
      sqlItemValueColumn: '',
      sqlDicItemCodeColumn: '',
      dicDescription: '',
    });
  }
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    console.log('编辑数据变化:', newData);
    initFormData(newData);
  },
  { immediate: true, deep: true },
);

// 生命周期
onMounted(() => {
  console.log('表单组件已挂载');
  // 初始化数据已在watch中处理
});

// 重置表单
const resetForm = () => {
  // 重置表单数据
  initFormData();

  // 清除表单验证
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

defineExpose({
  handleCancel,
  resetForm,
  initFormData,
});
</script>

