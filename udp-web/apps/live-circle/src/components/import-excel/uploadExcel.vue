<script setup lang="ts">
import { ref, watch } from 'vue';

import { UploadFilled } from '@element-plus/icons-vue';
import { ElButton, ElMessage, ElUpload } from 'element-plus';
import { genFileId } from 'element-plus';

import { Dialog } from '@udp/component-ui';

import { requestClient } from '#/api/request';

/** 导入成功事件 */
const emit = defineEmits<{
  (e: 'importSuccess'): void;
  /** 部分导入成功 */
  (e: 'partOk'): void;
  (e: 'close'): void;
  (e: 'update:modelValue', val: boolean): void;
}>();

interface Props {
  modelValue: boolean;
  /** 上传接口地址 */
  uploadFile: string;
  /** 弹窗标题 */
  title?: string;
  /** 下载模板接口地址 */
  downFile?: string;
  /** 上传时附加的表单参数 */
  uploadExtraData?: Record<string, string>;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '批量导入',
  downFile: '',
  uploadExtraData: () => ({}),
});

const dialogVisible = ref(props.modelValue);

watch(
  () => props.modelValue,
  (val) => {
    dialogVisible.value = val;
  },
);

watch(
  () => dialogVisible.value,
  (val) => {
    emit('update:modelValue', val);
  },
);

// 文件
const file = ref<File | null>(null);
const fileName = ref('');

// loading 状态
const spinShow = ref(false);

// 导入结果
const isUploadResult = ref(false);
const uploadResultName = ref('');
const uploadResultBlob = ref<Blob | null>(null);
const successcount = ref('');
const errorcount = ref('');

// 上传组件引用
const uploadRef = ref();

// 处理文件变化
const handleUploadChange = (uploadInfo: any) => {
  if (uploadInfo && uploadInfo.raw) {
    file.value = uploadInfo.raw;
    fileName.value = uploadInfo.raw.name;
  }
};

// 文件上传前验证
const beforeUpload = () => {
  return false; // 阻止自动上传
};

// 文件超过限制
const handleExceed: any = (files: any) => {
  uploadRef.value?.clearFiles();
  const rawFile = files[0] as File;
  rawFile.uid = genFileId();
  uploadRef.value?.handleStart(rawFile);
};

// 上传
const handleUpload = async () => {
  if (!file.value) {
    ElMessage.info('请选择文件');
    return;
  }

  const formData = new FormData();
  formData.append('file', file.value);
  // 附加额外参数
  for (const [key, val] of Object.entries(props.uploadExtraData)) {
    formData.append(key, val);
  }

  spinShow.value = true;

  try {
    const res: any = await requestClient.post(props.uploadFile, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob',
      responseReturn: 'raw',
    });

    errorcount.value = res.headers?.errorcount || '0';
    successcount.value = res.headers?.successcount || '0';

    const contentDisposition = res.headers?.['content-disposition'] || '';
    let filename = '模板.xls';
    const match = contentDisposition.match(/filename="?([^"]+)"?/);
    if (match && match[1]) {
      filename = decodeURIComponent(match[1]);
    }
    uploadResultName.value = filename;

    uploadResultBlob.value = new Blob([res.data], {
      type: 'application/vnd.ms-excel',
    });

    spinShow.value = false;
    file.value = null;
    fileName.value = '';

    if (errorcount.value === '0') {
      isUploadResult.value = false;
      emit('importSuccess');
      ElMessage.success('全部导入成功');
    } else {
      isUploadResult.value = true;
      emit('partOk');
      ElMessage.success('导入完成');
    }
  } catch {
    spinShow.value = false;
    ElMessage.error('导入失败');
  }
};

