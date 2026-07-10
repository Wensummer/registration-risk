<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { Dialog } from '@udp/component-ui';
import { ElMessage } from 'element-plus';
import {Loading, Lock} from '@element-plus/icons-vue';

import { getSwitchableAccounts, switchAccount } from '#/api/login';
import { useAccessStore, useUserStore } from '@udp/stores';
import {encryptPassword} from "#/utils";

interface Props {
  open: boolean;
}

interface Emits {
  (e: 'update:open', value: boolean): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const userStore = useUserStore();
const accessStore = useAccessStore();

// 弹窗显示状态
const dialogVisible = ref(false);

// 可切换账号列表
const switchableAccounts = ref<any[]>([]);
const switchLoading = ref(false);
const selectedAccount = ref<any>(null);
const switchPassword = ref('');

// 手机号登录表单验证规则
const mobileLoginRules = {
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
  ],
};

// 当前租户ID
const currentTenantId = computed(() => userStore.accountInfo?.tenantId);

// 加载可切换账号列表
async function loadSwitchableAccounts() {
  try {
    switchLoading.value = true;
    const res = await getSwitchableAccounts();
    // 过滤掉当前账号
    switchableAccounts.value = res.filter(
      (acc: any) => acc.id !== userStore.accountInfo?.id,
    );
    // 默认选中第一个状态正常的账号
    if (res && res.length > 0) {
      selectedAccount.value = res.find((acc: any) => acc.status === 1) || res[0];
    }
  } catch (error) {
    console.error('获取可切换账号失败:', error);
    ElMessage.error('获取可切换账号失败');
  } finally {
    switchLoading.value = false;
  }
}

// 点击账号进行切换
function handleSelectAccount(account: any) {
  if (account.status !== 1) {
    ElMessage.warning('该账号已被禁用');
    return;
  }
  selectedAccount.value = account;
}

// 确认切换账号
async function handleAccountSwitch() {
  if (!selectedAccount.value) {
    ElMessage.warning('请选择要切换的账号');
    return;
  }

  const isCrossTenant = selectedAccount.value.tenantId !== currentTenantId.value;
  if (isCrossTenant && !switchPassword.value) {
    ElMessage.error('请输入密码');
    return;
  }

  try {
    switchLoading.value = true;
    const params: any = {
      targetAccountId: selectedAccount.value.id,
    };
    if (isCrossTenant) {
      params.password = encryptPassword(switchPassword.value);
    }

    const token = await switchAccount(params);

    // 更新 token
    accessStore.setAccessToken(token);

    ElMessage.success('账号切换成功，正在刷新页面...');

    // 延迟刷新页面以显示成功消息
    setTimeout(() => {
      window.location.reload();
    }, 500);
  } catch (error: any) {
    console.error('账号切换失败:', error);
  } finally {
    switchLoading.value = false;
  }
}

// 关闭弹窗
function handleClose() {
  dialogVisible.value = false;
  selectedAccount.value = null;
  switchPassword.value = '';
  emit('update:open', false);
}

// 监听外部 open prop 变化，同步到内部状态
watch(
  () => props.open,
  (val) => {
    dialogVisible.value = val;
    if (val) {
      loadSwitchableAccounts();
    }
  },
  { immediate: true },
);

// 监听内部状态变化，同步到外部
watch(dialogVisible, (val) => {
  if (!val) {
    emit('update:open', false);
  }
});
</script>

<template>
  <Dialog
    v-model="dialogVisible"
    title="切换账号"
    width="600px"
    @close="handleClose"
  >
    <div class="min-h-[200px]">
      <el-empty
        v-if="!switchLoading && switchableAccounts.length === 0"
        description="暂无可切换的账号"
      />
      <div v-else>
        <!-- 账号列表 -->
        <div class="max-h-[400px] overflow-y-auto mb-4">
          <div
            v-for="account in switchableAccounts"
            :key="account.id"
            class="p-3 px-4 mb-3 border rounded-xl cursor-pointer transition-all duration-200 border-primary-300 hover:bg-primary-50"
            :class="{
              'bg-primary-100 hover:bg-primary-100': account.status === 1 && selectedAccount?.id === account.id,
              'opacity-60 cursor-not-allowed bg-gray-50 hover:border-gray-200 hover:bg-gray-50': account.status !== 1
            }"
            @click="handleSelectAccount(account)"
          >
            <div class="flex justify-between items-center mb-1">
              <span class="font-medium text-base text-foreground">{{ account.nickname || account.loginCode }}</span>
              <el-tag v-if="account.status === 1" type="success" size="small">正常</el-tag>
              <el-tag v-else type="danger" size="small">禁用</el-tag>
            </div>
            <div class="text-xs text-[#999999]">
              {{ account.tenantName }}
              <el-divider direction="vertical" />
              账号：{{ account.loginCode }}
            </div>
            <div
              v-if="account.tenantId !== currentTenantId"
              class="text-xs text-primary mt-1"
            >
              需要验证密码
            </div>
          </div>
        </div>

        <!-- 已选账号信息和密码输入 -->
        <div v-if="selectedAccount" class="border-t pt-4">

          <!-- 跨租户需要输入密码 -->
          <div v-if="selectedAccount.tenantId !== currentTenantId" class="mb-4">
            <el-form
              ref="mobileLoginFormRef"
              :model="{ password: switchPassword }"
              :rules="mobileLoginRules"
              class="login-form"
            >
              <el-form-item prop="password">
                <el-input
                  v-model="switchPassword"
                  ref="mobilePasswordRef"
                  type="password"
                  placeholder="请输入当前账号密码"
                  :prefix-icon="Lock"
                  show-password
                  clearable
                  @keyup.enter="handleAccountSwitch"
                />
              </el-form-item>
            </el-form>
          </div>

          <div v-else class="text-sm text-gray-500 mt-2">
            同租户切换，无需密码验证
          </div>
        </div>
      </div>
      <div v-if="switchLoading" class="flex justify-center items-center min-h-[200px]">
        <el-icon class="is-loading" :size="24"><Loading /></el-icon>
      </div>
    </div>
    <!-- 覆盖默认按钮 -->
    <template #footer>
      <!-- 操作按钮 -->
      <div class="mt-6 flex justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          :loading="switchLoading"
          @click="handleAccountSwitch"
        >
          确认切换
        </el-button>
      </div>
    </template>
  </Dialog>
</template>
