<script setup lang="ts">
// 2025年6月9日 fjl modify - 新增 template-download-url="/api/custom/dept/download/static" 组织导入模板下载地址
import { ref } from 'vue';

// 导入文件实例
const importFileRef = ref();
// 存储选择的文件
const selectedFile = ref<File | null>(null);

// 监听文件变化
const handleFileChange = (file: File | null) => {
  selectedFile.value = file;
};

// 获取当前文件
const getFile = () => {
  return importFileRef.value?.getFile();
};

// 清除文件
const clearFile = () => {
  if (importFileRef.value) {
    importFileRef.value.clearFile();
  }
};

// 暴露方法给父组件
defineExpose({
  getFile,
  clearFile,
});
</script>

<template>
  <div>
    <import-file
      ref="importFileRef"
      v-model:file="selectedFile"
      @change="handleFileChange"
      :show-template-download="true"
      file-name="组织信息导入模板.xlsx"
      template-download-text="下载导入模板"
      template-download-url="/api/custom/dept/download/static"
    />
  </div>
</template>
