<script setup lang="ts">
import type { OAuthBindAccountItem } from '#/api/interface-oauth/types';

import { onMounted, ref } from 'vue';

import { Dialog, Icon } from '@udp/component-ui';

import { useDebounceFn } from '@vueuse/core';
import { ElMessage } from 'element-plus';

import { getAdminAccouts, setToSuperAdminBatch } from '#/api/account';
import { OrganAccountSelect } from '#/components/organ-account-select';

// 保存超级管理员配置
const emit = defineEmits<(e: 'loading-change', val: boolean) => void>();

const handleSave = useDebounceFn(() => {
  if (currentRowBindAccountList.value.length === 0) {
    ElMessage.error('系统最少要有一个超级管理员！');
    return;
  }
  emit('loading-change', true);
  const ids: string[] = [];
  currentRowBindAccountList.value.forEach((item) => {
    ids.push(item.id);
  });
  // 保存数据
  setToSuperAdminBatch(ids)
    .then(() => {
      ElMessage.success('配置成功');
    })
    .catch((error) => {
      console.error('配置超级管理员失败:', error);
    })
    .finally(() => {
      emit('loading-change', false);
    });
  // 重新查询数据
  // queryList();
}, 500);
// 授权账号弹窗
const organAccountSelectRef = ref<typeof OrganAccountSelect>();
const currentRowBindAccountList = ref<OAuthBindAccountItem[]>([]);
const authAccountVisible = ref(false);
// 授权账号确认
const handleAuthAccountConfirm = async () => {
  try {
    const selections = organAccountSelectRef.value?.selections() || [];
    currentRowBindAccountList.value = [...selections];
    console.log([...selections], 6666);
    authAccountVisible.value = false;
  } catch (error) {
    console.error('授权失败:', error);
  }
};

const delAccount = (row: OAuthBindAccountItem) => {
  currentRowBindAccountList.value = currentRowBindAccountList.value.filter(
    (item) => item.id !== row.id,
  );
};

const queryList = () => {
  getAdminAccouts().then((res) => {
    if (res) {
      currentRowBindAccountList.value = res;
    }
  });
};

onMounted(() => {
  queryList();
});
</script>

<template>
  <div class="bg-background h-full w-full pt-4">
    <div class="text-foreground w-full text-sm">超级管理员</div>
    <div
      class="mt-4 flex min-h-[36px] w-max min-w-[100px] max-w-full items-center gap-2 flex-wrap rounded-[var(--radius)] border-[1px] border-gray-300 px-4 py-2"
      @click="authAccountVisible = true"
    >
      <div
        v-if="currentRowBindAccountList?.length < 1"
        class="text-muted-foreground w-full text-center text-sm"
      >
        暂无数据
      </div>
      <div
        class="flex items-center gap-1 rounded-[var(--radius)] bg-gray-300 px-2 py-1"
        v-for="item in currentRowBindAccountList"
        :key="item.id"
      >
        <div>{{ item.nickname }}</div>
        <Icon
          name="ep:close"
          clickable
          class="text-gray-500 hover:scale-110 hover:text-gray-800"
          @click.stop="delAccount(item)"
        />
      </div>
    </div>
    <Dialog
      v-model="authAccountVisible"
      title="授权用户"
      icon="mdi:user-group"
      width="800px"
      @confirm="handleAuthAccountConfirm"
    >
      <OrganAccountSelect
        ref="organAccountSelectRef"
        :select-list="currentRowBindAccountList"
      />
    </Dialog>
    <div class="flex items-center" style="margin-top: 30px">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

