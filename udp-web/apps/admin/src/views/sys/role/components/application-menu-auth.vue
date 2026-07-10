<script setup lang="tsx">
import type { RoleAppMenu } from '#/api/role';

import { nextTick, onBeforeMount, ref } from 'vue';

import { getAllAppList } from '#/api/app-menu';
import { getRoleMenuTree } from '#/api/menu';

const props = defineProps<{
  appMenusSelections: RoleAppMenu[];
  webMenusSelections: RoleAppMenu[];
}>();

const emit = defineEmits<{
  (
    e: 'change',
    value: {
      appId: string;
      menuIds: string[];
      menuStyle: 0 | 1;
    },
  ): void;
}>();

const applicationTreeRef = ref();
const applicationTreeData = ref<any[]>([]);
const currentApplicationNode = {
  applicationId: '',
  menuStyle: 0,
};

const getApplist = async () => {
  try {
    const res = await getAllAppList({});
    applicationTreeData.value =
      res.map((item) => {
        return {
          ...item,
          label: item.appName,
          children: [
            {
              id: `${item.id}_web`,
              label: 'Web菜单',
            },
            {
              id: `${item.id}_app`,
              label: '移动端菜单',
            },
          ],
        };
      }) || [];
    if (applicationTreeData.value?.length) {
      // 默认加载内置应用的web菜单
      nextTick(() => {
        getAppMenuList(applicationTreeData.value[0].id, 0);
        applicationTreeRef.value.setCurrentKey(
          applicationTreeData.value[0].children[0].id,
        );
      });
    }
  } catch (error) {
    console.error('error:', error);
  }
};

const menuTreeRef = ref();
const menuTreeData = ref<any[]>([]);

const getAppMenuList = async (
  applicationId: string,
  menuStyle: 0 | 1 = 0,
  parentId?: string,
) => {
  currentApplicationNode.applicationId = applicationId;
  currentApplicationNode.menuStyle = menuStyle;
  menuTreeData.value = await getRoleMenuTree({
    applicationId,
    menuStyle,
    parentId,
  });
  nextTick(() => {
    let menuIds = [];
    menuIds =
      menuStyle === 0
        ? props.webMenusSelections.find((item) => item.appId === applicationId)
            ?.menuIds || []
        : props.appMenusSelections.find((item) => item.appId === applicationId)
            ?.menuIds || [];
    menuTreeRef.value.setCheckedKeys(menuIds);
  });
};

const handleApplicationNodeClick = (data: any) => {
  if (data.id.endsWith('web') || data.id.endsWith('app')) {
    const applicationId = data.id.split('_')[0];
    const menuStyle = data.id.endsWith('app') ? 1 : 0;
    getAppMenuList(applicationId, menuStyle);
  }
};

const handleMenuTreeCheckChange = (data: unknown) => {
  const node = menuTreeRef.value.getNode(data);
  const check = node.checked;
  // 获取应用树当前节点
  const applicationData = applicationTreeRef.value.getNode(
    `${currentApplicationNode.applicationId}_${currentApplicationNode.menuStyle ? 'app' : 'web'}`,
  )?.data;
  if (!applicationData || !applicationData.id) return false;
  if (check) {
    // 选择，则父级选择
    parentCheck(node);
  } else {
    // 取消选择，则子级取消选择
    childUncheck(node);
  }
  nextTick(() => {
    // fjl modify: 获取半选状态的菜单key
    const menuIds = [
      ...menuTreeRef.value?.getCheckedKeys(),
      ...menuTreeRef.value?.getHalfCheckedKeys(),
    ];
    const applicationId = applicationData.id.split('_')[0];
    const menuStyle = applicationData.id.endsWith('app') ? 1 : 0;
    emit('change', { appId: applicationId, menuStyle, menuIds });
  });
};

// 选，则父亦选
const parentCheck = (node: any) => {
  // 添加父级
  const parent = node?.parent;
  if (parent) {
    menuTreeRef.value.setChecked(parent.data, true);
    parentCheck(parent);
  }
};

// 去，则子亦去
const childUncheck = (node: any) => {
  // 遍历子级
  node.childNodes &&
    node.childNodes.forEach((child: any) => {
      menuTreeRef.value.setChecked(child.data, false);
      childUncheck(child);
    });
};

onBeforeMount(() => {
  getApplist();
});
</script>

<template>
  <div
    class="flex h-[45vh] w-full items-center justify-between overflow-hidden rounded-lg border-[1px] border-gray-200"
  >
    <div
      class="flex h-full w-[150px] flex-col overflow-hidden border-r-[1px] border-gray-200"
    >
      <div
        class="min-h-[40px] shrink-0 border-b-[1px] border-gray-200 px-2 py-1 text-sm"
      >
        应用
      </div>
      <el-tree
        ref="applicationTreeRef"
        class="w-full flex-1 overflow-y-auto"
        :data="applicationTreeData"
        highlight-current
        node-key="id"
        :default-expanded-keys="['1']"
        @node-click="handleApplicationNodeClick"
      />
    </div>
    <div class="flex h-full flex-1 flex-col overflow-hidden">
      <div
        class="min-h-[40px] shrink-0 border-b-[1px] border-gray-200 px-2 py-1 text-sm"
      >
        菜单
      </div>
      <!-- fjl modify: check-strictly 改为 false，父子联动选中 -->
      <el-tree
        ref="menuTreeRef"
        class="w-full flex-1 overflow-y-auto"
        :data="menuTreeData"
        :props="{ label: 'menuName' }"
        node-key="id"
        show-checkbox
        :check-strictly="false"
        @check="handleMenuTreeCheckChange"
      />
    </div>
  </div>
</template>
