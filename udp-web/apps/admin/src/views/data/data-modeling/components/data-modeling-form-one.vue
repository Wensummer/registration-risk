<script setup lang="ts">
import type { DataModeling, TableInfo } from '#/api/data-modeling/types';

import { computed, onMounted, ref, watch } from 'vue';

// 定义表单验证规则
import { getDataConnectPage } from '#/api/data-connect';
import { checkTableName, getTableList } from '#/api/data-modeling';

const props = defineProps({
  editData: {
    type: Object,
    default: () => {},
  },
  readonly: {
    type: Boolean,
    default: false,
  },
});

const linkOptions = ref<{ label: string; value: string }[]>([]);

const tableList = ref<{ label: string; value: string }[]>([]);

const formRef = ref();

const formData = ref<DataModeling>({
  modelName: '',
  tableName: '',
  linkId: '',
  linkType: 2,
  linkName: '',
  description: '',
  columns: [],
  sort: 1,
});

// 计算是否禁用表单
const isFormDisabled = computed(() => {
  return formData.value.linkDeleted !== 0 || props.readonly;
});

const rules = computed(() => {
  return {
    modelName: [{ required: true, message: '请输入模型名', trigger: 'blur' }],
    tableName: [
      { required: true, message: '请输入表名', trigger: ['blur', 'change'] },
      {
        validator: (
          _rule: any,
          value: string,
          callback: (error?: Error) => void,
        ) => {
          if (!value) {
            callback(new Error('请输入表名'));
            return;
          }
          if (!/^[a-z_]\w*$/i.test(value)) {
            callback(
              new Error(
                '表名只能包含字母、数字和下划线，且必须以字母或下划线开头',
              ),
            );
          }
          if (!props.editData.id && formData.value.linkType === 1) {
            // 新建已有表时，不校验唯一性
            callback();
            return;
          }
          if (!formData.value.linkId) {
            callback(new Error('请先选择数据连接'));
            return;
          }
          checkTableName({
            linkId: formData.value.linkId,
            tableName: value,
            ...(props.editData?.id && { id: props.editData.id }),
          }).then((res) => {
            if (res) {
              callback(new Error('表名已存在'));
            } else {
              callback();
            }
          });
        },
        trigger: ['blur', 'change'],
      },
    ],
    linkId: [{ required: true, message: '请选择数据连接', trigger: 'blur' }],
  };
});

// 使用watch监听linkType,避免@change事件触发tableName的校验规则
watch(
  () => formData.value.linkType,
  () => {
    formData.value.tableName = '';
  },
);

// 当数据连接改变时，获取当前数据源下的表列表
const handleLinkIdChange = () => {
  formData.value.tableName = '';
  getCurrentTableList();
};

// 获取当前数据源下的表列表
function getCurrentTableList() {
  getTableList(formData.value.linkId).then((res) => {
    tableList.value =
      res?.map((item: TableInfo) => ({
        label: item.tableName,
        value: item.tableName,
      })) || [];
  });
}

// 提交表单数据
const handleSubmit = async () => {
  const valid = await formRef.value.validate();
  if (!valid) {
    return;
  }
  return {
    ...formData.value,
    linkName: linkOptions.value.find(
      (item) => item.value === formData.value.linkId,
    )?.label,
  };
};

// 获取数据连接列表
function getDataLinkList() {
  getDataConnectPage({
    model: {},
    current: -1,
    size: 100,
  }).then((res) => {
    console.log('数据连接res:', res);
    linkOptions.value =
      res.records?.map((item: any) => ({
        label: item.fullName,
        value: item.id,
      })) || [];
  });
}

watch(
  () => props.editData,
  (val) => {
    Object.assign(formData.value, val);
  },
  {
    immediate: true,
    deep: true,
  },
);

onMounted(() => {
  getDataLinkList();
});

defineExpose({
  handleSubmit,
});
</script>
<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="auto"
    :validate-on-rule-change="false"
    :disabled="isFormDisabled"
  >
    <el-form-item label="模型名称" prop="modelName">
      <el-input
        v-model.trim="formData.modelName"
        placeholder="请输入模型名"
        clearable
        :maxlength="50"
      />
    </el-form-item>
    <el-form-item label="数据连接" prop="linkId">
      <el-select
        v-if="formData.linkDeleted === 0"
        v-model="formData.linkId"
        placeholder="请选择数据连接"
        :disabled="!!formData.id"
        :show-arrow="false"
        @change="handleLinkIdChange"
      >
        <el-option
          v-for="item in linkOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-input
        v-else
        v-model="formData.linkName"
        placeholder="暂未找到该数据连接"
        clearable
        disabled
        :maxlength="50"
      />
    </el-form-item>
    <el-form-item label="数据表" prop="tableName">
      <el-radio-group
        v-if="!formData.id"
        v-model="formData.linkType"
        class="mb-2"
      >
        <el-radio :value="1">已有表</el-radio>
        <el-radio :value="2">自建表</el-radio>
      </el-radio-group>
      <el-select
        v-if="formData.linkType === 1"
        v-model="formData.tableName"
        placeholder="请选择已有表"
        filterable
        :show-arrow="false"
      >
        <el-option
          v-for="item in tableList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-input
        v-else
        v-model.trim="formData.tableName"
        placeholder="请输入表名"
        clearable
        :disabled="!!editData?.id"
        :maxlength="50"
      />
    </el-form-item>
    <el-form-item label="排序" prop="sort">
      <el-input-number
        v-model="formData.sort"
        placeholder="请输入排序"
        :min="1"
        :max="999999"
        class="w-full"
      />
    </el-form-item>
    <el-form-item label="说明" prop="description">
      <el-input
        v-model="formData.description"
        placeholder="请输入说明"
        clearable
        type="textarea"
        :maxlength="50"
      />
    </el-form-item>
  </el-form>
</template>
<style scoped lang="scss">
:deep(.el-table__cell .el-form-item) {
  margin-bottom: 0;
}
</style>
