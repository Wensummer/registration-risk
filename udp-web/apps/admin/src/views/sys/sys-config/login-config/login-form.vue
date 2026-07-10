<script lang="ts" setup>
import { onMounted, ref, computed } from 'vue';

import { useDebounceFn } from '@vueuse/core';
import { ElMessage } from 'element-plus';

import { list, saveBatch } from '#/api/sys-config';
import { validatePassword } from '#/api/account';
import { encryptPassword } from '#/utils';

/**
 * OrderItem
 */
export interface OrderItem {
  asc?: boolean;
  column?: string;
  [property: string]: any;
}

/**
 * SysPasswordConfig，SysPasswordConfig
 */
export interface SysPasswordConfig {
  /**
   * 查询条件
   */
  configType?: string;
  /**
   * 配置键值
   */
  configKey?: string;
  /**
   * ConfigName
   */
  configName?: string;
  /**
   * 开启状态 0 未启用 1 启用
   */
  configStatus?: number;
  /**
   * 配置value
   */
  configValue?: string | number | string[];
  /**
   * 创建时间
   */
  crateTime?: string;
  /**
   * 创建者ID
   */
  createUser?: string;
  /**
   * 0:未删除 1:删除
   */
  delFlag?: number;

  /**
   * 更新日期
   */
  updateUser?: string;
  /**
   * 更新者ID
   */
  updaterId?: string;
  [property: string]: any;
}

/**
 * PageOfSysPasswordConfig
 */
export interface PageOfSysPasswordConfig {
  countId?: string;
  current?: number;
  maxLimit?: number;
  optimizeCountSql?: boolean;
  optimizeJoinOfCountSql?: boolean;
  orders?: OrderItem[];
  pages?: number;
  records?: SysPasswordConfig[];
  searchCount?: boolean;
  size?: number;
  total?: number;
  [property: string]: any;
}

export interface PwdConfigResponseType {
  code?: number;
  data?: PageOfSysPasswordConfig;
  msg?: string;
  requestId?: string;
  success?: boolean;
  [property: string]: any;
}

const emit = defineEmits<(e: 'loading-change', val: boolean) => void>();

const data = ref<SysPasswordConfig[]>([]);
const loading = ref(false);

const loginModelOptions = [
  { label: '账号登录', value: 'account' },
  { label: '手机号登录', value: 'mobile' }
]

// 初始密码校验错误信息
const initPasswordError = ref('');

/**
 * 校验初始密码
 */
const handleValidateInitPassword = async (value: string) => {
  // 前端必填校验
  if (!value || value.trim() === '') {
    initPasswordError.value = '账号初始化密码为必填项';
    return;
  }

  // 后端密码强度校验
  try {
    const res = await validatePassword(encryptPassword(value));
    if (res && (res as string[]).length > 0) {
      initPasswordError.value = (res as string[]).join(';');
    } else {
      initPasswordError.value = '';
    }
  } catch (error) {
    console.error('密码校验失败:', error);
  }
};

const defaultLoginModelOptions = computed(() => {
  const loginModelValue = data.value.find(item => item.configKey === 'loginMode')?.configValue as string[]
  if (loginModelValue && loginModelValue.length > 1) {
    return loginModelOptions;
  } else if(loginModelValue && loginModelValue.length === 1) {
    return loginModelOptions.filter(item => item.value === loginModelValue[0]);
  }
  return []
})

const onLoginModelChange = (value: string[]) => {
  const defaultLoginMode = data.value.find(item => item.configKey === 'defaultLoginMode')
  if (value?.length === 1 && defaultLoginMode) {
    defaultLoginMode!.configValue = value[0];
  }
}

const queryList = async () => {
  loading.value = true;
  try {
    const res = await list({ configType: 'login' })
    loading.value = false;
    if (res) {
      data.value = (res as unknown as SysPasswordConfig[]) || [];
      data.value.sort((a, b) => a.configOrder - b.configOrder);
      data.value = data.value.map((item) => {
        if (item.configKey === 'loginMode') {
          item.configValue = (item.configValue as string)?.split(',') || ['account', 'mobile'];
        } else if (item.configKey !== 'initPassword' && item.configKey !== 'defaultLoginMode') {
          item.configValue = Number(item.configValue);
        }
        return item;
      });
    } else {
      ElMessage.error(res.msg || '登录配置列表获取失败');
    }
  } catch (error) {
    console.error(error);
    loading.value = false;
    ElMessage.error(error || '登录配置列表收获失败');
  }
};

