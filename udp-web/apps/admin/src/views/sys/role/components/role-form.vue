<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { RoleAppMenu, RoleFormData } from '#/api/role';

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { listDepartment } from '#/api/department';
import { addRole, updateRole } from '#/api/role';

import ApplicationMenuAuth from './application-menu-auth.vue';

const props = defineProps<{
  editData?: any;
}>();

// 组件状态
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);
const formRef = ref();
const departTreeRef = ref();
const syncingNodeIds = new Set<string>();

// 表单数据
const iniFormValues = reactive<RoleFormData>({
  id: '',
  name: '',
  roleCode: '',
  roleType: 0,
  roleSort: 1,
  roleStatus: 1,
  appMenus: [],
  departIds: [] as string[],
  appAppMenus: [],
});

const formData = computed(() => {
  const res = formRef.value?.getValues();
  return res;
});

// 角色选项
const roleOptions = [
  { label: '系统角色', value: 1 },
  { label: '普通角色', value: 0 },
];

const departTreeProps = {
  children: 'children',
  label: 'departName',
  isLeaf: (data: any) => data.isLeaf === true,
};

// 加载组织树节点
const loadDepartNode = async (node: any, resolve: (data: any[]) => void) => {
  try {
    // 如果是根节点
    if (node.level === 0) {
      // 根节点传递null或undefined作为departId
      const result = await listDepartment({ departId: null, status: 1 });
      const rootNodes =
        result?.map((item: any) => ({
          ...item,
          isLeaf: !item.hasChild,
        })) || [];
      return resolve(rootNodes);
    }

    // 加载子节点，传递当前节点的id作为departId
    const departId = node.data.id;
    const result = await listDepartment({ departId, status: 1 });

    // 转换数据，设置叶子节点标识
    const childNodes =
      result?.map((item: any) => ({
        ...item,
        isLeaf: !item.hasChild,
      })) || [];

    resolve(childNodes);
  } catch (error) {
    console.error('加载组织节点失败:', error);
    resolve([]);
  }
};

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'name',
    label: '角色名称',
    type: 'input',
    required: true,
    placeholder: '请输入角色名称',
    trim: true,
    rules: [
      { required: true, message: '请输入角色名称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '角色名称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'roleCode',
    label: '角色编码',
    type: 'input',
    required: true,
    placeholder: '请输入角色编码',
    trim: true,
    rules: [
      { required: true, message: '请输入角色编码', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '角色编码长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'roleType',
    label: '角色类型',
    type: 'select',
    required: true,
    options: roleOptions,
    rules: [
      {
        required: true,
        message: '请选择角色类型',
        trigger: ['blur', 'change'],
      },
    ],
  },
  {
    prop: 'roleSort',
    label: '角色排序',
    type: 'number',
    required: false,
    props: {
      min: 1,
    },
  },
  {
    prop: 'roleStatus',
    label: '角色状态',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      activeText: '开',
      inactiveText: '关',
    },
  },
]);

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) {
      return false;
    }

    const formValues = formRef.value.getValues();

    // 使用formData中已维护的departIds，它已经包含了所有应该选中的节点
    const allDepartIds = formValues.departIds || [];

    const submitData = {
      ...formValues,
      // 确保roleStatus是数字类型
      roleStatus: Number(formValues.roleStatus),
      departIds: allDepartIds.map(String),
    };

    // 调用API
    await (isEdit.value ? updateRole(submitData) : addRole(submitData));
    ElMessage.success(isEdit.value ? '更新角色成功!' : '创建角色成功!');
    return true;
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

// 处理父节点联动勾选
const handleParentCheck = (treeRef: any, node: any) => {
  const parent = treeRef.getNode(node.id)?.parent;
  if (parent && parent.data && parent.data.id) {
    const parentId = parent.data.id;
    const currentChecked = treeRef.getCheckedKeys();
    if (!currentChecked.includes(parentId)) {
      treeRef.setChecked(parentId, true, false); // 只选中父节点，不影响子节点
      // 递归处理上级父节点
      handleParentCheck(treeRef, parent.data);
    }
  }
};

// 清除所有子节点（包括懒加载的子节点）
const clearAllDepartChildren = async (treeRef: any, node: any) => {
  if (!node?.childNodes?.length) return;
  for (const child of node.childNodes) {
    treeRef.setChecked(child.key, false, false);
    if (child.childNodes.length > 0) {
      await clearAllDepartChildren(treeRef, child);
    }
  }
};

const handleDepartChange = async (data: any, checked: any) => {
  const treeRef = departTreeRef.value;
  if (!treeRef) return;
  if (syncingNodeIds.has(data.id)) {
    return;
  }
  const node = treeRef.getNode(data.id);

  // 实现自定义联动逻辑
  if (checked.checkedKeys.includes(data.id)) {
    // 节点被选中, 则选中父级
    handleParentCheck(treeRef, data);
  } else if (node.childNodes && node.childNodes.length > 0) {
    // 取消父节点时，清除所有子节点
    await clearAllDepartChildren(treeRef, node);
  }

  // 更新formData
  updateFormDataDepartIds();
};

