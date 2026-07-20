<script setup lang="ts">
import type { UploadFile } from 'element-plus';
import {computed, reactive, ref} from 'vue';
import { ElMessage } from 'element-plus';
import {CodeEditor, Form, type FormItemConfig} from '@udp/component-ui';
import type {HxIcon, HxIconLib} from "#/api/icon/types";
import useDict from "#/hooks/useDict";
import {Plus} from "@element-plus/icons-vue";

const props = defineProps<{
  iconLib: HxIconLib,
  currentType?: string,
}>()

const { getDict } = useDict();

const iconTypeList = computed(() => {
  return getDict('icon_type', 'base')
    .map((item) => ({
      label: item.itemValue,
      value: item.itemCode,
    }));
});
// 导入文件实例
const importFileRef = ref();

const formRef = ref();
const defaultFromValues = ref({
  libCode: props.iconLib.libCode,
  typeId: props.currentType,
  overFlag: 0,
})

const formItem = reactive<FormItemConfig[]>([
  {
    prop: 'libCode',
    label: '图标库',
    type: 'input',
    required: true,
    props: {
      disabled: true,
    },
    slot: 'libCode'
  },
  {
    prop: 'typeId',
    label: '图标类型',
    type: 'select',
    placeholder: '请选择图标类型',
    required: true,
    options: iconTypeList,
    rules: [
      { required: true, message: '请输入图标名称', trigger: ['blur', 'input'] },
    ]
  },
  {
    prop: 'overFlag',
    label: '是否覆盖',
    tooltip: '图标名称重复的，是否覆盖已有图标',
    type: 'switch',
    required: true,
    props: {
      activeValue: 1,
      inactiveValue: 0,
    }
  },
  {
    prop: 'file',
    label: '上传JSON',
    tooltip: '采用Iconify图标机制，仅支持上传IconifyJSON格式文件',
    slot: 'upload',
    required: true,
    rules: [
      { required: true, message: '请上传JSON文件', trigger: ['change'] },
    ]
  },
]);

// JSON 数据
const jsonData = ref(JSON.stringify({
  prefix: props.iconLib.libCode,
  icons: {},
  width: 1024,
  height: 1024
}, null, 2));

// 监听文件变化
const handleFileChange = async (file: UploadFile) => {
  if (file) {
    formRef.value.setValue('file', file)
    try {
      const text = await file.raw?.text();
      if (!text) return;
      // 尝试格式化 JSON
      const json = JSON.parse(text);
      json.prefix = props.iconLib.libCode;
      jsonData.value = JSON.stringify(json, null, 2);
    } catch (e) {
      console.error('JSON解析失败:', e);
      ElMessage.error('JSON文件格式错误，解析失败');
      jsonData.value = '';
    }
  } else {
    jsonData.value = '';
  }
};

const getIconfiyJson = async () => {
  // 返回当前编辑器中的内容
  if (!jsonData.value) return null;
  try {
    const valid = await formRef.value?.validate();
    if (!valid) return;
    const formData = formRef.value?.getValues();
    const iconifyJson = formateIcon(JSON.parse(jsonData.value))
    return {
      iconifyJson: {
        ...iconifyJson,
        prefix: props.iconLib.libCode,
        typeId: formData.typeId,
      },
      overFlag: formData.overFlag ?? 0,
    };
  } catch (e) {
    ElMessage.error('JSON格式错误');
    return null;
  }
};

//  格式化图标，确保每个图标有自己attributes
const formateIcon = (json) => {
  const icons = Object.keys(json.icons);
  icons.forEach(icon => {
    json.icons[icon] = {
      attributes: JSON.stringify({
        width: json.width,
        height: json.height,
        viewBox: `0 0 ${json.width} ${json.height}`
      }),
      body: json.icons[icon].body,
    }
  })
  return json;
}

// 暴露方法给父组件
defineExpose({
  getIconfiyJson,
});
</script>

<template>
  <div class="w-full flex flex-col">
    <Form
      ref="formRef"
      :items="formItem"
      :initial-values="defaultFromValues"
      :show-actions="false"
      label-width="auto"
    >
      <template #libCode>
        <el-input :value="`${iconLib.libName}(${iconLib.libCode})`" disabled />
      </template>
      <template #upload="{ model }">
        <el-upload
          v-model="model.file"
          class="upload-demo"
          :auto-upload="false"
          :limit="1"
          :on-change="handleFileChange"
        >
          <el-button type="primary">选择文件</el-button>
          <template #tip>
            <div class="el-upload__tip">
              仅支持上传json文件.
            </div>
          </template>
        </el-upload>
      </template>
    </Form>
    <el-divider content-position="left">JSON 预览:</el-divider>
    <div class="h-[400px]">
      <CodeEditor
        v-model="jsonData"
        language="json"
        height="100%"
        :readOnly="true"
      />
    </div>
  </div>
</template>
