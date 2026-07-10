<script setup lang="ts">
import type {
  TemplateFile,
  TemplateFileLocal,
  TemplateFileSaveRequest,
  TemplateFileType,
} from '../types';

import { computed, reactive, ref, watch } from 'vue';

import { Drawer } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { templateFileApi } from '#/api/codegen/template-file';

interface Props {
  modelValue: boolean;
  file?: TemplateFile;
  groupId?: number;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formRef = ref();
const isEdit = computed(() => !!props.file?.id);

const formData = reactive<TemplateFileSaveRequest>({
  groupId: 0,
  fileName: '',
  fileLocal: 'CONTROLLER',
  fileType: 'JAVA',
  templateContent: '',
  description: '',
  status: true,
  recordSort: 1,
});

const formRules = {
  fileName: [
    { required: true, message: '文件名不能为空', trigger: 'blur' },
    {
      min: 1,
      max: 100,
      message: '文件名长度在 1 到 100 个字符',
      trigger: 'blur',
    },
  ],
  fileType: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
  fileLocal: [{ required: true, message: '请选择文件路径', trigger: 'change' }],
  description: [
    {
      max: 200,
      message: '描述长度不能超过 200 个字符',
      trigger: 'blur',
    },
  ],
  templateContent: [
    { required: true, message: '模板内容不能为空', trigger: 'blur' },
    {
      max: 50_000,
      message: '模板内容长度不能超过 50000 个字符',
      trigger: 'blur',
    },
  ],
  recordSort: [{ type: 'number', message: '排序必须为数字', trigger: 'blur' }],
};

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const fileTypeOptions = [
  { label: 'JAVA', value: 'JAVA' as TemplateFileType },
  { label: 'VUE', value: 'VUE' as TemplateFileType },
  { label: 'XML', value: 'XML' as TemplateFileType },
  { label: 'SQL', value: 'SQL' as TemplateFileType },
  { label: 'TS', value: 'TS' as TemplateFileType },
  { label: '其他', value: 'OTHER' as TemplateFileType },
];
const fileLocalOptions = [
  { label: '控制器层（Controller）', value: 'CONTROLLER' as TemplateFileLocal },
  { label: '实体对象（Entity）', value: 'ENTITY' as TemplateFileLocal },
  { label: 'Feign客户端（Feign）', value: 'FEIGN' as TemplateFileLocal },
  { label: 'Mapper映射（Mapper）', value: 'MAPPER' as TemplateFileLocal },
  { label: '数据模型（Model）', value: 'MODEL' as TemplateFileLocal },
  { label: '服务层（Service）', value: 'SERVICE' as TemplateFileLocal },
  { label: 'SQL脚本', value: 'SQL' as TemplateFileLocal },
  { label: 'vue 前端页面', value: 'VIEW' as TemplateFileLocal },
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
  () => [props.file, props.groupId],
  () => {
    if (props.modelValue) {
      initForm();
    }
  },
);

const initForm = () => {
  if (props.file) {
    Object.assign(formData, {
      groupId: props.file.groupId,
      fileName: props.file.fileName,
      fileLocal: props.file.fileLocal,
      fileType: props.file.fileType,
      templateContent: props.file.templateContent,
      description: props.file.description || '',
      status: props.file.status !== false,
      recordSort: props.file.recordSort || 1,
    });
  } else {
    Object.assign(formData, {
      groupId: props.groupId || 0,
      fileName: '',
      fileLocal: 'CONTROLLER' as TemplateFileLocal,
      fileType: 'JAVA' as TemplateFileType,
      templateContent: '',
      description: '',
      status: true,
      recordSort: 1,
    });
  }
  formRef.value?.clearValidate();
};

// 根据文件名自动设置文件路径和扩展名
const handleFileNameChange = () => {
  if (formData.fileName && !isEdit.value) {
    // 自动设置文件路径
    if (!formData.filePath) {
      formData.filePath = formData.fileName
        .toLowerCase()
        .replaceAll(/\s+/g, '_');
    }

    // 自动设置文件扩展名
    const dotIndex = formData.fileName.lastIndexOf('.');
    if (dotIndex > 0) {
      const extension = formData.fileName
        .slice(Math.max(0, dotIndex + 1))
        .toLowerCase();

      // 根据扩展名自动设置文件类型
      const typeMap: Record<string, TemplateFileType> = {
        java: 'JAVA',
        vue: 'VUE',
        xml: 'XML',
        sql: 'SQL',
        ftl: 'OTHER',
        ts: 'TS',
        js: 'OTHER',
      };

      if (typeMap[extension]) {
        formData.fileType = typeMap[extension];
      }
    }
  }
};

const handleSave = async () => {
  try {
    await formRef.value?.validate();

    if (!props.groupId && !props.file?.groupId) {
      ElMessage.error('请先选择分组');
      return;
    }

    await (isEdit.value
      ? templateFileApi.update(props.file!.id!, formData)
      : templateFileApi.create(formData));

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
    :title="`${isEdit ? '编辑' : '新增'}模板文件`"
    :type="isEdit ? 'edit' : 'add'"
    size="1000px"
    @close="handleCancel"
    @confirm="handleSave"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      @submit.prevent
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="文件名" prop="fileName">
            <el-input
              v-model="formData.fileName"
              placeholder="请输入文件名，如：Controller.java、index.vue、mapper.xml、menus.sql、api.ts"
              maxlength="100"
              show-word-limit
              @blur="handleFileNameChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="文件类型" prop="fileType">
            <el-select v-model="formData.fileType" placeholder="请选择文件类型" :show-arrow="false">
              <el-option
                v-for="item in fileTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="文件路径" prop="fileLocal">
            <el-select
              v-model="formData.fileLocal"
              placeholder="请选择文件类型"
              :show-arrow="false"
            >
              <el-option
                v-for="item in fileLocalOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态">
            <el-switch
              v-model="formData.status"
              active-text="启用"
              inactive-text="禁用"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="描述">
        <el-input
          v-model="formData.description"
          placeholder="请输入文件描述"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="排序" prop="recordSort">
            <el-input-number
              v-model="formData.recordSort"
              :min="1"
              :max="9999"
              placeholder="请输入排序值"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="模板内容" prop="templateContent">
        <div class="editor-container">
          <el-input
            v-model="formData.templateContent"
            type="textarea"
            :rows="20"
            placeholder="请输入FreeMarker模板内容..."
            class="template-editor"
            maxlength="50000"
            show-word-limit
          />
        </div>
        <div class="form-tip">
          支持FreeMarker语法，如：${className}、&lt;#if
          condition&gt;...&lt;/#if&gt;
        </div>
      </el-form-item>
    </el-form>
  </Drawer>
</template>

<style scoped lang="scss">
.form-tip {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-color-info);
}

.editor-container {
  width: 100%;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;

  .template-editor {
    :deep(.el-textarea__inner) {
      font-family: 'Courier New', monospace;
      font-size: 14px;
      line-height: 1.5;
      border: none;
      border-radius: 0;
    }
  }
}
</style>
