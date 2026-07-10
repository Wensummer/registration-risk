<script setup lang="ts">
import type {
  TemplateGroup,
  TemplateGroupSaveRequest,
  TemplateGroupType,
  TemplateTableType,
} from '../types';

import { computed, reactive, ref, watch } from 'vue';

import { Drawer } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { templateGroupApi } from '#/api/codegen/template-group';

interface Props {
  modelValue: boolean;
  group?: TemplateGroup;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formRef = ref();
const isEdit = computed(() => !!props.group?.id);

const formData = reactive<TemplateGroupSaveRequest>({
  groupName: '',
  groupCode: '',
  groupType: 'CUSTOM',
  tableType: 'SINGLE',
  description: '',
  isDefault: false,
  status: true,
  recordSort: 1,
});

const formRules = {
  groupName: [
    { required: true, message: '分组名称不能为空', trigger: 'blur' },
    {
      min: 2,
      max: 50,
      message: '分组名称长度在 2 到 50 个字符',
      trigger: 'blur',
    },
  ],
  groupCode: [
    { required: true, message: '分组编码不能为空', trigger: 'blur' },
    {
      pattern: /^[a-z]\w*$/i,
      message: '分组编码只能包含字母、数字和下划线，且以字母开头',
      trigger: 'blur',
    },
    {
      min: 2,
      max: 30,
      message: '分组编码长度在 2 到 30 个字符',
      trigger: 'blur',
    },
  ],
  groupType: [{ required: true, message: '请选择分组类型', trigger: 'change' }],
  description: [
    {
      max: 200,
      message: '描述长度不能超过 200 个字符',
      trigger: 'blur',
    },
  ],
  recordSort: [{ type: 'number', message: '排序必须为数字', trigger: 'blur' }],
};

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const groupTypeOptions = [
  { label: '系统默认', value: 'SYSTEM' as TemplateGroupType },
  { label: '自定义', value: 'CUSTOM' as TemplateGroupType },
];
const tableTypeOptions = [
  { label: '单表', value: 'SINGLE' as TemplateTableType },
  { label: '树表', value: 'TREE' as TemplateTableType },
  { label: '父子表', value: 'MAINSUB' as TemplateTableType },
];

// 监听弹窗打开
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      initForm();
    }
  },
);

// 监听数据变化
watch(
  () => props.group,
  () => {
    if (props.modelValue) {
      initForm();
    }
  },
);

const initForm = () => {
  if (props.group) {
    Object.assign(formData, {
      groupName: props.group.groupName,
      groupCode: props.group.groupCode,
      groupType: props.group.groupType,
      description: props.group.description || '',
      isDefault: props.group.isDefault === 1,
      status: props.group.status === 1,
      recordSort: props.group.recordSort || 1,
    });
  } else {
    Object.assign(formData, {
      groupName: '',
      groupCode: '',
      groupType: 'CUSTOM' as TemplateGroupType,
      tableType: 'SINGLE' as TemplateTableType,
      description: '',
      isDefault: false,
      status: true,
      recordSort: 1,
    });
  }
  formRef.value?.clearValidate();
};

const handleSave = async () => {
  try {
    await formRef.value?.validate();

    await (isEdit.value
      ? templateGroupApi.update(props.group!.id!, formData)
      : templateGroupApi.create(formData));

    ElMessage.success(`${isEdit.value ? '更新' : '创建'}成功`);
    emit('save');
    visible.value = false;
  } catch (error: any) {
    console.error('保存失败:', error);
    if (error.message) {
      ElMessage.error(error.message);
    }
  }
};

const handleCancel = () => {
  visible.value = false;
};
</script>

<template>
  <Drawer
    v-model="visible"
    :title="`${isEdit ? '编辑' : '新增'}模板分组`"
    :type="isEdit ? 'edit' : 'add'"
    size="500px"
    @close="handleCancel"
    @confirm="handleSave"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="auto"
      @submit.prevent
    >
      <el-form-item label="分组名称" prop="groupName">
        <el-input
          v-model="formData.groupName"
          placeholder="请输入分组名称"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="分组编码" prop="groupCode">
        <el-input
          v-model="formData.groupCode"
          placeholder="请输入分组编码"
          maxlength="30"
          show-word-limit
          :disabled="isEdit && props.group?.groupType === 'SYSTEM'"
        />
        <div class="form-tip">
          编码用于系统内部标识，只能包含字母、数字和下划线，且以字母开头
        </div>
      </el-form-item>

      <el-form-item label="分组类型" prop="groupType">
        <el-select
          v-model="formData.groupType"
          placeholder="请选择分组类型"
          :disabled="isEdit"
          :show-arrow="false"
        >
          <el-option
            v-for="item in groupTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <div class="form-tip">
          系统默认分组由系统预设，自定义分组可以删除和修改
        </div>
      </el-form-item>

      <el-form-item label="表单类型" prop="tableType">
        <el-select
          v-model="formData.tableType"
          placeholder="请选择表单类型"
          :disabled="isEdit"
          :show-arrow="false"
        >
          <el-option
            v-for="item in tableTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <div class="form-tip">表单默认分组由系统预设</div>
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          placeholder="请输入分组描述"
          :rows="3"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="默认分组">
        <div class="form-item-wrapper">
          <el-switch
            v-model="formData.isDefault"
            active-text="是"
            inactive-text="否"
          />
          <div class="form-tip">默认分组在代码预览时会被优先选择</div>
        </div>
      </el-form-item>

      <el-form-item label="状态">
        <el-switch
          v-model="formData.status"
          active-text="启用"
          inactive-text="禁用"
        />
      </el-form-item>

      <el-form-item label="排序" prop="recordSort">
        <div class="form-item-wrapper">
          <el-input-number
            v-model="formData.recordSort"
            :min="1"
            :max="9999"
            placeholder="请输入排序值"
          />
          <div class="form-tip">数值越大排序越靠前</div>
        </div>
      </el-form-item>
    </el-form>
  </Drawer>
</template>

<style scoped lang="scss">
.form-item-wrapper {
  display: flex;
  flex-direction: column;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.4;
  color: #999;
}
</style>
