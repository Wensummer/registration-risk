<script setup lang="ts">
/**
 * 附件展示弹窗组件
 * 用于展示图片、视频、文件等附件
 */
import { computed } from 'vue';
import { ElImage } from 'element-plus';
import { baseUrlFile } from '#/api/request';

defineOptions({ name: 'FilesShowPop' });

const props = withDefaults(
  defineProps<{
    annexs?: any[];
  }>(),
  {
    annexs: () => [],
  },
);

// 文件类型
const filePicTypes = ['image/jpg', 'image/jpeg', 'image/png', 'png', 'jpeg', 'jpg'];
const fileVideoTypes = ['video/mp4', 'mp4'];

// 获取所有图片的 URL 列表（用于 ElImage 预览）
const allImageUrls = computed(() => {
  if (!props.annexs?.length) return [];
  return props.annexs
    .filter((item) => filePicTypes.includes(item.fileType))
    .map((item) => getFileUrl(item));
});

// 获取文件URL（参照 sjrhXq.vue filesShowPop imgUrl）
const getFileUrl = (item: any) => {
  if (!item?.fileUrl) return '';
  if (item.fileUrl.startsWith('http')) return item.fileUrl;
  if (item.fileUrl.startsWith('/obs')) return baseUrlFile + item.fileUrl;
  return baseUrlFile + item.fileUrl;
};

// 是否有附件
const hasAnnexs = computed(() => props.annexs && props.annexs.length > 0);

// 下载文件
const handleDownload = (item: any) => {
  const url = getFileUrl(item);
  if (url) {
    const link = document.createElement('a');
    link.href = url;
    link.download = item.fileName || 'download';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// 获取图片在 allImageUrls 中的索引
const getImageIndex = (item: any) => {
  const url = getFileUrl(item);
  return allImageUrls.value.indexOf(url);
};

// 判断是否为图片
const isImage = (item: any) => filePicTypes.includes(item.fileType);

// 判断是否为视频
const isVideo = (item: any) => fileVideoTypes.includes(item.fileType);
</script>

<template>
  <div class="files-show-pop">
    <div v-if="hasAnnexs" class="file-box">
      <div v-for="(item, index) in annexs" :key="index" class="file-item">
        <!-- 图片 -->
        <template v-if="isImage(item)">
          <ElImage
            :src="getFileUrl(item)"
            :title="item.fileName"
            :preview-src-list="allImageUrls"
            :initial-index="getImageIndex(item)"
            :preview-teleported="true"
            fit="cover"
            class="file-image"
          />
        </template>

        <!-- 视频 -->
        <template v-else-if="isVideo(item)">
          <span class="file-link" @click="handleDownload(item)">
            {{ item.fileName }}
          </span>
        </template>

        <!-- 其他文件 -->
        <template v-else>
          <span class="file-link" @click="handleDownload(item)">
            <img src="@/assets/icons/file_icon.png" alt="" class="file-icon-img" />
            <span>{{ item.fileName }}</span>
          </span>
        </template>
      </div>
    </div>
    <span v-else class="no-file">-</span>
  </div>
</template>

<style scoped lang="scss">
.files-show-pop {
  .file-box {
    display: flex;
    align-items: center;
    flex-wrap: wrap;

    .file-item {
      margin-left: 12px;
      display: flex;
      align-items: center;
      color: #1890ff;
      cursor: pointer;

      &:first-of-type {
        margin-left: 0;
      }

      .file-image {
        height: 100px;
        cursor: pointer;
        border-radius: 4px;
        object-fit: cover;
      }

      .file-link {
        display: flex;
        align-items: center;
        color: #1890ff;
        font-size: 14px;

        .file-icon-img {
          width: 16px;
          height: 16px;
          margin-right: 4px;
        }

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .no-file {
    margin-right: 10px;
  }
}
</style>
