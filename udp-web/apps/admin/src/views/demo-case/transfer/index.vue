<script setup lang="ts">
import { ref } from 'vue';

const generateData = () => {
  const data = [];
  for (let i = 1; i <= 15; i++) {
    data.push({
      key: i,
      label: `选项 ${i}`,
      disabled: i % 4 === 0,
    });
  }
  return data;
};

const data = ref(generateData());
const value1 = ref([]);
const value2 = ref([]);
const value3 = ref([]);
const value4 = ref([]);

const filterMethod = (query: string, item: any) => {
  return item.label.includes(query);
};

const data2 = ref([
  {
    key: 1,
    label: '选项1',
    disabled: false,
  },
  {
    key: 2,
    label: '选项2',
    disabled: false,
  },
  {
    key: 3,
    label: '选项3',
    disabled: false,
  },
  {
    key: 4,
    label: '选项4',
    disabled: true,
  },
  {
    key: 5,
    label: '选项5',
    disabled: false,
  },
]);

const data3 = ref([
  {
    key: 1,
    label: '选项1',
  },
  {
    key: 2,
    label: '选项2',
  },
  {
    key: 3,
    label: '选项3',
  },
  {
    key: 4,
    label: '选项4',
  },
  {
    key: 5,
    label: '选项5',
  },
]);

const value5 = ref([1, 4]);

const renderFunc = (h: any, option: any) => {
  return h('span', null, option.label);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Transfer 穿梭框 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        双栏穿梭选择框，用于管理多选数据
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Transfer 的数据通过 data 属性传入。数据需要是一个对象数组，每个对象有以下属性：key 为数据的唯一标识，label 为显示文本，disabled 表示是否禁用。</p>
      <UdpTransfer v-model="value1" :data="data" />
    </div>

    <!-- 区域2：可搜索 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可搜索
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">设置 filterable 为 true 即可开启搜索模式。</p>
      <UdpTransfer
        v-model="value2"
        :data="data"
        filterable
        :filter-method="filterMethod"
        filter-placeholder="请输入搜索内容"
      />
    </div>

    <!-- 区域3：可自定义 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可自定义
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以对列表标题文案、按钮文案、数据项的渲染函数、列表底部的文案等进行自定义。</p>
      <UdpTransfer
        v-model="value3"
        :data="data"
        :titles="['Source', 'Target']"
        :button-texts="['到左边', '到右边']"
        :render-content="renderFunc"
        :props="{
          key: 'key',
          label: 'label',
          disabled: 'disabled',
        }"
      />
    </div>

    <!-- 区域4：数据项属性别名 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        数据项属性别名
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">默认情况下，Transfer 仅识别数据项中的 key、label 和 disabled 字段。如果你的数据项与这三个字段名不同，可以使用 props 属性来指定它们的别名。</p>
      <UdpTransfer
        v-model="value4"
        :data="data2"
        :props="{
          key: 'key',
          label: 'label',
          disabled: 'disabled',
        }"
      />
    </div>

    <!-- 区域5：穿梭框 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        穿梭框
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 Transfer 组件，可以方便地在两个列表之间传递数据。</p>
      <UdpTransfer
        v-model="value5"
        :data="data3"
        :props="{
          key: 'key',
          label: 'label',
        }"
      />
    </div>

    <!-- 区域6：限制数量 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        限制数量
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 left-default-checked 和 right-default-checked 属性来设置默认选中项。</p>
      <UdpTransfer
        v-model="value1"
        :data="data"
        :left-default-checked="[1, 2, 3]"
        :right-default-checked="[1]"
      />
    </div>

    <!-- 区域7：按钮位置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        按钮位置
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 target-order 属性来设置目标列表的排序方式。</p>
      <UdpTransfer
        v-model="value2"
        :data="data"
        target-order="original"
      />
    </div>

    <!-- 区域8：自定义样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以使用 class 和 style 属性来自定义穿梭框的样式。</p>
      <UdpTransfer
        v-model="value3"
        :data="data"
        class="custom-transfer"
      />
    </div>
  </div>
</template>

<style scoped>
:deep(.custom-transfer .el-transfer-panel) {
  border-radius: 8px;
}
</style>
