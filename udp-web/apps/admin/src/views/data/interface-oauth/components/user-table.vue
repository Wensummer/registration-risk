<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { Table } from '@udp/component-ui';

import { getBindAccountList } from '#/api/interface-oauth';

const props = defineProps<{
  id: string;
}>();

type UserItem = {
  name: string;
  userKey: string;
};

const data = ref<UserItem[]>([]);
const columns = [
  { prop: 'name', label: '用户' },
  { prop: 'userKey', label: 'userKey' },
];

const getBindUserList = async () => {
  const res = await getBindAccountList(props.id);
  data.value =
    res?.map((item) => {
      return {
        name: `${item.nickname}/${item.loginCode}`,
        userKey: item.userKey,
      };
    }) || [];
};

onMounted(() => {
  getBindUserList();
});
</script>

<template>
  <div class="h-full w-full overflow-y-hidden">
    <Table
      :data="data"
      :columns="columns"
      :show-layout="false"
      layout-type="table"
    />
  </div>
</template>

