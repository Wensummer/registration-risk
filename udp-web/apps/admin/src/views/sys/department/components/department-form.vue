<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

// fjl modify
import {
  createDepartmentCustom,
  getDepartmentByIdCustom,
  listSimpleDepartment,
  updateDepartmentCustom,
} from '#/api/department/index';
import { getRoleList } from '#/api/role';
import { getUserListAll } from '#/api/user';

import { getDicItemListByDicCode } from '../../../../api/dic'; // fjl modify

// 类型定义
interface DepartmentFormData {
  id: null | string;
  departName: string;
  deptAlias: string; // 2026年6月24日 fjl modify 别名简称
  foundDate: string; // 2026年6月24日 fjl modify 设立日期(yyyy-MM-dd)
  departCode: string;
  type: '' | number;
  areaType: '' | string; // fjl modify
  isCenter: '' | string; // fjl modify
  parentId: null | string;
  leader: string;
  boss: string[];
  phone: string;
  contactAddress: string;
  postalCode: string;
  email: string;
  treeSort: number;
  status: number;
  roleId: null | string;
  extendValues: any[];
}

interface EditData {
  id?: string;
  departName?: string;
  deptAlias?: string; // 2026年6月24日 fjl modify 别名简称
  foundDate?: string; // 2026年6月24日 fjl modify 设立日期(yyyy-MM-dd)
  departCode?: string;
  type?: number;
  areaType?: string; // fjl modify
  isCenter?: string; // fjl modify
  parentId?: string;
  leader?: string;
  boss?: string;
  phone?: string;
  contactAddress?: string;
  postalCode?: string;
  email?: string;
  treeSort?: number;
  status?: number;
  level?: number;
  roleId?: string;
}

const props = defineProps<{
  editData?: EditData;
  type?: string;
  expandFields?: any[];
}>();

// 组件状态
const isEdit = computed(() => props.type !== 'add' && !!props.editData?.id);
const loading = ref(false);
const basicFormRef = ref();
const detailFormRef = ref();

// 表单数据
const defaultFormData = reactive<DepartmentFormData>({
  id: null,
  departName: '',
  deptAlias: '', // 2026年6月24日 fjl modify 别名简称
  foundDate: '', // 2026年6月24日 fjl modify 设立日期(yyyy-MM-dd)
  departCode: '',
  type: '',
  areaType: '', // fjl modify
  isCenter: '', // fjl modify
  parentId: props.editData?.id || null,
  leader: '',
  boss: [],
  phone: '',
  contactAddress: '',
  postalCode: '',
  email: '',
  treeSort: 1,
  status: 1,
  roleId: null,
  extendValues: [],
});

const formData = computed(() => basicFormRef.value?.getValues());

// 上级组织节点缓存数据
const parentNodeCache = ref<any[]>([]);
const orgTypeList = ref<any[]>([]);
const areaTypeList = ref<any[]>([]); // fjl modify
// 用户选项数据
const userOptions = ref<{ label: string; value: string }[]>([]);
// 角色选项数据
const roleOptions = ref<{ label: string; value: string }[]>([]);
const roleLoading = ref(false);

// 组织类型选项

const loadOrgTypeList = () => {
  getDicItemListByDicCode({ dicCode: 'orgType', dicAttr: 'base' }).then(
    (res) => {
      orgTypeList.value = res.map((item: any) => ({
        label: item.itemValue,
        value: Number(item.itemCode),
      }));
    },
  );
};

const loadAreaTypeList = () => { // fjl modify
  getDicItemListByDicCode({ dicCode: 'areaType', dicAttr: 'base' }).then(
    (res) => {
      areaTypeList.value = res.map((item: any) => ({
        label: item.itemValue,
        value: String(item.itemCode),
      }));
    },
  );
};

// 加载用户选项
const loadUserOptions = async () => {
  try {
    // 传入当前部门ID，获取该部门下的用户
    const params = formData.value.id ? { departmentId: formData.value.id } : {};
    const list = await getUserListAll(params);
    userOptions.value = (list || []).map((u: any) => ({
      label: u.name,
      value: u.id,
    }));
  } catch (error) {
    console.error('加载用户列表失败:', error);
    userOptions.value = [];
  }
};

