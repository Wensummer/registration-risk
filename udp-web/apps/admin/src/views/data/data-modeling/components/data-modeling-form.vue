<script setup lang="ts">
import type { DataModeling } from '#/api/data-modeling/types';

import { computed, onMounted, ref } from 'vue';

import { ElMessage } from 'element-plus';

// 定义表单验证规则
import {
  createDataModeling,
  getDataModelingById,
  updateDataModeling,
} from '#/api/data-modeling';

import DataModelingFormOne from './data-modeling-form-one.vue';
import DataModelingFormTwo from './data-modeling-form-two.vue';

const props = defineProps({
  editData: {
    type: Object,
    default: () => {},
  },
});

const emit = defineEmits(['close']);

const formData = ref<DataModeling>({
  modelName: '',
  tableName: '',
  linkId: '',
  linkName: '',
  description: '',
  linkType: 2,
  columns: [],
  sort: 1,
  linkDeleted: 0,
});

const formOneRef = ref();
const formTwoRef = ref();

const activeTab = ref('1');

// 计算是否为只读模式（linkDeleted !== 0 时置为只读）
const isReadonly = computed(() => formData.value.linkDeleted !== 0);

const toggleTab = async (tab: string) => {
  if (activeTab.value === tab) {
    return;
  }
  if (tab === '2') {
    const data = await formOneRef.value?.handleSubmit();
    if (data) {
      Object.assign(formData.value, data);
      activeTab.value = tab;
    }
  } else {
    activeTab.value = tab;
  }
};

const handleSubmit = async () => {
  try {
    const data = await formTwoRef.value.handleSubmit();
    if (data) {
      await (props.editData?.id
        ? updateDataModeling(data)
        : createDataModeling(data));
      ElMessage.success(`${props.editData?.id ? '编辑' : '新增'}成功`);
      emit('close', true);
    }
  } catch (error) {
    console.log('error:', error);
  }
};

function initForm() {
  console.log('详情：：：：', props.editData);
  if (props.editData?.id) {
    getDataModelingById(props.editData?.id).then((res) => {
      Object.assign(formData.value, res);
    });
  }
}

const handleCancel = () => {
  emit('close');
};

onMounted(() => {
  initForm();
});

defineExpose({
  handleSubmit,
});
</script>
<template>
  <div class="flex h-full w-full flex-col overflow-hidden">
    <div class="mb-8 flex w-full items-center gap-6">
      <div class="flex cursor-pointer items-center" @click="toggleTab('1')">
        <div
          class="mr-2 h-[36px] w-[36px] rounded-full bg-gray-300 text-center leading-[36px]"
          :class="{ 'bg-primary-500 text-white': activeTab === '1' }"
        >
          1
        </div>
        <div
          class="text-small"
          :class="{ 'text-primary-500': activeTab === '1' }"
        >
          基本信息
        </div>
      </div>
      <div class="h-[1px] w-1/3 bg-gray-300"></div>
      <div class="flex cursor-pointer items-center" @click="toggleTab('2')">
        <div
          class="text-font-bold mr-2 h-[36px] w-[36px] rounded-full bg-gray-300 text-center leading-[36px]"
          :class="{ 'bg-primary-500 text-white': activeTab === '2' }"
        >
          2
        </div>
        <div
          class="text-small"
          :class="{ 'text-primary-500': activeTab === '2' }"
        >
          模型详情
        </div>
      </div>
    </div>
    <div class="w-full flex-1 overflow-hidden">
      <DataModelingFormOne
        v-show="activeTab === '1'"
        ref="formOneRef"
        :edit-data="formData"
        :readonly="isReadonly"
      />
      <DataModelingFormTwo
        v-show="activeTab === '2'"
        ref="formTwoRef"
        :edit-data="formData"
        :readonly="isReadonly"
      />
    </div>
    <div class="flex w-full items-center justify-end border-t pt-4">
      <el-button @click="handleCancel">取消</el-button>
      <el-button
        v-show="activeTab === '1'"
        type="primary"
        @click="toggleTab('2')"
      >
        下一步
      </el-button>
      <el-button
        v-show="activeTab === '2'"
        type="primary"
        plain
        @click="toggleTab('1')"
      >
        上一步
      </el-button>
      <el-button
        v-show="activeTab === '2' && formData.linkDeleted === 0"
        type="primary"
        @click="handleSubmit"
      >
        确定
      </el-button>
    </div>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-table__cell .el-form-item) {
  margin-bottom: 0;
}
</style>
