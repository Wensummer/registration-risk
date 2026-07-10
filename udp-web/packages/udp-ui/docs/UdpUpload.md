# UdpUpload 上传组件

用于文件上传的组件，支持点击上传和拖拽上传。

## 基础用法

### 点击上传

```vue
<template>
  <UdpUpload
    action="/api/upload"
    :on-preview="handlePreview"
    :on-remove="handleRemove"
    :on-success="handleSuccess"
    :file-list="fileList"
  >
    <UdpButton type="primary">点击上传</UdpButton>
  </UdpUpload>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const fileList = ref([]);

const handlePreview = (file: any) => {
  console.log('预览文件：', file);
};

const handleRemove = (file: any) => {
  console.log('移除文件：', file);
};

const handleSuccess = (response: any, file: any) => {
  console.log('上传成功：', response, file);
};
</script>
```

### 拖拽上传

```vue
<template>
  <UdpUpload
    action="/api/upload"
    drag
    :on-success="handleSuccess"
  >
    <UdpIcon :icon="Upload" style="font-size: 67px; color: #999;" />
    <div class="el-upload__text">
      将文件拖到此处，或<em>点击上传</em>
    </div>
    <template #tip>
      <div class="el-upload__tip">
        只能上传 jpg/png 文件，且不超过 500kb
      </div>
    </template>
  </UdpUpload>
</template>

<script setup lang="ts">
import { Upload } from '@element-plus/icons-vue';
import { UdpIcon } from '@udp/ui';

const handleSuccess = (response: any) => {
  console.log('上传成功：', response);
};
</script>
```

### 图片列表缩略图

```vue
<template>
  <UdpUpload
    action="/api/upload"
    list-type="picture-card"
    :on-preview="handlePreview"
    :on-remove="handleRemove"
    :file-list="fileList"
  >
    <UdpIcon :icon="Plus" />
  </UdpUpload>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { UdpIcon } from '@udp/ui';

const fileList = ref([
  {
    name: 'food.jpeg',
    url: 'https://example.com/food.jpeg',
  },
]);

const handlePreview = (file: any) => {
  console.log('预览：', file);
};

const handleRemove = (file: any) => {
  console.log('移除：', file);
};
</script>
```

### 图片缩略图列表

```vue
<template>
  <UdpUpload
    action="/api/upload"
    list-type="picture"
    :file-list="fileList"
  >
    <UdpButton type="primary">上传图片</UdpButton>
  </UdpUpload>
</template>
```

### 文件数量限制

```vue
<template>
  <UdpUpload
    action="/api/upload"
    :limit="3"
    :on-exceed="handleExceed"
    :file-list="fileList"
  >
    <UdpButton type="primary">上传文件</UdpButton>
    <template #tip>
      <div class="el-upload__tip">只能上传 3 个文件</div>
    </template>
  </UdpUpload>
</template>

<script setup lang="ts">
import { UdpMessage } from '@udp/ui';

const handleExceed = () => {
  UdpMessage.warning('最多只能上传 3 个文件');
};
</script>
```

### 上传前校验

```vue
<template>
  <UdpUpload
    action="/api/upload"
    :before-upload="beforeUpload"
  >
    <UdpButton type="primary">上传图片</UdpButton>
    <template #tip>
      <div class="el-upload__tip">只能上传 jpg/png 文件，且不超过 2MB</div>
    </template>
  </UdpUpload>
</template>

<script setup lang="ts">
import { UdpMessage } from '@udp/ui';

const beforeUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isJPG) {
    UdpMessage.error('上传图片只能是 JPG/PNG 格式!');
  }
  if (!isLt2M) {
    UdpMessage.error('上传图片大小不能超过 2MB!');
  }
  return isJPG && isLt2M;
};
</script>
```

### 手动上传

