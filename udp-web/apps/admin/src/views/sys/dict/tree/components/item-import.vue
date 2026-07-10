<script setup lang="ts">
import { h, ref } from 'vue';

import { ElMessage } from 'element-plus';

import { importTreeItemExcel } from '#/api/dic';

import { ImportFile } from '#/components/import-file'

const props = defineProps({
  dicId: String
})

// 导入文件实例
const importFileRef = ref();
// 存储选择的文件
const selectedFile = ref<File | null>(null);

// 监听文件变化
const handleFileChange = (file: File | null) => {
  selectedFile.value = file;
};

const uploadFile = async () => {
  // 获取上传的文件
  const file = importFileRef.value?.getFile();

  if (!file) {
    ElMessage.warning('请先选择要导入的文件');
    return;
  }

  // 显示加载提示
  const loadingMessage = ElMessage({
    type: 'info',
    message: '正在导入数据，请稍候...',
    duration: 0,
  });

  // 创建FormData
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dicId', props.dicId);

  try {
    // 调用API上传Excel文件
    const data = await importTreeItemExcel(formData);
    // 关闭加载提示并显示成功消息
    loadingMessage.close();
    if (!data || data.length === 0) {
      ElMessage.success('字典项导入成功');
    } else {
      // 字典项导入成功，但有部分数据导入失败，请检查
      ElMessage({
        showClose: true,
        type: 'warning',
        plain: true,
        message: h(
          'div',
          {
            style:
              'line-height: 1; font-size: 16px; max-height: 200px; overflow-y: auto',
          },
          [
            h(
              'div',
              { style: 'color: var(--el-color-warning)' },
              '字典项导入失败，请检查',
            ),
            data.map((item: any) => {
              return h(
                'div',
                { style: 'color: var(--el-color-danger); margin-top: 10px;' },
                item.fullErrorMessage,
              );
            }),
          ],
        ),
      });
    }
    return true;
  } catch {
    // 关闭加载提示并显示错误消息
    loadingMessage.close();
    return false;
  }
};

// 暴露方法给父组件
defineExpose({
  uploadFile,
});
</script>

<template>
  <div>
    <ImportFile
      ref="importFileRef"
      v-model:file="selectedFile"
      @change="handleFileChange"
      :show-template-download="true"
      file-name="树型字典项导入模版.xlsx"
      template-download-text="下载导入模板"
      :max-size="5"
      accept=".xlsx"
      uploadTip="仅允许导入 xlsx 格式文件"
    />
  </div>
</template>
