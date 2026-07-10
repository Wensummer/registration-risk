<script setup lang="tsx">
import { computed, nextTick, onBeforeMount, ref, watch } from 'vue';

import { getAllAppList } from '#/api/app-menu';
import { getTenantMenuTree } from '#/api/menu';

const props = defineProps<{
  appMenusSelections: string[];
  webMenusSelections: string[];
}>();

const emit = defineEmits<{
  (
    e: 'change',
    value: {
      app: string[];
      web: string[];
    },
  ): void;
}>();

// 添加本地状态缓存来避免计算属性的状态不一致问题
const localSelections = ref<Array<{ id: string; type: 'app' | 'web' }>>([]);

// 同步本地状态和props
watch(
  () => [props.appMenusSelections, props.webMenusSelections],
  () => {
    localSelections.value = [
      ...(props.appMenusSelections?.map((id) => ({
        id,
        type: 'app' as const,
      })) || []),
      ...(props.webMenusSelections?.map((id) => ({
        id,
        type: 'web' as const,
      })) || []),
    ];
  },
  { immediate: true },
);

// 计算属性改为基于本地状态
const menuSelections = computed({
  get() {
    return localSelections.value;
  },
  set(menus) {
    localSelections.value = menus;
    emit('change', {
      web: menus.filter((item) => item.type === 'web').map((item) => item.id),
      app: menus.filter((item) => item.type === 'app').map((item) => item.id),
    });
  },
});

const applicationTreeRef = ref();
const applicationTreeData = ref<any[]>([]);

const getApplist = async () => {
  try {
    const res = await getAllAppList({});
    applicationTreeData.value =
      res
        ?.filter((item) => +item.id! === 1)
        .map((item) => {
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
  menuTreeData.value = await getTenantMenuTree({
    applicationId,
    menuStyle,
    parentId,
  });
  nextTick(() => {
    // 根据当前菜单类型过滤对应的选中状态
    const currentMenuType = menuStyle === 1 ? 'app' : 'web';
    const currentSelections = menuSelections.value
      .filter((item) => item.type === currentMenuType)
      .map((item) => item.id);

    menuTreeRef.value.setCheckedKeys(currentSelections);
  });
};

const handleApplicationNodeClick = (data: any) => {
  if (data.id.endsWith('web') || data.id.endsWith('app')) {
    const applicationId = data.id.split('_')[0];
    const menuStyle = data.id.endsWith('app') ? 1 : 0;
    getAppMenuList(applicationId, menuStyle);
  }
};

const handleMenuTreeCheckChange = (data: any) => {
  const node = menuTreeRef.value.getNode(data);
  const check = node.checked;
  if (check) {
    // 选择，则父级选择
    parentCheck(node);
  } else {
    // 取消选择，则子级取消选择
    childUncheck(node);
  }
};

const parentCheck = (node: any) => {
  // 添加本身
  if (
    node.data.id &&
    !menuSelections.value.some((item) => item.id === node.data.id)
  ) {
    const nodeType = node.data.menuStyle ? 'app' : 'web';

    // push方法无法触发上面的set, 所以才用这种写法
    menuSelections.value = [
      ...menuSelections.value,
      {
        id: node.data.id,
        type: nodeType,
      },
    ];
  }
  // 添加父级
  const parent = node?.parent;
  if (parent) {
    menuTreeRef.value.setChecked(parent.data, true);
    parentCheck(parent);
  }
};

const childUncheck = (node: any) => {
  // 去除本身
  menuSelections.value = menuSelections.value.filter(
    (item) => item.id !== node.data.id,
  );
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
    class="flex h-[49vh] w-full items-center justify-between overflow-hidden rounded-lg border-[1px] border-gray-200"
  >
    <div
      class="flex h-full w-[150px] flex-col overflow-hidden border-r-[1px] border-gray-200"
    >
      <div class="border-b-[1px] border-gray-200 px-2 py-1">应用</div>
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
      <div class="border-b-[1px] border-gray-200 px-2 py-1">菜单</div>
      <el-tree
        ref="menuTreeRef"
        class="w-full flex-1 overflow-y-auto"
        :data="menuTreeData"
        :props="{ label: 'menuName' }"
        node-key="id"
        default-expand-all
        show-checkbox
        check-strictly
        @check="handleMenuTreeCheckChange"
      />
    </div>
  </div>
</template>
