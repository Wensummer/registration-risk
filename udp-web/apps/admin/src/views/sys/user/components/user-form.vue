<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { Account } from '#/api/account/types';
import type { User, UserCreateModel } from '#/api/user/types';

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Form, Icon } from '@udp/component-ui';
import { useSystemStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import { queryAccountList } from '#/api/account';
import { listDepartment } from '#/api/department';
import { getPostListAll } from '#/api/post'; // fjl modify
import { getRoleList } from '#/api/role';
import { cofigList, createUser, getUser, updateUser } from '#/api/user';
import { ExpandAttribute } from '#/components/expand-attribute';

const props = withDefaults(
  defineProps<{
    editData?: any;
    expandFields?: any[];
    type?: 'add' | 'edit' | 'view';
  }>(),
  {
    editData: () => ({}),
    expandFields: () => [],
    type: 'add',
  },
);

// 获取路由实例
const router = useRouter();

const systemStore = useSystemStore();

// 组件状态
const isAdd = computed(() => props.type === 'add');
const isEdit = computed(() => !!props.editData?.id && props.type === 'edit');
const isView = computed(() => props.type === 'view');
const activeName = ref(['1', '2', '3']);
const loading = ref(false);
const userFormRef = ref();
const accountFormRef = ref();
const initPassword = ref();
const roleList = ref([]);
const postList = ref([]);

// 用户关联的账号列表
const accountList = ref<Account[]>([]);

// 加载部门树数据
const loadNode = (node: any, resolve: (data: any[]) => void) => {
  listDepartment({ departId: (node as any)?.data?.id, status: 1 }).then(
    (res) => {
      resolve(
        res?.length > 0
          ? res.map((item: any) => {
              return {
                ...item,
                isLeaf: !item.hasChild,
              };
            })
          : [],
      );
    },
  );
};

// 表单数据
const defaultUserFormData = reactive<{
  addr?: string;
  departmentIds: [];
  emergencyCall?: string;
  emergencyPerson?: string;
  extendValues: any[];
  gender: number;
  idnum?: string;
  mobile: string;
  name: string;
  remark?: string;
  sort: number;
}>({
  departmentIds: [],
  mobile: '',
  name: '',
  gender: 1,
  sort: 1,
  idnum: '',
  addr: '',
  emergencyPerson: '',
  emergencyCall: '',
  remark: '',
  extendValues: [], // 添加扩展属性值数组
});

const userFormData = computed(() => userFormRef.value?.getValues());

const defaultAccountFormData = reactive({
  loginCode: '',
  nickname: '',
  departmentId: '',
  postIds: [],
  roleIds: [],
  sort: 1,
  description: '',
});

const accountFormData = computed(() => accountFormRef.value?.getValues());

// 用户信息表单配置
const userFormItems = reactive<FormItemConfig[]>([
  {
    prop: 'mobile',
    label: '手机号',
    type: 'input',
    required: true,
    placeholder: '请输入手机号',
    tooltip: '手机号用于绑定用户，保存后无法修改，请保证手机号填写正确',
    mask: {
      type: 'phone', // 或省略，默认为 phone
    },
    props: {
      disabled: isEdit.value || isView.value,
    },
    rules: [
      { required: true, message: '请输入手机号', trigger: ['blur', 'input'] },
      {
        pattern: /^1[3-9]\d{9}$/,
        message: '请输入正确的手机号',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'departmentIds',
    label: '所属组织',
    required: true,
    placeholder: '请选择所属组织',
    slot: 'departments',
    rules: [{ required: true, message: '请选择所属组织', trigger: 'change' }],
  },
  {
    prop: 'name',
    label: '姓名',
    type: 'input',
    required: true,
    placeholder: '请输入姓名',
    rules: [
      { required: true, message: '请输入姓名', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '姓名长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'gender',
    label: '性别',
    type: 'radio',
    required: true,
    options: [
      { label: '男', value: 1 },
      { label: '女', value: 2 },
    ],
    rules: [{ required: true, message: '请选择性别', trigger: 'change' }],
  },
  {
    prop: 'sort',
    label: '排序',
    type: 'number',
    props: {
      min: 1,
      max: 999_999,
    },
  },
  {
    prop: 'idnum',
    label: '身份证号',
    type: 'input',
    placeholder: '请输入身份证号',
    rules: [
      {
        pattern:
          /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9X]$/i,
        message: '请输入正确的身份证号',
        trigger: ['blur', 'input'],
      },
    ],
    mask: {
      type: 'idCard',
    },
  },
  {
    prop: 'addr',
    label: '家庭地址',
    type: 'input',
    placeholder: '请输入家庭地址',
    props: {
      maxlength: 100,
    },
  },
  {
    prop: 'emergencyCall',
    label: '紧急电话',
    type: 'input',
    placeholder: '请输入紧急联系人电话',
    rules: [
      {
        pattern: /^1[3-9]\d{9}$/,
        message: '请输入正确的手机号',
        trigger: ['blur', 'input'],
      },
    ],
    mask: {
      type: 'phone',
    },
  },
  {
    prop: 'remark',
    label: '备注',
    type: 'textarea',
    placeholder: '请输入备注信息',
    gridCols: 1,
    props: {
      showWordLimit: true,
      rows: 3,
      maxlength: 100,
    },
  },
]);

// 账号信息表单配置
const accountFormItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'loginCode',
    label: '登录账号',
    type: 'input',
    required: true,
    tooltip: `账号用于登录系统，默认密码：${systemStore.initPassword}`,
    placeholder: '请输入登录账号',
    rules: [
      { required: true, message: '请输入登录账号', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '登录账号长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'nickname',
    label: '账号昵称',
    type: 'input',
    required: true,
    tooltip: '昵称用于在系统上显示用户的信息',
    placeholder: '请输入账号昵称',
    rules: [
      { required: true, message: '请输入账号昵称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '账号昵称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'departmentId',
    label: '所属组织',
    required: true,
    placeholder: '请选择所属组织',
    slot: 'department',
    rules: [{ required: true, message: '请选择所属组织', trigger: 'change' }],
  },
  {
    prop: 'postIds',
    label: '所在岗位',
    type: 'select-v2',
    placeholder: '请选择所在岗位',
    options: postList.value,
    props: {
      multiple: true,
      filterable: true,
    },
  },
  {
    prop: 'roleIds',
    label: '绑定角色',
    type: 'select-v2',
    placeholder: '请选择角色',
    options: roleList.value,
    props: {
      filterable: true,
      multiple: true,
    },
  },
  {
    prop: 'sort',
    label: '排序',
    type: 'number',
    props: {
      min: 1,
      max: 999_999,
    },
  },
  {
    prop: 'description',
    label: '账号描述',
    type: 'textarea',
    placeholder: '请输入账号描述',
    gridCols: 1,
    props: {
      rows: 3,
      maxlength: 100,
      showWordLimit: true,
    },
  },
]);

// 不再需要编辑模式下的账号信息表单配置，直接使用accountList显示

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const userValid = await userFormRef.value?.validate();
    const accountValid = await accountFormRef.value?.validate();
    if (!userValid || (!isEdit.value && !accountValid)) {
      return false;
    }

    // 过滤掉没有值的扩展属性
    const filteredExtendValues =
      userFormData.value?.extendValues?.filter(
        (item: any) => item.fieldValue,
      ) || [];

    const userFormValue = userFormRef.value?.getValues();
    const accountFormValue = accountFormRef.value?.getValues();

    const submitData = isEdit.value
      ? {
          ...userFormValue,
          id: props.editData.id,
          extendValues: filteredExtendValues,
        }
      : {
          account: {
            ...accountFormValue,
          },
          user: {
            ...userFormValue,
            extendValues: filteredExtendValues,
          },
        };

    console.warn('提交的表单数据:', submitData);
    console.warn('当前模式:', isEdit.value ? '编辑' : '新增');

    // 模拟API调用
    await (isEdit.value
      ? updateUser(submitData as User)
      : createUser(submitData as UserCreateModel));

    ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
    return true;
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

const handleAccountFieldChange = (prop: string, value: any) => {
  console.warn('字段变化:', { prop, value });

  // 更新表单数据（使用类型断言避免TypeScript错误）
  (accountFormData as any)[prop] = value;
  accountFormRef.value?.setValue(prop, value);

  // 使用nextTick确保DOM更新后再清除验证
  nextTick(() => {
    if (
      accountFormRef.value &&
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {
      accountFormRef.value.clearValidate(prop);
    }
  });
};

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

const userFormDepartmentCache = ref<{ departName: string; id: string }[]>([]);

// 初始化表单数据
const initFormData = (data?: any) => {
  if (data?.id) {
    getUser('userId', data.id).then((res: User) => {
      console.warn('用户信息:', res);
      Object.assign(defaultUserFormData, res);
      userFormDepartmentCache.value = res.departmentIds?.map((id, index) => ({
        departName: res.departmentNames?.[index] || '',
        id,
      }));

      // 初始化扩展属性值映射
      if (props.expandFields?.length) {
        defaultUserFormData.extendValues = props.expandFields?.map((item) => ({
          fieldsId: item.id,
          fieldName: item.fieldName,
          fieldValue:
            (res.extendValues || []).find(
              (_item: any) => _item.fieldsId === item.id,
            )?.fieldValue || '',
          fieldOption: item.fieldOption,
          fieldType: item.fieldType,
        }));
      }

      userFormRef.value?.setValues(defaultUserFormData);

      // 加载账号信息
      loadAccountInfo(data.id);
    });
  } else {
    // 重置表单数据
    Object.assign(defaultUserFormData, {
      mobile: '',
      name: '',
      gender: 1,
      sort: 1,
      idnum: '',
      addr: '',
      emergencyPerson: '',
      emergencyCall: '',
      remark: '',
      extendValues: [], // 重置扩展属性值
    });
    Object.assign(defaultAccountFormData, {
      loginCode: '',
      nickname: '',
      departmentId: '',
      postIds: [],
      roleIds: [],
      sort: 1,
      description: '',
    });

    // 清空账号列表
    accountList.value = [];

    // 初始化新建表单的扩展属性
    if (props.expandFields?.length) {
      defaultUserFormData.extendValues = props.expandFields.map((item) => ({
        fieldsId: item.id,
        fieldName: item.fieldName,
        fieldValue: '',
        fieldOption: item.fieldOption,
        fieldType: item.fieldType,
      }));
    }
    userFormRef.value?.setValues(defaultUserFormData);
    accountFormRef.value?.setValues(defaultAccountFormData);
  }
};

const loadRoleList = () => {
  getRoleList({ current: -1, size: 10_000 }).then((res) => {
    roleList.value = res.records.map((item: any) => ({
      label: item.name,
      value: item.id,
    }));
    console.log('角色列表:', roleList.value);
  });
};

const loadPostList = () => {
  getPostListAll().then((res) => { // fjl modify
    postList.value = res.map((item: any) => ({
      label: item.postName,
      value: item.id,
    }));
  });
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    console.warn('编辑数据变化:', newData);
    initFormData(newData);
  },
  { immediate: true, deep: true },
);

// 生命周期
onMounted(() => {
  console.warn('表单组件已挂载');
  !isEdit.value && loadRoleList();
  // 初始化数据已在watch中处理
  loadInitPassWord();
  loadPostList(); // fjl modify
});

// 重置表单
const resetForm = () => {
  // 重置表单数据
  initFormData();

  // 清除表单验证
  nextTick(() => {
    userFormRef.value?.clearValidate();
    accountFormRef.value?.clearValidate();
  });
};

// 处理账号管理按钮点击
const handleAccountManage = (accountId?: string) => {
  // 如果提供了accountId，则添加到查询参数中
  if (accountId) {
    // 跳转到账号管理页面，并传递当前用户ID作为查询参数
    // 如果提供了accountId，则同时传递accountId参数
    router.push({
      path: '/sys/account',
      query: { accountId, userId: props.editData.id },
    });
  } else {
    router.push('/sys/account');
  }
};

const loadInitPassWord = () => {
  cofigList({ configType: 'login', configKey: 'initPassword' }).then((res) => {
    initPassword.value = res?.find(
      (item: { configKey: string; configValue: string }) =>
        item.configKey === 'initPassword',
    )?.configValue;
  });
};

// 加载账号信息
const loadAccountInfo = (userId: string) => {
  if (!userId) return;

  // 调用新的API获取账号信息
  queryAccountList({ userId })
    .then((accounts: Account[]) => {
      // 保存所有关联账号到accountList
      accountList.value = accounts || [];
      console.log('账号信息加载成功:', accounts);
    })
    .catch((error) => {
      console.error('加载账号信息失败:', error);
    });
};

defineExpose({
  handleSubmit,
  handleCancel,
  resetForm,
  initFormData,
});
</script>

<template>
  <div class="relative h-full w-full" :class="{ 'pt-[35px]': !isEdit }">
    <div
      class="absolute left-[-1.25rem] top-[-1.25rem] flex h-[35px] w-[calc(100%+2.5rem)] items-center gap-2 bg-gray-300 px-4 text-xs text-gray-500"
      v-if="!isEdit"
    >
      <Icon name="ep:warning" />
      <span>新账号初始密码是{{ initPassword }}</span>
    </div>
    <el-collapse v-model="activeName">
      <el-collapse-item title="用户信息" name="1">
        <template #title>
          <div class="text-foreground text-base font-semibold">用户信息</div>
        </template>
        <Form
          ref="userFormRef"
          :items="userFormItems"
          :initial-values="defaultUserFormData"
          :show-actions="false"
          label-width="auto"
          :use-grid="true"
          :grid-cols="2"
          :grid-gutter="20"
          :form-props="{ disabled: isView }"
        >
          <template #departments="{ model }">
            <el-tree-select
              v-model="model.departmentIds"
              lazy
              :load="loadNode"
              node-key="id"
              check-strictly
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="3"
              :show-arrow="false"
              :cache-data="userFormDepartmentCache"
              :props="{
                children: 'children',
                label: 'departName',
                value: 'id',
                isLeaf: 'isLeaf',
              }"
            />
          </template>
        </Form>
      </el-collapse-item>

      <el-collapse-item v-if="isAdd" title="账号信息" name="2">
        <template #title>
          <div class="text-foreground text-base font-semibold">账号信息</div>
        </template>
        <Form
          ref="accountFormRef"
          :items="accountFormItems"
          :initial-values="defaultAccountFormData"
          :show-actions="false"
          label-width="auto"
          :use-grid="true"
          :grid-cols="2"
          :grid-gutter="20"
          @field-change="handleAccountFieldChange"
        >
          <template #department="{ model }">
            <el-tree-select
              v-model="model.departmentId"
              lazy
              :load="loadNode"
              node-key="id"
              check-strictly
              :show-arrow="false"
              :props="{
                children: 'children',
                label: 'departName',
                value: 'id',
                isLeaf: 'isLeaf',
              }"
              @change="handleAccountFieldChange('departmentId', $event)"
            />
          </template>
        </Form>
      </el-collapse-item>

      <!-- 编辑模式下的账号信息显示区域 -->
      <el-collapse-item v-else title="账号信息" name="2">
        <template #title>
          <div class="text-foreground text-base font-semibold">账号信息</div>
        </template>
        <!-- 多账号表单显示 -->
        <div v-for="account in accountList" :key="account.id" class="mb-4">
          <div class="flex items-center">
            <span class="mr-4 w-20 text-right">登录账号</span>
            <el-input v-model="account.loginCode" disabled class="w-1/3" />
            <el-button
              v-if="isEdit"
              type="primary"
              link
              @click="handleAccountManage(account.id)"
              class="ml-4"
            >
              账号管理
            </el-button>
          </div>
        </div>

        <!-- 无账号数据时显示提示 -->
        <div
          v-if="accountList.length === 0"
          class="flex items-center justify-center py-4 text-center text-sm text-gray-500"
        >
          暂无关联账号数据，
          <el-button
            :disabled="isView"
            type="primary"
            link
            @click="handleAccountManage()"
          >
            绑定账号
          </el-button>
        </div>
      </el-collapse-item>

      <!-- 扩展属性折叠面板 -->
      <ExpandAttribute
        v-if="userFormData?.extendValues"
        v-model="userFormData.extendValues"
        :disabled="isView"
      />
    </el-collapse>
  </div>
</template>

<style scoped lang="scss"></style>
