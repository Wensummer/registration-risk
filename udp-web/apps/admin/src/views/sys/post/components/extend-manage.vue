<script setup lang="ts">
import type { ExtendFormData } from '#/api/post';

import { onMounted, reactive, ref, watch } from 'vue';

import { Dialog, IconButton, Table, useTable } from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import {
  addExtend,
  deleteExtend,
  getExtendList,
  updateExtend,
} from '#/api/post';

const emit = defineEmits(['refresh']);

// 字段类型映射
const fieldTypeMap = {
  INPUT: '输入框',
  SELECT: '下拉框',
  RADIO: '单选框',
  CHECKBOX: '复选框',
};

// 列表配置
const columns = [
  { prop: 'fieldType', label: '输入类型', minWidth: 80, slot: 'fieldType' },
  { prop: 'fieldName', label: '属性名称', minWidth: 80 },
  {
    prop: 'fieldOption',
    label: '选项',
    minWidth: 150,
    showOverflowTooltip: true,
    slot: 'fieldOption',
  },
  { prop: 'isShow', label: '是否显示', minWidth: 80, slot: 'isShow' },
];

// API配置
const api = {
  list: (_params: any) => getExtendList(),
  delete: (id: string) => deleteExtend({ id }),
};

// 使用Hook
const { loading, data, refresh, pagination } = useTable({
  api,
  initParams: {},
});

// 弹窗状态
const dialogVisible = ref(false);
const isEdit = ref(false);
const submitLoading = ref(false);
const formRef = ref();

// 表单数据
const formData = reactive<ExtendFormData>({
  fieldName: '',
  fieldType: '',
  fieldOption: '',
  isShow: 1,
});

// 选项配置列表
const optionsList = ref<Array<{ name: string; value: string }>>([]);

// 表单验证规则
const formRules = {
  fieldName: [
    { required: true, message: '请输入属性名称', trigger: 'blur' },
    {
      min: 2,
      max: 50,
      message: '属性名称长度应在 2-50 个字符',
      trigger: 'blur',
    },
  ],
  fieldType: [{ required: true, message: '请选择输入类型', trigger: 'change' }],
  fieldOption: [
    {
      validator: (rule: any, value: string, callback: Function) => {
        if (['CHECKBOX', 'RADIO', 'SELECT'].includes(formData.fieldType)) {
          // 检查optionsList是否有有效的选项配置
          const hasValidOptions = optionsList.value.some((option) =>
            option.name.trim(),
          );
          if (hasValidOptions) {
            callback();
          } else {
            callback(new Error('该输入类型必须配置选项'));
          }
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
};

// 新增
const handleAdd = () => {
  isEdit.value = false;
  resetForm();
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row: any) => {
  isEdit.value = true;
  Object.assign(formData, row);
  // 解析选项数据到选项列表
  if (
    ['CHECKBOX', 'RADIO', 'SELECT'].includes(row.fieldType) &&
    row.fieldOption
  ) {
    parseOptionsToList(row.fieldOption);
  } else {
    optionsList.value = [];
  }
  dialogVisible.value = true;
};

// 提交
const handleSubmit = async () => {
  try {
    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) return;

    submitLoading.value = true;

    // 同步选项列表到fieldOption
    if (['CHECKBOX', 'RADIO', 'SELECT'].includes(formData.fieldType)) {
      syncOptionsToField();
    }

    // 准备提交数据
    const submitData = { ...formData };

    // 调用API
    await (isEdit.value ? updateExtend(submitData) : addExtend(submitData));

    ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
    dialogVisible.value = false;
    refresh();
    emit('refresh');
  } catch (error) {
    console.error('提交失败:', error);
    ElMessage.error('提交失败，请重试');
  } finally {
    submitLoading.value = false;
  }
};

// 字段类型变化
const handleFieldTypeChange = () => {
  if (['CHECKBOX', 'RADIO', 'SELECT'].includes(formData.fieldType)) {
    // 如果切换到需要选项的类型，初始化一个空选项
    if (optionsList.value.length === 0) {
      optionsList.value = [{ name: '', value: '' }];
    }
  } else {
    formData.fieldOption = '';
    optionsList.value = [];
  }
};

// 关闭弹窗
const handleDialogClose = () => {
  dialogVisible.value = false;
  resetForm();
};

// 解析选项配置
const parseOptions = (optionsStr: string) => {
  try {
    // 如果是JSON格式，直接解析
    return JSON.parse(optionsStr);
  } catch {
    // 如果不是JSON，按行分割处理
    return optionsStr
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        const [label, value] = line.split(':');
        return {
          label: label?.trim() || '',
          value: value ? value.trim() : label?.trim() || '',
        };
      });
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: undefined,
    fieldName: '',
    fieldType: '',
    fieldOption: '',
    isShow: 1,
  });
  optionsList.value = [];
  formRef.value?.clearValidate();
};

