<script setup lang="ts">
import type { FormItemConfig, SearchItemConfig } from '@udp/component-ui';

import { ref } from 'vue';

import { Form, Search } from '@udp/component-ui';

defineOptions({ name: 'FormDemo' });

// ========== 模块1: 查询条件较少 ==========
const simpleSearchParams = ref({});
const simpleSearchItems: SearchItemConfig[] = [
  {
    prop: 'processInfo',
    label: '流程信息',
    type: 'input',
    placeholder: '请输入流程信息',
    showInCollapsed: true,
  },
  {
    prop: 'processStatus',
    label: '流程状态',
    type: 'select',
    placeholder: '请选择流程状态',
    showInCollapsed: true,
    options: [
      { label: '进行中', value: 'processing' },
      { label: '已完成', value: 'completed' },
      { label: '已取消', value: 'cancelled' },
    ],
  },
];

// ========== 模块1: 查询条件较多 - 默认收起 ==========
const collapsedSearchParams1 = ref({});
const collapsedSearchItems1: SearchItemConfig[] = [
  {
    prop: 'processInfo',
    label: '流程信息',
    type: 'input',
    placeholder: '请输入流程信息',
    showInCollapsed: true,
  },
  {
    prop: 'processStatus',
    label: '流程状态',
    type: 'select',
    placeholder: '请选择流程状态',
    showInCollapsed: true,
    options: [
      { label: '进行中', value: 'processing' },
      { label: '已完成', value: 'completed' },
      { label: '已取消', value: 'cancelled' },
    ],
  },
  {
    prop: 'finishTime',
    label: '办结时间',
    type: 'date',
    placeholder: '请选择办结时间',
    showInCollapsed: true,
  },
  {
    prop: 'approvalStatus',
    label: '审批状态',
    type: 'select',
    placeholder: '请选择审批状态',
    showInCollapsed: true,
    options: [
      { label: '待审批', value: 'pending' },
      { label: '已通过', value: 'approved' },
      { label: '已拒绝', value: 'rejected' },
    ],
  },
  {
    prop: 'applicant',
    label: '申请人',
    type: 'input',
    placeholder: '请输入申请人',
    showInCollapsed: false,
  },
  {
    prop: 'approver',
    label: '审批人',
    type: 'input',
    placeholder: '请输入审批人',
    showInCollapsed: false,
  },
  {
    prop: 'department',
    label: '部门',
    type: 'select',
    placeholder: '请选择部门',
    showInCollapsed: false,
    options: [
      { label: '技术部', value: 'tech' },
      { label: '产品部', value: 'product' },
      { label: '运营部', value: 'operation' },
    ],
  },
  {
    prop: 'priority',
    label: '优先级',
    type: 'select',
    placeholder: '请选择优先级',
    showInCollapsed: false,
    options: [
      { label: '高', value: 'high' },
      { label: '中', value: 'medium' },
      { label: '低', value: 'low' },
    ],
  },
];

// ========== 模块1: 查询条件较多 - 默认展开 ==========
const expandedSearchParams = ref({});
const expandedSearchItems: SearchItemConfig[] = [
  {
    prop: 'processInfo',
    label: '流程信息',
    type: 'input',
    placeholder: '请输入流程信息',
    showInCollapsed: true,
  },
  {
    prop: 'processStatus',
    label: '流程状态',
    type: 'select',
    placeholder: '请选择流程状态',
    showInCollapsed: true,
    options: [
      { label: '进行中', value: 'processing' },
      { label: '已完成', value: 'completed' },
      { label: '已取消', value: 'cancelled' },
    ],
  },
  {
    prop: 'finishTime',
    label: '办结时间',
    type: 'date',
    placeholder: '请选择办结时间',
    showInCollapsed: true,
  },
  {
    prop: 'approvalStatus',
    label: '审批状态',
    type: 'select',
    placeholder: '请选择审批状态',
    showInCollapsed: true,
    options: [
      { label: '待审批', value: 'pending' },
      { label: '已通过', value: 'approved' },
      { label: '已拒绝', value: 'rejected' },
    ],
  },
  {
    prop: 'applicant',
    label: '申请人',
    type: 'input',
    placeholder: '请输入申请人',
    showInCollapsed: false,
  },
  {
    prop: 'approver',
    label: '审批人',
    type: 'input',
    placeholder: '请输入审批人',
    showInCollapsed: false,
  },
  {
    prop: 'department',
    label: '部门',
    type: 'select',
    placeholder: '请选择部门',
    showInCollapsed: false,
    options: [
      { label: '技术部', value: 'tech' },
      { label: '产品部', value: 'product' },
      { label: '运营部', value: 'operation' },
    ],
  },
  {
    prop: 'priority',
    label: '优先级',
    type: 'select',
    placeholder: '请选择优先级',
    showInCollapsed: false,
    options: [
      { label: '高', value: 'high' },
      { label: '中', value: 'medium' },
      { label: '低', value: 'low' },
    ],
  },
];

// ========== 模块2: 对齐方式 - 左对齐 ==========
const leftAlignFormValue = ref({});
const leftAlignFormItems: FormItemConfig[] = [
  {
    prop: 'processInfo',
    label: '流程信息',
    type: 'input',
    placeholder: '请输入',
  },
  {
    prop: 'processStatus',
    label: '流程状态',
    type: 'select',
    placeholder: '请选择',
    options: [
      { label: '进行中', value: 'processing' },
      { label: '已完成', value: 'completed' },
    ],
  },
  {
    prop: 'time',
    label: '时间',
    type: 'date',
    placeholder: '请选择',
  },
  {
    prop: 'approver',
    label: '审批人',
    type: 'input',
    placeholder: '请输入',
  },
];

