<script setup lang="ts">
import { ref } from 'vue';
import type { UploadProps, UploadUserFile } from 'element-plus';
import { UdpUpload, UdpButton } from '@udp/ui';
import { Plus, UploadFilled } from '@element-plus/icons-vue';

const fileList = ref<UploadUserFile[]>([
  {
    name: 'element-plus-logo.svg',
    url: 'https://element-plus.org/images/element-plus-logo.svg',
  },
  {
    name: 'element-plus-logo2.svg',
    url: 'https://element-plus.org/images/element-plus-logo2.svg',
  },
]);

const fileList2 = ref<UploadUserFile[]>([
  {
    name: 'food.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
  {
    name: 'food2.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
]);

const dialogImageUrl = ref('');
const dialogVisible = ref(false);

const handleRemove: UploadProps['onRemove'] = (file, uploadFiles) => {
  console.log(file, uploadFiles);
};

const handlePictureCardPreview: UploadProps['onPreview'] = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url!;
  dialogVisible.value = true;
};

const fileList3 = ref<UploadUserFile[]>([
  {
    name: 'food.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
  {
    name: 'food2.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
]);

const dialogImageUrl2 = ref('');
const dialogVisible2 = ref(false);

const handleRemove2: UploadProps['onRemove'] = (file, uploadFiles) => {
  console.log(file, uploadFiles);
};

const handlePictureCardPreview2: UploadProps['onPreview'] = (uploadFile) => {
  dialogImageUrl2.value = uploadFile.url!;
  dialogVisible2.value = true;
};

const fileList4 = ref<UploadUserFile[]>([]);

const handleChange: UploadProps['onChange'] = (uploadFile, uploadFiles) => {
  fileList4.value = uploadFiles;
};

const fileList5 = ref<UploadUserFile[]>([
  {
    name: 'food.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
]);

const uploadRef = ref();

const submitUpload = () => {
  uploadRef.value!.submit();
};

const fileList6 = ref<UploadUserFile[]>([]);

const handleChange6: UploadProps['onChange'] = (uploadFile, uploadFiles) => {
  fileList6.value = fileList6.value.concat(uploadFiles);
};

const fileList7 = ref<UploadUserFile[]>([
  {
    name: 'food.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
  {
    name: 'food2.jpeg',
    url: 'https://fuss10.elemecdn.com/3/63/4e7f3a15429cfda99aafe66759c0png.jpeg',
  },
]);

// 头像上传
const imageUrl = ref('');
const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (rawFile.type !== 'image/jpeg' && rawFile.type !== 'image/png') {
    console.error('Avatar picture must be JPG or PNG format!');
    return false;
  } else if (rawFile.size / 1024 / 1024 > 2) {
    console.error('Avatar picture size can not exceed 2MB!');
    return false;
  }
  return true;
};

const handleAvatarSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  imageUrl.value = URL.createObjectURL(uploadFile.raw!);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Upload 上传 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        文件选择上传和拖拽上传控件
      </p>
    </div>

    <!-- 区域1：点击上传 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        点击上传
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">通过点击按钮或者拖拽文件到指定区域进行上传。</p>
      <UdpUpload
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
        :on-change="handleChange"
        :file-list="fileList"
      >
        <UdpButton type="primary">点击上传</UdpButton>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 jpg/png 文件，且不超过 500kb
          </div>
        </template>
      </UdpUpload>
    </div>

    <!-- 区域2：用户头像上传 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        用户头像上传
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 before-upload 限制用户上传的图片格式和大小。</p>
      <UdpUpload
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
        :show-file-list="false"
        :on-success="handleAvatarSuccess"
        :before-upload="beforeAvatarUpload"
        class="avatar-uploader"
        list-type="picture-card"
      >
        <img v-if="imageUrl" :src="imageUrl" class="avatar" />
        <UdpIcon v-else class="avatar-uploader-icon"><Plus /></UdpIcon>
      </UdpUpload>
    </div>

    <!-- 区域3：照片墙 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        照片墙
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 list-type 属性来设置文件列表的样式。</p>
      <UdpUpload
        v-model:file-list="fileList"
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
        list-type="picture-card"
        :on-preview="handlePictureCardPreview"
        :on-remove="handleRemove"
      >
        <UdpIcon><Plus /></UdpIcon>
      </UdpUpload>

      <UdpDialog v-model="dialogVisible">
        <img w-full :src="dialogImageUrl" alt="Preview Image" />
      </UdpDialog>
    </div>

    <!-- 区域4：缩略图 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        缩略图
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用缩略图的方式来展示文件列表。</p>
      <UdpUpload
        v-model:file-list="fileList2"
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
        list-type="picture"
      >
        <UdpButton type="primary">点击上传</UdpButton>
      </UdpUpload>
    </div>

    <!-- 区域5：拖拽上传 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        拖拽上传
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以将文件拖拽到指定区域进行上传。</p>
      <UdpUpload
        v-model:file-list="fileList3"
        class="upload-demo"
        drag
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
        multiple
      >
        <UdpIcon class="UdpIcon--upload"><UploadFilled /></UdpIcon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 jpg/png 文件，且不超过 500kb
          </div>
        </template>
      </UdpUpload>
    </div>

    <!-- 区域6：手动上传 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        手动上传
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 ref 来手动触发上传。</p>
      <UdpUpload
        ref="uploadRef"
        v-model:file-list="fileList5"
        action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
        :auto-upload="false"
      >
        <template #trigger>
          <UdpButton type="primary">选择文件</UdpButton>
        </template>
        <UdpButton class="ml-3" type="success" @click="submitUpload">
          上传到服务器
        </UdpButton>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 jpg/png 文件，且不超过 500kb
          </div>
        </template>
      </UdpUpload>
    </div>
  </div>
</template>

<style scoped>
:deep(.avatar-uploader .el-upload) {
  position: relative;
  overflow: hidden;
  cursor: pointer;
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  transition: var(--el-transition-duration-fast);
}

:deep(.avatar-uploader .el-upload:hover) {
  border-color: var(--el-color-primary);
}

:deep(.avatar-uploader-icon) {
  width: 178px;
  height: 178px;
  font-size: 28px;
  color: #8c939d;
  text-align: center;
}

:deep(.avatar) {
  display: block;
  width: 178px;
  height: 178px;
}
</style>
