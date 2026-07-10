<script setup lang="ts">
import { ref, computed } from 'vue';
import { UdpCheckbox, UdpCheckboxButton, UdpCheckboxGroup } from '@udp/ui';

// 基础多选
const baseOption1 = ref(false);
const baseOption2 = ref(true);

// 禁用状态
const disabledUnchecked = ref(false);
const disabledChecked = ref(true);

// 多选框组
const checkGroup = ref(['选项002', '选中且禁用']);

// 包含全选 - 左侧（未全选状态）
const selectAllOptions1 = ['选项001', '选项002', '选项003'];
const selectedItems1 = ref<string[]>([]);
const isSelectAll1 = computed({
  get: () => selectedItems1.value.length === selectAllOptions1.length,
  set: (val: boolean) => {
    selectedItems1.value = val ? [...selectAllOptions1] : [];
  },
});
const isIndeterminate1 = computed(() => {
  const len = selectedItems1.value.length;
  return len > 0 && len < selectAllOptions1.length;
});

// 包含全选 - 右侧（全选状态）
const selectAllOptions2 = ['选项001', '选项002', '选项003'];
const selectedItems2 = ref([...selectAllOptions2]);
const isSelectAll2 = computed({
  get: () => selectedItems2.value.length === selectAllOptions2.length,
  set: (val: boolean) => {
    selectedItems2.value = val ? [...selectAllOptions2] : [];
  },
});
const isIndeterminate2 = computed(() => {
  const len = selectedItems2.value.length;
  return len > 0 && len < selectAllOptions2.length;
});

// 按钮样式多选 - 不同尺寸
const buttonGroupLarge = ref(['上海']);
const buttonGroupDefault = ref(['上海']);
const buttonGroupSmall = ref(['上海']);
const buttonGroupMini = ref([]);