```vue
<template>
  <UdpUpload
    ref="uploadRef"
    action="/api/upload"
    :auto-upload="false"
    :on-success="handleSuccess"
  >
    <UdpButton type="primary">选择文件</UdpButton>
  </UdpUpload>
  <UdpButton type="success" @click="submitUpload">上传到服务器</UdpButton>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const uploadRef = ref();

const handleSuccess = () => {
  console.log('上传成功');
};

const submitUpload = () => {
  uploadRef.value?.submit();
};
</script>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| action | `string` | - | 上传的地址 |
| headers | `object` | - | 设置上传的请求头部 |
| method | `string` | `'post'` | 上传方法 |
| multiple | `boolean` | `false` | 是否支持多选文件 |
| data | `object` | - | 上传时附带的额外参数 |
| name | `string` | `'file'` | 上传的文件字段名 |
| withCredentials | `boolean` | `false` | 支持发送 cookie 凭证信息 |
| showFileList | `boolean` | `true` | 是否显示已上传文件列表 |
| drag | `boolean` | `false` | 是否启用拖拽上传 |
| accept | `string` | - | 接受上传的文件类型 |
| disabled | `boolean` | `false` | 是否禁用 |
| limit | `number` | - | 最大允许上传个数 |
| listType | `'text' \| 'picture' \| 'picture-card'` | `'text'` | 文件列表的类型 |
| autoUpload | `boolean` | `true` | 是否自动上传文件 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| change | `(file: File, fileList: UploadUserFile[]) => void` | 文件状态改变时触发 |
| preview | `(file: UploadUserFile) => void` | 点击已上传文件链接时触发 |
| remove | `(file: UploadUserFile) => void` | 移除文件时触发 |
| success | `(response: any, file: UploadUserFile, fileList: UploadUserFile[]) => void` | 上传成功时触发 |
| error | `(error: Error, file: UploadUserFile, fileList: UploadUserFile[]) => void` | 上传失败时触发 |
| progress | `(event: ElUploadProgress, file: UploadUserFile, fileList: UploadUserFile[]) => void` | 上传进度改变时触发 |
| exceed | `(files: File[], fileList: UploadUserFile[]) => void` | 文件超出限制时触发 |

### Slots

| 插槽名 | 说明 |
|--------|------|
| trigger | 触发文件选择的内容 |
| default | 自定义触发内容 |
| tip | 提示说明内容 |
| file | 自定义文件列表项内容 |

## 使用场景

### 头像上传

```vue
<template>
  <UdpUpload
    action="/api/upload"
    list-type="picture-card"
    :show-file-list="false"
    :on-success="handleAvatarSuccess"
    :before-upload="beforeAvatarUpload"
  >
    <img v-if="imageUrl" :src="imageUrl" class="avatar" />
    <UdpIcon v-else :icon="Plus" />
  </UdpUpload>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { UdpIcon, UdpMessage } from '@udp/ui';

const imageUrl = ref('');

const handleAvatarSuccess = (response: any) => {
  imageUrl.value = URL.createObjectURL(response.raw);
};

const beforeAvatarUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg';
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isJPG) {
    UdpMessage.error('头像图片只能是 JPG 格式!');
  }
  if (!isLt2M) {
    UdpMessage.error('头像图片大小不能超过 2MB!');
  }
  return isJPG && isLt2M;
};
</script>

<style scoped>
.avatar {
  width: 148px;
  height: 148px;
  display: block;
}
</style>
```

### 相册上传

```vue
<template>
  <UdpUpload
    v-model:file-list="fileList"
    action="/api/upload"
    list-type="picture-card"
    :on-preview="handlePictureCardPreview"
    :on-remove="handleRemove"
  >
    <UdpIcon :icon="Plus" />
  </UdpUpload>

  <UdpDialog v-model="dialogVisible" title="预览">
    <img :src="dialogImageUrl" style="width: 100%" />
  </UdpDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { UdpIcon, UdpDialog } from '@udp/ui';

const fileList = ref([]);
const dialogImageUrl = ref('');
const dialogVisible = ref(false);

const handlePictureCardPreview = (file: any) => {
  dialogImageUrl.value = file.url;
  dialogVisible.value = true;
};

const handleRemove = () => {
  console.log('文件已移除');
};
</script>
```