// 添加选项
const addOption = () => {
  optionsList.value.push({ name: '', value: '' });
};

// 删除选项
const removeOption = (index: number) => {
  optionsList.value.splice(index, 1);
};

// 同步选项列表到fieldOption
const syncOptionsToField = () => {
  const options = optionsList.value
    .filter((option) => option.name.trim())
    .map((option) => ({
      label: option.name.trim(),
      value: option.value.trim() || option.name.trim(),
    }));
  formData.fieldOption = JSON.stringify(options);
};

// 从fieldOption解析到选项列表
const parseOptionsToList = (optionsStr: string) => {
  if (!optionsStr) {
    optionsList.value = [];
    return;
  }

  try {
    const options = JSON.parse(optionsStr);
    optionsList.value = options.map((option: any) => ({
      name: option.label || option.name || '',
      value: option.value || '',
    }));
  } catch {
    // 如果不是JSON，按行分割处理
    optionsList.value = optionsStr
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        const [name, value] = line.split(':');
        return {
          name: name?.trim() || '',
          value: value ? value.trim() : name?.trim() || '',
        };
      });
  }
};

// 自定义删除方法
const customDeleteRow = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    await deleteExtend({ id: row.id });
    ElMessage.success('删除成功');

    // 如果当前页只有一条数据且不是第一页，则跳转到上一页
    if (data.value.length === 1 && pagination.currentPage > 1) {
      pagination.currentPage--;
    }

    await refresh();
    emit('refresh');
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

// 监听选项列表变化，触发验证
watch(
  optionsList,
  () => {
    if (['CHECKBOX', 'RADIO', 'SELECT'].includes(formData.fieldType)) {
      // 延迟触发验证，确保DOM更新完成
      setTimeout(() => {
        formRef.value?.validateField('fieldOption');
      }, 100);
    }
  },
  { deep: true },
);

onMounted(() => {
  refresh();
});
</script>

