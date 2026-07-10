<script lang="ts" setup>
import { onMounted, ref } from 'vue';

import { useDebounceFn } from '@vueuse/core';
import { ElMessage } from 'element-plus';

import { list, saveBatch } from '#/api/sys-config';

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
  configValue?: string | number;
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
const queryList = () => {
  loading.value = true;
  list({ configType: 'password' })
    .then((res) => {
      loading.value = false;
      if (res) {
        data.value = (res as unknown as SysPasswordConfig[]) || [];
        data.value.sort((a, b) => a.id - b.id);
        data.value = data.value.map((item) => {
          if (
            item.configKey == 'password.length.min' ||
            item.configKey == 'password.length.max'
          ) {
            item.configValue = Number(item.configValue);
          }
          return item;
        });
      } else {
        ElMessage.error(res.msg || '密码配置列表获取失败');
      }
    })
    .catch((error) => {
      loading.value = false;
      ElMessage.error(error || '密码配置列表收获失败');
    });
};

// 点击编辑保存
const handleSave = useDebounceFn(() => {
  let vaild = true;
  data.value.forEach((item) => {
    if (
      (item.configKey === 'password.contains.commonVocabulary' ||
        item.configKey === 'password.contains.specialSymbols' ||
        item.configKey === 'password.length.min' ||
        item.configKey === 'password.length.max') &&
      (item.configValue === null || item.configValue == '')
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
            class="mr-[30px]"
            :active-value="1"
            :inactive-value="0"
            v-model="item.configStatus"
          />
          <span
            v-if="
              item.configKey === 'password.contains.commonVocabulary' ||
              item.configKey === 'password.contains.specialSymbols' ||
              item.configKey === 'password.length.min' ||
              item.configKey === 'password.length.max'
            "
            class="mr-[15px] text-xs"
            >{{ item.configKeyName }}</span>
          <el-input
            v-if="
              item.configKey === 'password.contains.commonVocabulary' ||
              item.configKey === 'password.contains.specialSymbols'
            "
            v-model.trim="item.configValue"
            placeholder="请输入"
            clearable
            class="!flex-1"
            :maxlength="100"
            :disabled="item.configStatus === 0"
          />
          <el-input-number
            v-else-if="
              item.configKey === 'password.length.min' ||
              item.configKey === 'password.length.max'
            "
            v-model="item.configValue"
            placeholder="请输入"
            clearable
            class="!w-200px !inline-block"
            :min="0"
            :max="10000"
            :disabled="item.configStatus === 0"
          />
          <span
            v-if="
              item.configKey === 'password.contains.commonVocabulary' ||
              item.configKey === 'password.contains.specialSymbols' ||
              item.configKey === 'password.length.min' ||
              item.configKey === 'password.length.max'
            "
            class="error"
            :style="{ display: !item.configValue ? 'inline' : 'none' }"
            >请输入配置值</span>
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