// 更新formData中的departIds
const updateFormDataDepartIds = () => {
  const checkedKeys = departTreeRef.value?.getCheckedKeys() || [];
  const originalDepartIds = formData.value.departIds || [];
  const currentTreeNodeIds = new Set();

  // 从树组件获取已加载的节点
  const treeData = departTreeRef.value?.store?.root?.childNodes || [];
  const getAllLoadedNodeIds = (nodes: any[]) => {
    nodes.forEach((node) => {
      if (node.data) {
        currentTreeNodeIds.add(node.data.id);
      }
      if (node.childNodes && node.childNodes.length > 0) {
        getAllLoadedNodeIds(node.childNodes);
      }
    });
  };
  getAllLoadedNodeIds(treeData);

  // 保留未加载节点的原有选中状态，使用当前树的选中状态覆盖已加载节点
  const unloadedSelectedIds = originalDepartIds.filter(
    (id: any) => !currentTreeNodeIds.has(id),
  );
  const mergedDepartIds = [
    ...new Set([...checkedKeys, ...unloadedSelectedIds]),
  ];

  formRef.value.setValue('departIds', mergedDepartIds);
};

const handleDepartNodeExpand = async (data: any, node: any) => {
  const treeRef = departTreeRef.value;
  if (!treeRef || !node) return;

  await nextTick();
  if (!node.childNodes || node.childNodes.length === 0) return;
  const checkedKeys = treeRef.getCheckedKeys();
  if (checkedKeys.includes(data.id)) {
    return;
  }
  syncingNodeIds.add(data.id);
  try {
    await clearAllDepartChildren(treeRef, node);
    updateFormDataDepartIds();
  } finally {
    syncingNodeIds.delete(data.id);
  }
};

// 处理菜单数据重复问题
const handleMenuDataDuplication = (data: any) => {
  const appMenusStr = JSON.stringify(data.appMenus);
  const appAppMenusStr = JSON.stringify(data.appAppMenus);

  const processedAppMenus = Array.isArray(data.appMenus)
    ? [...data.appMenus]
    : [];
  let processedAppAppMenus = Array.isArray(data.appAppMenus)
    ? [...data.appAppMenus]
    : [];

  // 临时修复：如果后端返回的数据完全一致，清空 appAppMenus
  if (
    appMenusStr === appAppMenusStr &&
    data.appMenus?.length > 0 &&
    data.appAppMenus?.length > 0
  ) {
    processedAppAppMenus = []; // 清空应用菜单权限，让用户重新配置
  }

  return { processedAppMenus, processedAppAppMenus };
};

// 初始化表单数据
const initFormData = (data?: any) => {
  if (data?.id) {
    // 处理菜单数据重复问题
    const { processedAppMenus, processedAppAppMenus } =
      handleMenuDataDuplication(data);

    Object.assign(iniFormValues, {
      id: data.id || '',
      name: data.name || '',
      roleCode: data.roleCode || '',
      roleSort: data.roleSort || 1,
      // 确保roleStatus是数字类型，并转换为1或0
      roleStatus: data.roleStatus === null ? 1 : Number(data.roleStatus),
      roleType: data.roleType || 0,
      appMenus: processedAppMenus,
      departIds: Array.isArray(data.departIds) ? [...data.departIds] : [],
      appAppMenus: processedAppAppMenus,
    });

    // 设置菜单授权树的选中状态
    nextTick(() => {
      if (departTreeRef.value && data.departIds?.length > 0) {
        departTreeRef.value.setCheckedKeys(data.departIds);
      }
    });
  }
};

const applicationMenuAuthChange = ({
  appId,
  menuStyle,
  menuIds,
}: {
  appId: string;
  menuIds: string[];
  menuStyle: 0 | 1;
}) => {
  if (menuStyle) {
    const appAppMenus: RoleAppMenu[] = [...formData.value.appAppMenus];
    const index = appAppMenus.findIndex((item) => item.appId === appId);
    if (index === -1) appAppMenus.push({ appId, menuIds });
    else appAppMenus[index] = { appId, menuIds };
    formRef.value?.setValue('appAppMenus', appAppMenus);
  } else {
    const appMenus: RoleAppMenu[] = [...formData.value.appMenus];
    const index = appMenus.findIndex((item) => item.appId === appId);
    if (index === -1) appMenus.push({ appId, menuIds });
    else appMenus[index] = { appId, menuIds };
    formRef.value?.setValue('appMenus', appMenus);
  }
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    initFormData(newData);
  },
  { immediate: true, deep: true },
);

// 生命周期
onMounted(() => {
  // 使用懒加载，不需要预先加载所有部门
  // getDepartList();
  // 初始化数据已在watch中处理
});

// 重置表单
const resetForm = () => {
  // 重置表单数据
  initFormData();

  // 清除表单验证
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

defineExpose({
  handleSubmit,
  handleCancel,
  resetForm,
  initFormData,
});
const activeName = ref('first');

// 处理tab切换
const handleClick = () => {
  // 切换标签页时的处理逻辑
};
</script>

<template>
  <div>
    <Form
      ref="formRef"
      :items="formItems"
      :initial-values="iniFormValues"
      :show-actions="false"
      label-width="auto"
      @submit="handleSubmit"
    />
    <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
      <el-tab-pane label="应用菜单授权" name="first">
        <ApplicationMenuAuth
          :app-menus-selections="formData?.appAppMenus || []"
          :web-menus-selections="formData?.appMenus || []"
          @change="applicationMenuAuthChange"
        />
      </el-tab-pane>
      <el-tab-pane label="绑定组织" name="three">
        <el-tree
          ref="departTreeRef"
          :props="departTreeProps"
          show-checkbox
          node-key="id"
          lazy
          :load="loadDepartNode"
          :default-checked-keys="formData?.departIds || []"
          check-strictly
          @node-expand="handleDepartNodeExpand"
          @check="handleDepartChange"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

