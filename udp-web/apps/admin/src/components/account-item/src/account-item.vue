<script setup lang="ts">
import type { Account } from '#/api/account/types';

import { onMounted, ref } from 'vue';

import { Icon } from '@udp/component-ui';

import { getAccountAvatar } from '#/api/account';

const props = defineProps<{
  account: Account;
  avatarWidth?: number;
  disabled?: boolean;
  hasAvatarBg?: boolean;
  showAvatar?: boolean;
  showAvatarImg?: boolean;
  showClose?: boolean;
  showDepartment?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close', value: string): void;
}>();

const avatarImg = ref<string>('');

const getAvatarImg = async () => {
  if (props.account.loginCode === 'admin') {
    avatarImg.value = '/admin-avatar.png';
    return;
  }
  try {
    avatarImg.value = (await getAccountAvatar(props.account.id)) || '';
  } catch (error) {
    console.error(error);
  }
};

onMounted(() => {
  if (props.account.id && props.showAvatar && props.showAvatarImg) {
    getAvatarImg();
  }
});

const handleClose = () => {
  if (props.disabled) return false;
  console.log(8_888_888_888, props.account.id);
  emit('close', props.account.id);
};
</script>

<template>
  <div
    class="bg-primary-50 dark:bg-slate-800 flex h-[72px] items-center justify-between rounded-lg p-4"
    :class="{ 'cursor-not-allowed opacity-50': disabled }"
  >
    <div class="flex flex-1 justify-between">
      <div class="flex flex-1 items-center gap-2">
        <img
          v-if="showAvatar && showAvatarImg && avatarImg"
          :src="avatarImg"
          class="h-10 w-10 rounded-full bg-gray-300 object-cover dark:bg-gray-600"
          :style="{ width: `${avatarWidth}px`, height: `${avatarWidth}px` }"
          alt="头像"
        />
        <div
          v-else-if="showAvatar && (hasAvatarBg || !avatarImg)"
          class="bg-primary-500 flex h-10 w-10 items-center justify-center rounded-full"
          :style="{ width: `${avatarWidth}px`, height: `${avatarWidth}px` }"
        >
          <Icon class="text-white" name="mynaui:user-solid" :size="24" />
        </div>
        <Icon
          v-else-if="showAvatar && !hasAvatarBg"
          class="text-gray-500 dark:text-gray-400"
          name="uil:user"
        />
        <div class="flex flex-1 flex-col gap-0.5">
          <div class="flex h-5 w-full items-center">
            <span
              class="font-600 text-foreground max-w-[50%] truncate text-sm font-semibold"
            >
              {{ account.nickname }}
            </span>
            <span class="mx-2 text-[#C8CDD8]">|</span>
            <span
              class="font-400 font-regular text-foreground max-w-[50%] truncate text-sm"
            >
              {{ account.loginCode }}
            </span>
          </div>
          <div
            v-if="showDepartment"
            class="mt-1 text-xs text-[#999999]"
          >
            {{
              account.departFullName ||
              account.departmentName ||
              account.departName ||
              '暂无组织数据'
            }}
          </div>
        </div>
      </div>
      <div>
        <el-tag v-if="props.account.status === 0" type="danger" size="small">
          停用
        </el-tag>
      </div>
    </div>

    <Icon
      v-if="showClose && !disabled"
      class="text-[#32466766]"
      clickable
      name="ep:circle-close-filled"
      size="24"
      @click="handleClose"
    />
  </div>
</template>