// ========== 模块2: 对齐方式 - 右对齐 ==========
const rightAlignFormValue = ref({});
const rightAlignFormItems: FormItemConfig[] = [
  {
    prop: 'processInfo',
    label: '流程信息',
    type: 'input',
    placeholder: '请输入',
  },
  {
    prop: 'processStatus',
    label: '流程状态',
    type: 'select',
    placeholder: '请选择',
    options: [
      { label: '进行中', value: 'processing' },
      { label: '已完成', value: 'completed' },
    ],
  },
  {
    prop: 'time',
    label: '时间',
    type: 'date',
    placeholder: '请选择',
  },
  {
    prop: 'approver',
    label: '审批人',
    type: 'input',
    placeholder: '请输入',
  },
];

// ========== 模块2: 对齐方式 - 顶对齐 ==========
const topAlignFormValue = ref({});
const topAlignFormItems: FormItemConfig[] = [
  {
    prop: 'processInfo',
    label: '流程信息',
    type: 'input',
    placeholder: '请输入',
  },
  {
    prop: 'processStatus',
    label: '流程状态',
    type: 'select',
    placeholder: '请选择',
    options: [
      { label: '进行中', value: 'processing' },
      { label: '已完成', value: 'completed' },
    ],
  },
  {
    prop: 'time',
    label: '时间',
    type: 'date',
    placeholder: '请选择',
  },
  {
    prop: 'approver',
    label: '审批人',
    type: 'input',
    placeholder: '请输入',
  },
];

// 搜索处理
function handleSimpleSearch(params: any) {
  console.log('简单表单搜索:', params);
}

function handleCollapsedSearch1(params: any) {
  console.log('默认收起表单搜索:', params);
}

function handleExpandedSearch(params: any) {
  console.log('默认展开表单搜索:', params);
}

// 表单提交处理
function handleFormSubmit(values: any) {
  console.log('表单提交:', values);
}

// 重置处理
function handleReset(params: any) {
  console.log('重置表单:', params);
}
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-6">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Form 表单
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        由输入框、选择器、单选框、多选框等控件组成，用以收集、校验、提交数据。
      </p>
    </div>

    <!-- 模块1: 翼构常规表单样式 -->
    <div class="mb-4 rounded-[var(--radius)] bg-background p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        翼构常规表单样式
      </h3>

      <!-- 查询条件较少 -->
      <div class="mb-8">
        <p class="mb-3 text-sm text-[#666]">
          查询条件较少时，查询重置按钮跟随查询条件展示
        </p>
        <Search
          v-model="simpleSearchParams"
          :items="simpleSearchItems"
          :show-collapse="false"
          :grid-cols="4"
          @search="handleSimpleSearch"
          @reset="handleReset"
        />
      </div>

      <!-- 查询条件较多 - 默认收起 -->
      <div class="mb-8">
        <p class="mb-3 text-sm text-[#666]">
          查询条件较多时，设定一行展示4列，默认只展示一行，点击展开按钮展示所有查询条件
        </p>
        <Search
          v-model="collapsedSearchParams1"
          :items="collapsedSearchItems1"
          :show-collapse="true"
          :default-collapsed="true"
          :grid-cols="4"
          @search="handleCollapsedSearch1"
          @reset="handleReset"
        />
      </div>

      <!-- 查询条件较多 - 默认展开 -->
      <div>
        <p class="mb-3 text-sm text-[#666]">查询条件较多时，展开状态</p>
        <Search
          v-model="expandedSearchParams"
          :items="expandedSearchItems"
          :show-collapse="true"
          :default-collapsed="false"
          :grid-cols="4"
          @search="handleExpandedSearch"
          @reset="handleReset"
        />
      </div>
    </div>

    <!-- 模块2: 对齐方式 -->
    <div class="mb-4 rounded-[var(--radius)] bg-background p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        对齐方式
      </h3>
      <p class="mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        根据具体目标和制约因素，选择最佳的标签对齐方式，翼构选用的为常规左对齐方式。
      </p>

      <div class="flex flex-wrap gap-8">
        <!-- 左对齐 -->
        <div>
          <p class="mb-3 text-sm text-[#666]">左对齐</p>
          <Form
            v-model="leftAlignFormValue"
            :items="leftAlignFormItems"
            :show-actions="false"
            :form-props="{ labelPosition: 'left', labelWidth: '80px' }"
            @submit="handleFormSubmit"
          />
        </div>

        <!-- 右对齐 -->
        <div>
          <p class="mb-3 text-sm text-[#666]">右对齐</p>
          <Form
            v-model="rightAlignFormValue"
            :items="rightAlignFormItems"
            :show-actions="false"
            :form-props="{ labelPosition: 'right', labelWidth: '80px' }"
            @submit="handleFormSubmit"
          />
        </div>

        <!-- 顶对齐 -->
        <div>
          <p class="mb-3 text-sm text-[#666]">顶对齐</p>
          <Form
            v-model="topAlignFormValue"
            :items="topAlignFormItems"
            :show-actions="false"
            :form-props="{ labelPosition: 'top', labelWidth: '80px' }"
            @submit="handleFormSubmit"
          />
        </div>
      </div>
    </div>
  </div>
</template>