// 带边框多选 - 多组展示
const borderedGroup1 = ref(['选项002']);
const borderedGroup2 = ref(['选项002']);
const borderedGroup3 = ref(['选项001']);
const borderedGroup4 = ref([]);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Checkbox 多选框
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        在一组备选项中进行多选。
      </p>
    </div>

    <!-- 区块1：基础多选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        基础多选
      </h3>
      <p class="m-0 mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        单独使用可以表示两种状态之间的切换。
      </p>
      <div class="flex gap-5">
        <UdpCheckbox v-model="baseOption1">选项001</UdpCheckbox>
        <UdpCheckbox v-model="baseOption2">选项002</UdpCheckbox>
      </div>
    </div>

    <!-- 区块2：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        禁用状态
      </h3>
      <p class="m-0 mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        多选不可用状态。
      </p>
      <div class="flex gap-5">
        <UdpCheckbox v-model="disabledUnchecked" disabled>选项001</UdpCheckbox>
        <UdpCheckbox v-model="disabledChecked" disabled>选项002</UdpCheckbox>
      </div>
    </div>

    <!-- 区块3：多选框组 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        多选框组
      </h3>
      <p class="m-0 mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        适用于多个勾选框绑定到同一个数组的情景，通过是否勾选来表示这一组选项中选中的项。
      </p>
      <UdpCheckboxGroup v-model="checkGroup">
        <UdpCheckbox value="选项001" label="选项001" />
        <UdpCheckbox value="选项002" label="选项002" />
        <UdpCheckbox value="选项003" label="选项003" />
        <UdpCheckbox value="禁用" label="禁用" disabled />
        <UdpCheckbox value="选中且禁用" label="选中且禁用" disabled />
      </UdpCheckboxGroup>
    </div>

    <!-- 区块4：包含全选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        包含全选
      </h3>
      <p class="m-0 mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        点击全选选中所有选项。
      </p>
      <div class="flex gap-10">
        <!-- 左侧：未全选状态 -->
        <div class="flex flex-col gap-3">
          <UdpCheckbox
            v-model="isSelectAll1"
            :indeterminate="isIndeterminate1"
          >
            全选
          </UdpCheckbox>
          <UdpCheckboxGroup v-model="selectedItems1">
            <UdpCheckbox
              v-for="item in selectAllOptions1"
              :key="item"
              :value="item"
              :label="item"
            />
          </UdpCheckboxGroup>
        </div>
        <!-- 右侧：全选状态 -->
        <div class="flex flex-col gap-3">
          <UdpCheckbox
            v-model="isSelectAll2"
            :indeterminate="isIndeterminate2"
          >
            全选
          </UdpCheckbox>
          <UdpCheckboxGroup v-model="selectedItems2">
            <UdpCheckbox
              v-for="item in selectAllOptions2"
              :key="item"
              :value="item"
              :label="item"
            />
          </UdpCheckboxGroup>
        </div>
      </div>
    </div>

    <!-- 区块5：按钮样式多选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        按钮样式多选
      </h3>
      <p class="m-0 mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        按钮样式的多选组合。
      </p>
      <div class="flex flex-col gap-3">
        <!-- 大尺寸 -->
        <UdpCheckboxGroup v-model="buttonGroupLarge" size="large">
          <UdpCheckboxButton value="上海" label="上海" border />
          <UdpCheckboxButton value="北京" label="北京" border />
          <UdpCheckboxButton value="广州" label="广州" border />
          <UdpCheckboxButton value="深圳" label="深圳" border />
        </UdpCheckboxGroup>
        <!-- 默认尺寸 -->
        <UdpCheckboxGroup v-model="buttonGroupDefault">
          <UdpCheckboxButton value="上海" label="上海" border />
          <UdpCheckboxButton value="北京" label="北京" border />
          <UdpCheckboxButton value="广州" label="广州" border />
          <UdpCheckboxButton value="深圳" label="深圳" border />
        </UdpCheckboxGroup>
        <!-- 小尺寸 - 选中状态 -->
        <UdpCheckboxGroup v-model="buttonGroupSmall" size="small">
          <UdpCheckboxButton value="上海" label="上海" border />
          <UdpCheckboxButton value="北京" label="北京" border />
          <UdpCheckboxButton value="广州" label="广州" border />
          <UdpCheckboxButton value="深圳" label="深圳" border />
        </UdpCheckboxGroup>
        <!-- 小尺寸 - 未选中状态 -->
        <UdpCheckboxGroup v-model="buttonGroupMini" size="small" disabled>
          <UdpCheckboxButton value="上海" label="上海" border />
          <UdpCheckboxButton value="北京" label="北京" border />
          <UdpCheckboxButton value="广州" label="广州" border />
          <UdpCheckboxButton value="深圳" label="深圳" border />
        </UdpCheckboxGroup>
      </div>
    </div>

    <!-- 区块6：带边框多选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-[#2270EF] pl-3">
        带边框多选
      </h3>
      <p class="m-0 mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        一般选项较多、较复杂时使用。
      </p>
      <div class="flex flex-col gap-3">
        <!-- 组1：大尺寸 -->
        <UdpCheckboxGroup v-model="borderedGroup1" size="large">
          <UdpCheckbox value="选项001" label="选项001" border />
          <UdpCheckbox value="选项002" label="选项002" border />
          <UdpCheckbox value="选项003" label="选项003" border />
        </UdpCheckboxGroup>
        <!-- 组2：默认尺寸 -->
        <UdpCheckboxGroup v-model="borderedGroup2">
          <UdpCheckbox value="选项001" label="选项001" border />
          <UdpCheckbox value="选项002" label="选项002" border />
          <UdpCheckbox value="选项003" label="选项003" border />
        </UdpCheckboxGroup>
        <!-- 组3：小尺寸 - 选中状态 -->
        <UdpCheckboxGroup v-model="borderedGroup3" size="small">
          <UdpCheckbox value="选项001" label="选项001" border />
          <UdpCheckbox value="选项002" label="选项002" border />
          <UdpCheckbox value="选项003" label="选项003" border />
        </UdpCheckboxGroup>
        <!-- 组4：小尺寸 - 未选中状态 -->
        <UdpCheckboxGroup v-model="borderedGroup4" size="small" disabled>
          <UdpCheckbox value="选项001" label="选项001" border />
          <UdpCheckbox value="选项002" label="选项002" border />
          <UdpCheckbox value="选项003" label="选项003" border />
        </UdpCheckboxGroup>
      </div>
    </div>
  </div>
</template>
