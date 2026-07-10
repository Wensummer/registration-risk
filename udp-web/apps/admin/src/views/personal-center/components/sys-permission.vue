<script setup lang="ts">
import type { Account } from '#/api/account/types';

import { h, ref, watch } from 'vue';

import { Drawer, Icon, Table } from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { queryRolePermission } from '#/api/role';
import { ContentCard } from '#/components/content-card';
import { StatusTag } from '#/components/custom-tags';
import RolePermission from '#/views/sys/role/components/role-permission.vue';

const props = defineProps<{
  accountInfo: Account;
}>();

const userStore = useUserStore();

const tableRef = ref();

const roleList = ref([]);

// 角色权限相关
const rolePermissionVisible = ref(false);

const currentRoleInfo = ref<any>(null);

// 列表信息
const columns = [
  { prop: 'name', label: '角色名称' },
  { prop: 'roleCode', label: '角色编码' },
  {
    prop: 'roleType',
    label: '角色类型',
    render: ({ row }: { row: any }) =>
      h('span', {}, row.roleType === 1 ? '系统角色' : '普通角色'),
  },
  {
    prop: 'departNames',
    label: '所属组织',
    render: ({ row }: { row: any }) => {
      if (!row.departNames || row.departNames.length === 0) {
        return h('span', {}, '-');
      }

      const firstDepartment = row.departNames[0];
      const count = row.departNames.length;

      return count === 1
        ? h('span', {}, firstDepartment)
        : h('span', {}, `${firstDepartment} 等${count}个组织`);
    },
  },
  { prop: 'createTime', label: '创建时间' },
  {
    prop: 'roleStatus',
    label: '角色状态',
    render: ({ row }: { row: any }) =>
      h(StatusTag, {
        value: row.roleStatus,
        activeValue: 1,
        inactiveValue: 0,
        activeText: '已启用',
        inactiveText: '未启用',
      }),
  },
];

// 卡片配置
const cardOptions = ref({
  title: 'name',
  columns: [
    {
      prop: 'roleStatus',
      label: '状态',
      render: ({ row }: { row: any }) => {
        return h('span', {}, row.roleStatus === 1 ? '已启用' : '未启用');
      },
    },
    { prop: 'roleCode', label: '角色编码', className: 'w-full' },
  ],
  badge: {
    prop: 'roleType',
    label: '角色类型',
    backgroundColor: '#E7E7E7',
    color: '#000',
    render: ({ row }: { row: any }) => {
      return h(
        'div',
        {
          class:
            +row.roleType === 1
              ? 'w-full h-full text-orange-500 text-sm bg-orange-100 rounded-es-[calc(var(--radius)+6px)] rounded-se-[calc(var(--radius)+6px)] px-4 py-2'
              : 'w-full h-full text-gray-500 text-sm bg-gray-100 rounded-es-[calc(var(--radius)+6px)] rounded-se-[calc(var(--radius)+6px)] px-4 py-2',
        },
        row.roleType === 1 ? '系统角色' : '普通角色',
      );
    },
  },
  showActions: true,
});

const loadRoleList = async (ids: string[]) => {
  try {
    const res = await queryRolePermission(ids);
    roleList.value = res;
  } catch (error) {
    console.error(error);
  }
};

// 打开角色权限抽屉
const openRolePermissionDrawer = (row: any) => {
  currentRoleInfo.value = row;
  rolePermissionVisible.value = true;
};

watch(
  props.accountInfo,
  (accountInfo) => {
    accountInfo?.roleIds && loadRoleList(accountInfo.roleIds);
  },
  { immediate: true },
);
</script>

<template>
  <ContentCard title="系统权限">
    <Table
      ref="tableRef"
      :data="roleList"
      :columns="columns"
      :card-options="cardOptions"
      show-action
      layout-type="card"
    >
      <!-- 卡片操作 -->
      <template #card-actions="{ row, isHover }">
        <div class="flex w-full items-center justify-between">
          <div class="flex items-center">
            <el-button
              :type="isHover ? 'primary' : 'default'"
              link
              @click="openRolePermissionDrawer(row)"
              :disabled="row.roleStatus === 0"
            >
              <Icon name="uiw:safety" class="mr-1" />
              查看权限
            </el-button>
          </div>
        </div>
      </template>
    </Table>
    <!-- 角色权限抽屉 -->
    <Drawer
      v-model="rolePermissionVisible"
      title="角色权限"
      icon="icon-park-solid:permissions"
      size="800px"
      hide-footer
    >
      <RolePermission :group-info="currentRoleInfo" :is-view="true" />
    </Drawer>
  </ContentCard>
</template>