// 点击编辑保存
const handleSave = useDebounceFn(() => {
  // 检查初始密码校验是否有错误
  if (initPasswordError.value) {
    ElMessage.error('初始密码不符合要求，请修改后再保存');
    emit('loading-change', false);
    return;
  }

  let vaild = true;
  data.value.forEach((item) => {
    if (item.configKey === 'loginMode') {
      item.configValue = (item.configValue as string[])?.join(',') || 'account,mobile';
    }
    // 初始密码：开关打开时必填
    if (item.configKey === 'initPassword') {
      if (item.configStatus === 1 && (item.configValue === null || item.configValue === '' || item.configValue === undefined)) {
        ElMessage.error('账号初始化密码为必填项，请输入');
        vaild = false;
      }
    }
    // 其他配置项（排除特殊项）
    else if (
      item.configKey !== 'linkEncrypt' &&
      item.configKey !== 'captchaType' &&
      item.configKey !== 'loginMethod' &&
      (item.configValue === null || item.configValue === '' || item.configValue === undefined)
    ) {
      ElMessage.error('请检查必填项');
      vaild = false;
    }
  });
  if (!vaild) {
    emit('loading-change', false);
    return;
  }

  emit('loading-change', true);
  saveBatch(data.value as unknown as [])
    .then((res) => {
      if (res) {
        ElMessage.success('修改配置成功');
        initPasswordError.value = ''; // 保存成功后清空错误信息
        queryList();
      }
    })
    .finally(() => {
      emit('loading-change', false);
    });
}, 500);

onMounted(() => {
  queryList();
});
defineExpose({
  queryList,
});
</script>

<template>
  <div id="outbox" class="pl-10px w-full">
    <ElRow id="theBox" v-loading="loading" :gutter="20">
      <ElCol
        v-for="item in data"
        :key="item.id"
        :span="8"
        class="h-168px mb-20px p-4"
      >
        <div class="mb-2 text-sm">{{ item.configName }}</div>
        <div class="flex w-full items-center justify-start pr-8">
          <el-switch
            v-if="item.configKey !== 'loginMethod' && item.configKey !== 'loginMode' && item.configKey !== 'defaultLoginMode'"
            class="mr-[30px]"
            :active-value="1"
            :inactive-value="0"
            v-model="item.configStatus"
          />

          <!-- 账号初始化密码 - 文本输入框 -->
          <template v-if="item.configKey === 'initPassword'">
            <span class="mr-[15px] text-xs">{{ item.configKeyName }}</span>
            <div class="flex flex-col flex-1">
              <el-input
                v-model.trim="item.configValue"
                placeholder="请输入"
                clearable
                :maxlength="100"
                :disabled="item.configStatus === 0"
                @blur="handleValidateInitPassword(item.configValue as string)"
              />
              <div
                v-if="initPasswordError"
                class="error"
              >
                {{ initPasswordError }}
              </div>
            </div>
          </template>

          <!-- 登录方式 -->
          <template v-else-if="item.configKey == 'loginMethod'">
            <el-radio-group v-model="item.configValue">
              <el-radio :label="0" border>同时登录</el-radio>
              <el-radio :label="1" border>单一登录</el-radio>
            </el-radio-group>
          </template>

          <!-- 登录模式 -->
          <template v-else-if="item.configKey == 'loginMode'">
            <el-checkbox-group v-model="item.configValue" :min="1" @change="onLoginModelChange">
              <el-checkbox
                v-for="item in loginModelOptions"
                :key="item.value"
                :value="item.value"
                border
              >{{ item.label }}</el-checkbox>
            </el-checkbox-group>
          </template>

          <!-- 默认登录模式 -->
          <template v-else-if="item.configKey === 'defaultLoginMode'">
            <el-radio-group v-model="item.configValue">
              <el-radio
                v-for="item in defaultLoginModelOptions"
                :key="item.value"
                :value="item.value"
                border
              >{{ item.label }}</el-radio>
            </el-radio-group>
          </template>

          <!-- 数字输入框配置项 -->
          <template v-else-if="
            item.configKey !== 'linkEncrypt' &&
            item.configKey !== 'captchaType'
          ">
            <span class="mr-[15px] text-xs">
              {{ item.configKeyName }}
            </span>
            <el-input-number
              v-model="item.configValue"
              placeholder="请输入"
              clearable
              class="!w-200px !inline-block"
              :min="0"
              :max="10000"
              :disabled="item.configStatus === 0"
            />
            <span
              class="error"
              :style="{ display: (item.configValue === null || item.configValue === '' || item.configValue === undefined) ? 'inline' : 'none' }"
            >请输入配置值</span>
          </template>
        </div>
      </ElCol>
    </ElRow>
    <div class="flex items-center">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error {
  padding-left: 5px;
  font-size: 12px;
  color: red;
}
</style>
