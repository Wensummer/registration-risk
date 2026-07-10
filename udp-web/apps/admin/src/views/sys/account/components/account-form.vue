<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { Account, AccountCreateParams } from '#/api/account/types';

import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';

import { Dialog, Form, Icon } from '@udp/component-ui';
import { useMask } from '@udp/mask';
import { useSystemStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import {
  cofigList,
  createAccount,
  getAccountAvatar,
  getAccountDetail,
  saveAccountAvatar,
  updateAccount,
} from '#/api/account';
import { listDepartment } from '#/api/department';

import { getPostListAll } from '#/api/post'; // fjl modify
import { getRoleList } from '#/api/role';
import { getUserListAll } from '#/api/user';
import { requestClient } from '#/api/request';
import { ExpandAttribute } from '#/components/expand-attribute';

import SubPositions from './sub-positions.vue';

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

const { maskText } = useMask();

// 组件状态
const isAdd = computed(() => props.type === 'add');
const isEdit = computed(() => !!props.editData?.id && props.type === 'edit');
const isView = computed(() => props.type === 'view');
const activeName = ref(['1', '2']);
const loading = ref(false);
const baseFormRef = ref();
const accountFormRef = ref();
const subPositionsRef = ref();
const initPassword = ref();
const roleList = ref<any[]>([]);
const userList = ref<any[]>([]);
const postList = ref<any[]>([]);

const systemStore = useSystemStore();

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
const initBaseFormData = reactive({
  loginCode: '',
  nickname: '',
  departmentId: '',
  postIds: [],
  roleIds: [],
  userId: '',
  sort: 1,
  description: '',
  status: 1,
});

const baseFormData = computed(() => {
  return baseFormRef.value?.getValues();
});

const initAccountFormData = reactive({
  avatar: '',
  telephone: '',
  workNum: '',
  subPositions: [],
  extendValues: [] as any[],
});

const accountFormData = computed(() => {
  return accountFormRef.value?.getValues();
});

watch(
  () => accountFormRef.value?.getValues(),
  (newVal) => {
    console.log('accountFormData', newVal);
  },
);

// 头像 blob URL 管理
const avatarBlobUrl = ref('');
const isFileId = (val: string | undefined) => {
  if (!val) return false;
  return !val.startsWith('http') && !val.startsWith('/') && !val.startsWith('data:') && !val.includes(':');
};

watch(
  () => accountFormData.value?.avatar,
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

// 基础信息表单配置
const baseFormItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'loginCode',
    label: '登录账号',
    type: 'input',
    required: true,
    placeholder: '请输入登录账号',
    tooltip: `账号用于登录系统，默认密码：${systemStore.initPassword}`,
    rules: [
      { required: true, message: '请输入登录账号', trigger: ['blur', 'input'] },
      {
        min: 4,
        max: 64,
        message: '长度应在 4-64 个字符',
        trigger: ['blur', 'input'],
      },
      {
        pattern: /^[a-zA-Z0-9][a-zA-Z0-9@._-]{3,63}$/,
        message: '只支持字母、数字、下划线_、连字符-、@符号、点.，且以字母或数字开头',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      disabled: isEdit.value || isView.value,
    },
  },
  {
    prop: 'nickname',
    label: '账号昵称',
    type: 'input',
    required: true,
    placeholder: '请输入账号昵称',
    tooltip: '昵称用于在系统上显示用户的信息',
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
    label: '主组织',
    required: !isEdit.value || baseFormData.value?.type === 2,
    placeholder: '请选择主组织',
    slot: 'department',
    rules: [
      {
        required: !isEdit.value || baseFormData.value?.type === 2,
        message: '请选择主组织',
        trigger: 'change',
      },
    ],
  },
  {
    prop: 'postIds',
    label: '所在岗位',
    type: 'select',
    placeholder: '请选择所在岗位',
    options: postList.value,
    props: {
      multiple: true,
      disabled:
        (isEdit.value && baseFormData.value?.type !== 2) || isView.value,
      collapseTags: true,
      collapseTagsTooltip: true,
      maxCollapseTags: 3,
    },
  },
  {
    prop: 'roleIds',
    label: '绑定角色',
    type: 'select-v2',
    placeholder: '请选择角色',
    options: roleList.value,
    props: {
      multiple: true,
      disabled:
        (isEdit.value && baseFormData.value?.type !== 2) || isView.value,
      collapseTags: true,
      collapseTagsTooltip: true,
      filterable: true,
      maxCollapseTags: 3,
    },
  },
  {
    prop: 'userId',
    label: '绑定用户',
    type: 'select-v2',
    required: isEdit.value && baseFormData.value?.type !== 2,
    placeholder: '请选择用户',
    options: userList.value,
    rules: [
      {
        required: !isEdit.value || baseFormData.value?.type === 2,
        message: '请选择用户',
        trigger: 'change',
      },
    ],
    props: {
      filterable: true,
    },
  },
  {
    prop: 'status',
    label: '账号状态',
    type: 'switch',
    placeholder: '请选择账号状态',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '开',
      inactiveText: '关',
      disabled:
        (isEdit.value && baseFormData.value?.type !== 2) || isView.value,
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

// 账号信息表单配置
const accountFormItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'avatar',
    label: '头像 ',
    slot: 'avatar',
    placeholder: '请上传头像',
    gridCols: 1,
  },
  {
    prop: 'telephone',
    label: '办公电话',
    type: 'input',
    placeholder: '请输入办公电话',
    rules: [
      {
        min: 11,
        max: 11,
        message: '办公电话长度应为 11 个字符',
        trigger: ['blur', 'input'],
      },
      {
        pattern: /^\d+$/,
        message: '请输入正确的办公电话',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'workNum',
    label: '工号',
    type: 'input',
    placeholder: '请输入工号',
  },
  {
    prop: 'subPositions',
    label: '附属组织',
    slot: 'subPositions',
    gridCols: 1,
    placeholder: '请输入附属组织',
  },
]);

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const baseFormValid = await baseFormRef.value?.validate();
    const accountFormValid = await accountFormRef.value?.validate();
    const subPositionsValid = await subPositionsRef.value?.validate();
    if (!baseFormValid || !accountFormValid || !subPositionsValid) {
      return;
    }

    // 过滤掉没有值的扩展属性
    const filteredExtendValues =
      accountFormData.value?.extendValues?.filter(
        (item: any) => item.fieldValue,
      ) || [];

    const submitData = {
      ...baseFormData.value,
      ...accountFormData.value,
      subPositions: subPositionsRef.value?.getSubPositions(),
      extendValues: filteredExtendValues,
      ...(isEdit.value ? { id: props.editData.id } : {}),
    };

    console.warn('提交的表单数据:', submitData);
    console.warn('当前模式:', isEdit.value ? '编辑' : '新增');

    // fjl modify
    let accountId: string = '';
    if (isEdit.value) {
      await updateAccount(submitData as Account);
    } else {
      accountId = await createAccount(submitData as AccountCreateParams);
    }

    await saveAccountAvatar({
      accountId: isEdit.value ? props.editData.id : accountId, // fjl modify
      avatarBase64: accountFormData.value.avatar,
    });

    ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
    return true;
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

const onDepartmentChange = (e: string, setValue: (value: any) => void) => {
  setValue(e);
};

const handleCancel = () => {
  ElMessage.info('取消操作');
  return true;
};

const departmentCache = ref({
  departName: '',
  id: '',
});
// 初始化表单数据
const initFormData = async (data?: any) => {
  if (data?.id) {
    const res = await getAccountDetail(data.id);
    departmentCache.value.id = res.departmentId;
    departmentCache.value.departName = res.departmentName || '';
    // 保持响应式，逐个属性赋值
    baseFormRef.value?.setValues(res);
    const avatar = await getAccountAvatar(data.id);
    const accountFormValues = {
      avatar,
      telephone: res.telephone,
      workNum: res.workNum,
      subPositions: res.subPositions,
    };
    accountFormRef.value?.setValues(accountFormValues);
    loadPostList(); // fjl modify

    // 初始化扩展属性值映射
    if (props.expandFields?.length) {
      const extendValues = props.expandFields.map((item) => ({
        fieldsId: item.id,
        fieldName: item.fieldName,
        fieldValue:
          (res.extendValues || []).find(
            (_item: any) => _item.fieldsId === item.id,
          )?.fieldValue || '',
        fieldOption: item.fieldOption,
        fieldType: item.fieldType,
      }));
      accountFormRef.value?.setValue('extendValues', extendValues);
    }

    if (baseFormData.value?.departmentId) {
      loadPostList();
    }
  } else {
    // 新增模式：初始化扩展属性
    if (props.expandFields?.length) {
      const extendValues = props.expandFields.map((item) => ({
        fieldsId: item.id,
        fieldName: item.fieldName,
        fieldValue: '',
        fieldOption: item.fieldOption,
        fieldType: item.fieldType,
      }));
      nextTick(() => {
        accountFormRef.value?.setValue('extendValues', extendValues);
      });
    }
  }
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

const loadRoleList = () => {
  getRoleList({ current: -1, size: 10_000, model: { roleStatus: 1 } }).then(
    (res) => {
      roleList.value = res.records.map((item: any) => ({
        label: item.name,
        value: item.id,
      }));
      console.log('角色列表:', roleList.value);
    },
  );
};

const loadUserList = () => {
  getUserListAll().then((res) => {
    console.log('用户列表:', res);
    userList.value = res.map((item: any) => ({
      label: `${item.name}/${maskText(item.mobile, { type: 'phone' })}`,
      value: item.id,
    }));
  });
};

const loadInitPassWord = () => {
  cofigList({ configType: 'login', configKey: 'initPassword' }).then((res) => {
    initPassword.value = res?.find(
      (item: { configKey: string; configValue: string }) =>
        item.configKey === 'initPassword',
    )?.configValue;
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

const updateAvatarVisible = ref(false);
const avatarCropperRef = ref();
const updateAvatarCommit = async () => {
  const fileId = await avatarCropperRef.value.getImageId();
  accountFormRef.value?.setValue('avatar', fileId);
  updateAvatarVisible.value = false;
};
const updateAvatarClose = () => {
  updateAvatarVisible.value = false;
};

// 生命周期
onMounted(() => {
  console.warn('表单组件已挂载');
  loadRoleList();
  loadUserList();
  loadInitPassWord();
  loadPostList(); // fjl modify
  // 初始化数据已在watch中处理
});

// 重置表单
const resetForm = () => {
  // 重置表单数据
  initFormData();

  // 清除表单验证
  nextTick(() => {
    baseFormRef.value?.clearValidate();
    accountFormRef.value?.clearValidate();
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
  <div class="relative h-full w-full" :class="{ 'pt-[35px]': isAdd }">
    <div
      class="absolute left-[-1.25rem] top-[-1.25rem] flex h-[35px] w-[calc(100%+2.5rem)] items-center gap-2 bg-gray-300 px-4 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400"
      v-if="isAdd"
    >
      <Icon name="ep:warning" />
      <span>新账号初始密码是{{ initPassword }}</span>
    </div>
    <el-collapse v-model="activeName">
      <el-collapse-item title="基础信息" name="1">
        <template #title>
          <div class="text-foreground text-base font-semibold">基础信息</div>
        </template>
        <Form
          ref="baseFormRef"
          :items="baseFormItems"
          :initial-values="initBaseFormData"
          :show-actions="false"
          label-width="auto"
          :use-grid="true"
          :grid-cols="2"
          :grid-gutter="20"
          :disabled="isView"
        >
          <template #department="{ model, setValue }">
            <el-tree-select
              v-model="model.departmentId"
              lazy
              :load="loadNode"
              node-key="id"
              check-strictly
              :disabled="(isEdit && baseFormData?.type !== 2) || isView"
              :cache-data="[departmentCache]"
              :props="{
                children: 'children',
                label: 'departName',
                value: 'id',
                isLeaf: 'isLeaf',
              }"
              :show-arrow="false"
              @change="onDepartmentChange($event, setValue)"
            />
          </template>
        </Form>
      </el-collapse-item>
      <el-collapse-item title="账号资料" name="2">
        <template #title>
          <div class="text-foreground text-base font-semibold">账号资料</div>
        </template>
        <Form
          ref="accountFormRef"
          :items="accountFormItems"
          :initial-values="initAccountFormData"
          :show-actions="false"
          label-width="auto"
          :use-grid="true"
          :grid-cols="2"
          :grid-gutter="20"
          :disabled="isView"
        >
          <template #avatar>
            <div>
              <div
                class="hover:border-primary group flex h-[90px] w-[90px] items-center justify-center rounded-[var(--radius)] border-[1px] border-dashed border-[var(--el-border-color-darker)] bg-[var(--el-fill-color-lighter)]"
                :class="{ 'cursor-not-allowed': isView }"
                @click="!isView && (updateAvatarVisible = true)"
              >
                <img
                  v-if="avatarBlobUrl"
                  :src="avatarBlobUrl"
                  class="h-full w-full rounded-[var(--radius)]"
                />
                <Icon
                  v-else
                  name="ep:plus"
                  class="group-hover:text-primary h-8 w-8"
                />
              </div>
              <div class="text-muted-foreground mt-2 text-xs">
                限制图片格式为png, jpg, jpeg，不得超过5MB
              </div>
            </div>
          </template>
          <template #subPositions="{ model }">
            <SubPositions
              ref="subPositionsRef"
              :model="model.subPositions"
              :main-department-id="baseFormData?.departmentId"
            />
          </template>
        </Form>
      </el-collapse-item>
    </el-collapse>
    <!-- 扩展属性 -->
    <ExpandAttribute
      v-if="accountFormData?.extendValues"
      v-model="accountFormData.extendValues"
      :disabled="isView"
    />
    <Dialog
      v-model="updateAvatarVisible"
      title="修改头像"
      icon="mdi:crop-rotate"
      width="800px"
      @confirm="updateAvatarCommit"
      @closed="updateAvatarClose"
    >
      <AvatarCropper
        ref="avatarCropperRef"
        :url="avatarBlobUrl || ''"
      />
    </Dialog>
  </div>
</template>

