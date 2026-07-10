<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

import { VbenAvatar } from '@udp/common-ui';
import { Dialog, Icon } from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { saveAccountAvatar } from '#/api/account';
import { requestClient } from '#/api/request';
import { AvatarCropper } from '#/components/avatar-cropper';
import { GenderTag } from '#/components/custom-tags';
import { useAuthStore } from '#/store';

const userStore = useUserStore();
const authStore = useAuthStore();

const userInfo = computed(() => userStore.userInfo);
const accountInfo = computed(() => userStore.accountInfo);

const updateAvatarVisible = ref(false);

const avatarCropperRef = ref();
const updateAvatarCommit = async () => {
  try {
    const fileId = await avatarCropperRef.value.getImageId();
    await saveAccountAvatar({
      accountId: accountInfo.value!.id,
      avatarBase64: fileId,
    });
    await authStore.fetchAccountInfo();
    updateAvatarVisible.value = false;
  } catch (error) {
    console.error(error);
  }
};
const updateAvatarClose = () => {
  updateAvatarVisible.value = false;
};

const avatarBlobUrl = ref('');
const isFileId = (val: string | undefined) => {
  if (!val) return false;
  return !val.startsWith('http') && !val.startsWith('/') && !val.startsWith('data:') && !val.includes(':');
};

watch(
  () => accountInfo.value?.avatar,
  async (avatar) => {
    if (avatarBlobUrl.value.startsWith('blob:')) URL.revokeObjectURL(avatarBlobUrl.value);
    avatarBlobUrl.value = '';
    if (!isFileId(avatar)) {
      avatarBlobUrl.value = avatar || '';
      return;
    }
    try {
      const res = await requestClient.get(`/api/common/preview/file?id=${encodeURIComponent(avatar)}`, {
        responseType: 'blob',
        responseReturn: 'raw',
      });
      avatarBlobUrl.value = URL.createObjectURL(res.data);
    } catch { /* ignore */ }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (avatarBlobUrl.value.startsWith('blob:')) URL.revokeObjectURL(avatarBlobUrl.value);
});
</script>

<template>
  <div
    class="relative h-[120px] w-full rounded-[var(--radius)] bg-gradient-to-r from-[#4a8efd] to-[#bad2fa] px-2 dark:from-gray-800 dark:to-gray-900"
  >
    <section
      class="absolute left-0 top-0 z-10 flex h-full w-full items-center px-6"
    >
      <div class="relative cursor-pointer" @click="updateAvatarVisible = true">
        <VbenAvatar
          :alt="accountInfo?.nickname"
          :src="avatarBlobUrl"
          :size="64"
          class="bg-primary size-8 rounded-full text-white"
        />
        <div
          class="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[var(--el-color-warning)]"
        >
          <Icon name="ep:camera-filled" class="text-white" size="12" />
        </div>
      </div>
      <section class="ml-4">
        <div class="flex items-center gap-2 text-xl font-bold text-white">
          {{ accountInfo?.nickname }}
          <GenderTag :value="userInfo?.gender || 0" round />
        </div>
        <div class="text-sm text-gray-800 dark:text-gray-200">
          {{ accountInfo?.loginCode }}
        </div>
      </section>
    </section>
    <img
      src="../../../assets/imgs/basic-bg-left.png"
      alt=""
      class="pointer-events-none absolute left-0 top-0 h-full"
    />
    <img
      src="../../../assets/imgs/basic-bg-right.png"
      alt=""
      class="pointer-events-none absolute bottom-0 right-0 h-[99px]"
    />
    <Dialog
      v-model="updateAvatarVisible"
      title="修改头像"
      icon="mdi:crop-rotate"
      width="800px"
      @confirm="updateAvatarCommit"
      @closed="updateAvatarClose"
    >
      <AvatarCropper ref="avatarCropperRef" :url="avatarBlobUrl" />
    </Dialog>
  </div>
</template>