// 下载结果 Excel
const downloadResultExcelFn = () => {
  if (!uploadResultBlob.value) return;

  const link = document.createElement('a');
  link.style.display = 'none';
  link.href = URL.createObjectURL(uploadResultBlob.value);
  link.download = uploadResultName.value;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 关闭
const close = () => {
  file.value = null;
  fileName.value = '';
  isUploadResult.value = false;
  dialogVisible.value = false;
  emit('close');
};

// 下载模板
const downTemp = async () => {
  if (!props.downFile) {
    return;
  }

  try {
    const res: any = await requestClient.post(
      props.downFile,
      {},
      { responseType: 'blob', responseReturn: 'body' },
    );

    ElMessage.success('导出excel');

    const blob = new Blob([res], { type: 'application/vnd.ms-excel' });
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = URL.createObjectURL(blob);
    // 从响应头获取文件名
    link.download = uploadResultName.value || '模板.xls';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error: any) {
    if (error?.response) {
      ElMessage.error('失败！');
    }
  }
};
</script>

<template>
  <Dialog
    v-model="dialogVisible"
    :title="title"
    width="580px"
    type="import"
    :close-on-click-modal="false"
    :show-close="true"
    @close="close"
  >
    <div v-if="!isUploadResult" class="h-full w-full">
      <!-- 模板下载 -->
      <div
        v-if="downFile"
        class="mb-3 flex w-full items-center justify-between rounded-[calc(var(--radius)+6px)] border border-dashed border-gray-300 bg-gray-50 p-4"
      >
        <span class="text-muted-foreground mr-2">
          1. 下载导入模板，根据模板提示完善内容
        </span>
        <el-button type="primary" plain @click="downTemp">
          下载导入模板
        </el-button>
      </div>

      <!-- 上传区域 -->
      <div
        class="relative rounded-[calc(var(--radius)+6px)] border border-dashed border-gray-300 bg-gray-50 p-4 transition-all"
        :class="{ 'opacity-60': spinShow }"
      >
        <div
          v-if="spinShow"
          class="absolute top-1/2 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
        >
          <el-icon class="is-loading-icon text-[32px] text-[var(--el-color-primary)]"><UploadFilled /></el-icon>
          <span>导入中...</span>
        </div>

        <div class="text-muted-foreground mb-4">
          {{ downFile ? '2.' : '1.' }} 上传完善好的内容，仅允许导入xls、xlsx格式文件
        </div>
        <ElUpload
          ref="uploadRef"
          drag
          :auto-upload="false"
          :accept="'.xls,.xlsx'"
          :before-upload="beforeUpload"
          :on-change="handleUploadChange"
          :on-exceed="handleExceed"
          :limit="1"
          action=""
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">将文件拖入此处，<em>或点击上传</em></div>
        </ElUpload>

        <!-- 已选文件 -->
        <div v-if="fileName" class="mt-3 text-sm text-green-600">
          已选择文件: {{ fileName }}
        </div>
      </div>
    </div>

    <!-- 导入结果 -->
    <div v-else class="rounded-[calc(var(--radius)+6px)] bg-[#f5f7fa] p-4">
      <div class="mb-3 font-medium">导入结果：</div>
      <div class="flex items-center gap-5">
        <div class="flex items-center">
          1、成功数量：<span class="text-[#409eff] font-medium">{{ successcount }}</span>
        </div>
        <div class="flex items-center">
          失败数量：<span class="text-[#f56c6c] font-medium">{{ errorcount }}</span>
        </div>
      </div>
      <div class="mt-3 flex items-center gap-2.5">
        <span>2、{{ uploadResultName }}</span>
        <div
          class="cursor-pointer rounded border border-[#27a4fb] px-2 py-0.5 text-[#27a4fb] transition-all hover:bg-[rgba(39,164,251,0.1)]"
          @click="downloadResultExcelFn"
        >
          <span>下载</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-center gap-3">
        <ElButton @click="close">取消</ElButton>
        <ElButton v-if="!isUploadResult" type="primary" @click="handleUpload">
          确定
        </ElButton>
        <ElButton v-else type="primary" @click="isUploadResult = false">
          再次上传
        </ElButton>
      </div>
    </template>
  </Dialog>
</template>

<style scoped lang="scss">
.is-loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