<template>
  <div class="extend-manage w-full h-full flex flex-col">
    <div class="mb-4">
      <IconButton type="primary" icon-type="add" @click="handleAdd">
        新增扩展属性
      </IconButton>
    </div>

    <Table
      class="flex-1 w-full"
      :data="data"
      :columns="columns"
      :loading="loading"
      show-action
      action-width="120px"
      @refresh="refresh"
      :on-edit="handleEdit"
      :on-delete="customDeleteRow"
    >
      <template #fieldType="{ row }">
        <span>{{
          fieldTypeMap[row.fieldType as keyof typeof fieldTypeMap] ||
          row.fieldType
        }}</span>
      </template>

      <template #fieldOption="{ row }">
        <div
          v-if="
            ['SELECT', 'RADIO', 'CHECKBOX'].includes(row.fieldType) &&
            row.fieldOption
          "
          class="flex flex-wrap gap-1"
        >
          <el-tag
            v-for="(option, index) in parseOptions(row.fieldOption)"
            :key="index"
            size="small"
            type="info"
          >
            {{ option.label }}
          </el-tag>
        </div>
        <span v-else class="text-gray-400">-</span>
      </template>

      <template #isShow="{ row }">
        <el-tag :type="row.isShow === 1 ? 'success' : 'danger'" size="small">
          {{ row.isShow === 1 ? '是' : '否' }}
        </el-tag>
      </template>
    </Table>

    <!-- 新增/编辑弹窗 -->
    <Dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑扩展属性' : '新增扩展属性'"
      :type="isEdit ? 'edit' : 'add'"
      width="700px"
      :before-close="handleDialogClose"
      @confirm="handleSubmit"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="属性名称" prop="fieldName">
          <el-input
            v-model="formData.fieldName"
            placeholder="请输入属性名称"
            maxlength="50"
          />
        </el-form-item>

        <el-form-item label="输入类型" prop="fieldType">
          <el-select
            v-model="formData.fieldType"
            placeholder="请选择输入类型"
            :disabled="isEdit"
            class="w-full"
            :show-arrow="false"
            @change="handleFieldTypeChange"
          >
            <el-option label="输入框" value="INPUT" />
            <el-option label="下拉框" value="SELECT" />
            <el-option label="单选框" value="RADIO" />
            <el-option label="复选框" value="CHECKBOX" />
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="['SELECT', 'RADIO', 'CHECKBOX'].includes(formData.fieldType)"
          label="选项配置"
          prop="fieldOption"
        >
          <div class="options-config">
            <div class="options-table">
              <div class="table-header">
                <div class="col-index">序号</div>
                <div class="col-name">属性名</div>
                <div class="col-value">属性值</div>
                <div class="col-action">操作</div>
              </div>
              <div class="table-body">
                <div
                  v-for="(option, index) in optionsList"
                  :key="index"
                  class="table-row"
                >
                  <div class="col-index">{{ index + 1 }}</div>
                  <div class="col-name">
                    <el-input
                      v-model="option.name"
                      placeholder="请输入属性名"
                      size="small"
                      :disabled="isEdit"
                    />
                  </div>
                  <div class="col-value">
                    <el-input
                      v-model="option.value"
                      placeholder="请输入属性值"
                      size="small"
                      :disabled="isEdit"
                    />
                  </div>
                  <div class="col-action">
                    <el-button
                      type="danger"
                      link
                      size="small"
                      :disabled="isEdit"
                      @click="removeOption(index)"
                    >
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <el-button
              type="primary"
              size="small"
              :disabled="isEdit"
              @click="addOption"
              class="mt-2"
            >
              添加
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="是否显示" prop="isShow">
          <el-switch
            v-model="formData.isShow"
            active-text="是"
            inactive-text="否"
            :active-value="1"
            :inactive-value="0"
          />
        </el-form-item>
      </el-form>
    </Dialog>
  </div>
</template>

<style scoped lang="scss">
.extend-manage {
  .mb-4 {
    margin-bottom: 1rem;
  }

  .w-full {
    width: 100%;
  }

  .text-xs {
    font-size: 0.75rem;
  }

  .text-gray-500 {
    color: rgb(107 114 128);
  }

  .mt-1 {
    margin-top: 0.25rem;
  }

  .mt-2 {
    margin-top: 0.5rem;
  }

  .options-config {
    .options-table {
      display: flex;
      flex-direction: column;
      max-height: 300px;
      border: 1px solid #e4e7ed;
      border-radius: 4px;

      .table-header {
        display: flex;
        flex-shrink: 0;
        font-weight: 500;
        color: #606266;
        background-color: #f5f7fa;
        border-bottom: 1px solid #e4e7ed;

        > div {
          padding: 8px 12px;
          border-right: 1px solid #e4e7ed;

          &:last-child {
            border-right: none;
          }
        }
      }

      .table-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
      }

      .table-row {
        display: flex;
        border-bottom: 1px solid #e4e7ed;

        &:last-child {
          border-bottom: none;
        }

        > div {
          display: flex;
          align-items: center;
          padding: 8px 12px;
          border-right: 1px solid #e4e7ed;

          &:last-child {
            border-right: none;
          }
        }
      }

      .col-index {
        justify-content: center;
        width: 60px;
        text-align: center;
      }

      .col-name {
        flex: 1;
        min-width: 150px;
      }

      .col-value {
        flex: 1;
        min-width: 150px;
      }

      .col-action {
        justify-content: center;
        width: 80px;
      }
    }
  }
}

// 只针对扩展属性管理的 dialog 进行垂直居中调整
:deep(.el-overlay) {
  .extend-attribute-dialog {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
  }
}
</style>