// 加载角色选项
const loadRoleOptions = async (keyword = '') => {
  if (!isEdit.value) {
    roleOptions.value = [];
    return;
  }
  try {
    roleLoading.value = true;
    const res: any = await getRoleList({
      current: -1,
      size: 1000,
      model: {
        nameCode: keyword || undefined,
        roleStatus: 1,
      },
    });
    const records = res?.records || [];
    roleOptions.value = records.map((role: any) => ({
      label: role.name,
      value: role.id,
    }));
  } catch (error) {
    console.error('加载角色列表失败:', error);
    roleOptions.value = [];
  } finally {
    roleLoading.value = false;
  }
};

const remoteSearchRole = async (keyword: string) => {
  await loadRoleOptions(keyword);
};

const normalizeRoleId = (value: any) => {
  if (
    value === null ||
    value === undefined ||
    value === '' ||
    value === 'null'
  ) {
    return null;
  }
  return value;
};

// 基础信息表单配置
const basicFormItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'departName',
    label: '组织名称',
    type: 'input',
    required: true,
    placeholder: '请输入组织名称',
    rules: [
      { required: true, message: '请输入组织名称', trigger: ['blur', 'input'] },
      {
        pattern: /^[\u4E00-\u9FA5a-z0-9]+$/i,
        message: '组织名称只能包含中文、英文和数字',
        trigger: ['blur', 'input'],
      },
    ],
  },
  // 2026年6月24日 fjl modify 别名简称（位于组织名称下方）
  {
    prop: 'deptAlias',
    label: '别名简称',
    type: 'input',
    placeholder: '请输入别名简称',
    rules: [],
  },
  {
    prop: 'departCode',
    label: '组织编码',
    type: 'input',
    required: true,
    placeholder: '请输入组织编码',
    rules: [
      { required: true, message: '请输入组织编码', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '组织编码长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
      {
        pattern: /^[\w-]+$/,
        message: '组织编码只能包含字母、数字、下划线和横线',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'type',
    label: '组织层级',
    type: 'select',
    required: true,
    options: orgTypeList,
    rules: [
      {
        required: true,
        message: '请选择组织层级',
        trigger: ['blur', 'change'],
      },
    ],
  },
  { // fjl modify
    prop: 'areaType',
    label: '组织类型',
    type: 'select',
    required: true,
    options: areaTypeList,
    rules: [
      {
        required: true,
        message: '请选择组织类型',
        trigger: ['blur', 'change'],
      },
    ],
  },
  { // fjl modify
    prop: 'isCenter',
    label: '是否指挥中心',
    type: 'select',
    required: true,
    options: [
      { label: '指挥中心', value: '1' },
      { label: '非指挥中心', value: '0' },
    ],
    rules: [
      {
        required: true,
        message: '请选择是否指挥中心',
        trigger: ['blur', 'change'],
      },
    ],
  },
  {
    prop: 'parentId',
    label: '上级组织',
    required: false,
    type: 'tree-select',
    placeholder: '请选择上级组织',
    slot: 'parentId',
    rules: [{ required: false, message: '请选择上级组织', trigger: 'change' }],
  },
  // 2026年6月24日 fjl modify 设立日期（位于上级组织下方，格式 yyyy-MM-dd）
  {
    prop: 'foundDate',
    label: '设立日期',
    type: 'date',
    placeholder: '请选择设立日期',
    props: {
      'value-format': 'YYYY-MM-DD',
      format: 'YYYY-MM-DD',
    },
    rules: [],
  },
  {
    prop: 'treeSort',
    label: '组织排序',
    type: 'number',
    placeholder: '请输入排序号',
    props: {
      min: 1,
      max: 9999,
    },
    rules: [
      {
        type: 'number',
        min: 1,
        max: 9999,
        message: '排序号应在 1-9999 之间',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'roleId',
    label: '关联角色',
    type: 'select',
    placeholder: '请选择关联角色',
    options: roleOptions,
    props: {
      filterable: true,
      remote: true,
      remoteMethod: remoteSearchRole,
      clearable: true,
      loading: roleLoading.value,
    },
    rules: [],
    condition: () => isEdit.value,
  },
  {
    prop: 'slot',
    slot: 'deviceInfo',
    formItemProps: {
      labelPosition: 'top',
    },
  },
  {
    prop: 'leader',
    label: '负责人',
    type: 'select',
    placeholder: '请选择负责人',
    options: userOptions,
    props: { filterable: true, clearable: true },
    rules: [],
    // 仅编辑模式显示
    condition: () => isEdit.value,
  },
  {
    prop: 'boss',
    label: '领导',
    type: 'select',
    placeholder: '请选择领导',
    options: userOptions,
    props: { filterable: true, clearable: true, multiple: true },
    rules: [],
    // 仅编辑模式显示
    condition: () => isEdit.value,
  },
  {
    prop: 'phone',
    label: '办公电话',
    type: 'input',
    placeholder: '请输入办公电话',
    rules: [
      {
        pattern: /^[\d-+()\\s]+$/,
        message: '请输入有效的电话号码',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'contactAddress',
    label: '联系地址',
    type: 'input',
    placeholder: '请输入联系地址',
    rules: [
      {
        max: 200,
        message: '联系地址长度不能超过 200 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'postalCode',
    label: '邮政编码',
    type: 'input',
    placeholder: '请输入邮政编码',
    rules: [
      {
        pattern: /^\d{6}$/,
        message: '请输入6位数字的邮政编码',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'email',
    label: '邮箱地址',
    type: 'input',
    placeholder: '请输入邮箱地址',
    rules: [
      {
        type: 'email',
        message: '请输入有效的邮箱地址',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'slot',
    slot: 'extendAttributes',
    formItemProps: {
      labelPosition: 'top',
    },
    condition: () => props.expandFields && props.expandFields.length > 0,
  },
]);

// 详细信息表单配置
const detailFormItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'leader',
    label: '负责人',
    type: 'select',
    placeholder: '请选择负责人',
    options: userOptions,
    props: { filterable: true, clearable: true },
    rules: [],
    // 仅编辑模式显示
    condition: () => isEdit.value,
  },
  {
    prop: 'boss',
    label: '领导',
    type: 'select',
    placeholder: '请选择领导',
    options: userOptions,
    props: { filterable: true, clearable: true, multiple: true },
    rules: [],
    // 仅编辑模式显示
    condition: () => isEdit.value,
  },
  {
    prop: 'phone',
    label: '办公电话',
    type: 'input',
    placeholder: '请输入办公电话',
    rules: [
      {
        pattern: /^[\d-+()\\s]+$/,
        message: '请输入有效的电话号码',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'contactAddress',
    label: '联系地址',
    type: 'input',
    placeholder: '请输入联系地址',
    rules: [
      {
        max: 200,
        message: '联系地址长度不能超过 200 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'postalCode',
    label: '邮政编码',
    type: 'input',
    placeholder: '请输入邮政编码',
    rules: [
      {
        pattern: /^\d{6}$/,
        message: '请输入6位数字的邮政编码',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'email',
    label: '邮箱地址',
    type: 'input',
    placeholder: '请输入邮箱地址',
    rules: [
      {
        type: 'email',
        message: '请输入有效的邮箱地址',
        trigger: ['blur', 'input'],
      },
    ],
  },
]);

// 加载部门树数据
const loadNode = (node: any, resolve: (data: any[]) => void) => {
  listSimpleDepartment({
    departId: (node as any)?.data?.id,
    id: props.type === 'add' ? null : props.editData?.id,
    parentId: props.editData?.parentId,
    status: 1,
  }).then((res) => {
    // 过滤掉id为"0"的节点（如果有的话）
    const filteredData =
      res?.length > 0
        ? res
            .filter((item: any) => item.id !== '0')
            .map((item: any) => {
              return {
                ...item,
                isLeaf: !item.hasChild,
              };
            })
        : [];
    resolve(filteredData);
  });
};

// 初始化表单数据 // fjl modify
const initFormData = async (editData?: EditData) => {
  if (editData && editData.id && props.type !== 'add') {
    try {
      // 编辑模式，调用接口获取完整的组织详细信息
      const departmentDetail = await getDepartmentByIdCustom({
        departId: editData.id,
      });

      // 填充表单数据
      Object.assign(defaultFormData, {
        id: departmentDetail.id || null,
        departName: departmentDetail.departName || '',
        deptAlias: departmentDetail.deptAlias || '', // 2026年6月24日 fjl modify 别名简称
        foundDate: departmentDetail.foundDate || '', // 2026年6月24日 fjl modify 设立日期
        departCode: departmentDetail.departCode || '',
        leader: departmentDetail.leader || '',
        // boss字段：后端字符串转前端数组
        boss: departmentDetail.boss ? departmentDetail.boss.split(',') : [],
        phone: departmentDetail.phone || '',
        contactAddress: departmentDetail.contactAddress || '',
        postalCode: departmentDetail.postalCode || '',
        email: departmentDetail.email || '',
        level: editData.level,
        type: editData.type,
        areaType: departmentDetail.areaType != null ? String(departmentDetail.areaType) : '',
        isCenter: departmentDetail.isCenter != null ? String(departmentDetail.isCenter) : '',
        roleId: normalizeRoleId(departmentDetail.roleId),
        // 如果parentId为"0"，则设置为null，避免显示占位ID
        parentId: editData.parentId === '0' ? null : editData.parentId,
        treeSort: editData.treeSort,
      });
      basicFormRef.value?.setValues(defaultFormData);

      // 如果有上级组织ID，准备上级组织节点的缓存数据
      if (editData.parentId && editData.parentId !== '0') {
        try {
          const parentDept = await getDepartmentByIdCustom({
            departId: editData.parentId,
          });
          if (parentDept) {
            // 构建缓存数据，确保树形选择器能够显示上级组织名称
            parentNodeCache.value = [
              {
                id: parentDept.id,
                departName: parentDept.departName,
                isLeaf: !parentDept.hasChild,
              },
            ];
            console.log('已加载上级组织信息:', parentDept.departName);
          }
        } catch (error) {
          console.error('加载上级组织信息失败:', error);
        }
      }
    } catch (error) {
      console.error('获取组织详细信息失败:', error);
      ElMessage.error('获取组织详细信息失败');

      // 如果接口调用失败，使用传入的editData作为备用数据
      Object.assign(defaultFormData, {
        id: editData.id || null,
        departName: editData.departName || '',
        deptAlias: editData.deptAlias || '', // 2026年6月24日 fjl modify 别名简称
        foundDate: editData.foundDate || '', // 2026年6月24日 fjl modify 设立日期
        departCode: editData.departCode || '',
        type: editData.type || '',
        areaType: editData.areaType != null ? String(editData.areaType) : '',
        isCenter: editData.isCenter != null ? String(editData.isCenter) : '',
        parentId: editData.parentId || null,
        leader: editData.leader || '',
        // boss字段：后端字符串转前端数组
        boss: editData.boss ? editData.boss.split(',') : [],
        phone: editData.phone || '',
        contactAddress: editData.contactAddress || '',
        postalCode: editData.postalCode || '',
        email: editData.email || '',
        treeSort: editData.treeSort || 1,
        status: editData.status ?? 1,
        roleId: normalizeRoleId(editData.roleId),
      });
      basicFormRef.value?.setValues(defaultFormData);
    }
  } else {
    // 如果有上级组织ID，准备上级组织节点的缓存数据
    if (editData?.id && editData?.id !== '0') {
      try {
        const parentDept = await getDepartmentByIdCustom({
          departId: editData?.id,
        });
        if (parentDept) {
          // 构建缓存数据，确保树形选择器能够显示上级组织名称
          parentNodeCache.value = [
            {
              id: parentDept.id,
              departName: parentDept.departName,
              isLeaf: !parentDept.hasChild,
            },
          ];
          console.log('已加载上级组织信息:', parentDept.departName);
        }
      } catch (error) {
        console.error('加载上级组织信息失败:', error);
      }
    }
    defaultFormData.roleId = null;
    basicFormRef.value?.setValues(defaultFormData);
  }
};

// 表单提交
const handleSubmit = async (): Promise<boolean> => {
  try {
    loading.value = true;

    // 表单验证 - 验证两个表单
    const basicValid = await basicFormRef.value?.validate();
    if (!basicValid) {
      return false;
    }

    // 准备提交数据
    const submitData: any = { ...formData.value };

    // Filter empty extendValues and include them in submitData
    const filteredExtendValues = formData.value?.extendValues?.filter(
      (item: any) => item.fieldValue !== '' && item.fieldValue !== undefined && item.fieldValue !== null,
    ) || [];
    submitData.extendValues = filteredExtendValues.length > 0 ? filteredExtendValues : [];

    // 如果parentId为null，则设置为"0"（顶层节点）
    if (submitData.parentId === null) {
      submitData.parentId = '0';
    }

    // boss字段：前端数组转后端字符串
    if (Array.isArray(submitData.boss)) {
      submitData.boss = submitData.boss.join(',');
    }

    // 调用API
    if (isEdit.value) {
      await updateDepartmentCustom(submitData); // fjl modify
      ElMessage.success('更新成功');
    } else {
      await createDepartmentCustom(submitData); // fjl modify
      ElMessage.success('创建成功');
    }

    return true;
  } catch {
    return false;
  } finally {
    loading.value = false;
  }
};

// 重置表单
const resetForm = () => {
  initFormData();
  nextTick(() => {
    basicFormRef.value?.clearValidate();
    detailFormRef.value?.clearValidate();
  });
};

// 监听编辑数据变化
watch(
  () => props.editData,
  async (newData) => {
    await initFormData(newData);
    // 进入编辑态时加载负责人候选
    if (newData?.id) {
      await loadUserOptions();
      await loadRoleOptions();
    } else {
      userOptions.value = [];
      roleOptions.value = [];
    }
  },
  { immediate: true, deep: true },
);

// 组件挂载时加载数据
onMounted(() => {
  loadOrgTypeList();
  loadAreaTypeList(); // fjl modify
});

// 暴露方法给父组件
defineExpose({
  handleSubmit,
  resetForm,
  initFormData,
});
</script>

<template>
  <div class="w-full">
    <!-- 基础信息分组 -->
    <div class="mb-6 last:mb-0">
      <div
        class="text-foreground mb-4 border-b border-gray-200 pb-2 text-base font-semibold"
      >
        基础信息
      </div>
      <Form
        ref="basicFormRef"
        :items="basicFormItems"
        :initial-values="defaultFormData"
        :show-actions="false"
        label-width="auto"
      >
        <!-- 上级组织选择插槽 -->
        <template #parentId="{ model }">
          <el-tree-select
            v-model="model.parentId"
            lazy
            clearable
            :load="loadNode"
            node-key="id"
            check-strictly
            :show-arrow="false"
            :cache-data="parentNodeCache"
            :props="{
              children: 'children',
              label: 'departName',
              value: 'id',
              isLeaf: 'isLeaf',
            }"
          />
        </template>

        <!-- 详情分割 -->
        <template #deviceInfo>
          <div
            class="text-foreground w-full border-b border-gray-200 pb-2 text-base font-semibold"
          >
            详细信息
          </div>
        </template>

        <!-- 扩展属性 -->
        <template #extendAttributes>
<!--          <div class="text-foreground w-full border-b border-gray-200 pb-2 text-base font-semibold mb-4">-->
<!--            扩展属性-->
<!--          </div>-->
          <ExpandAttribute v-model="defaultFormData.extendValues" />
        </template>
      </Form>
    </div>
  </div>
</template>
