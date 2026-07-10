<script setup lang="ts">
import { ref } from 'vue';
import { UdpSelect, UdpOption } from '@udp/ui';

// 基础用法
const value = ref('');

// 禁用选项
const value2 = ref('');

// 可清空
const value3 = ref('');

// 基础多选
const value4 = ref([]);

// 禁用多选
const value5 = ref([]);

// 限制多选数量
const value6 = ref([]);

// 尺寸
const value7 = ref('');
const value8 = ref('');
const value9 = ref('');

// 选项分组
const value10 = ref('');

// 可搜索
const value11 = ref('');

// 远程搜索
const value12 = ref([]);
const loading = ref(false);
const remoteOptions = ref([]);
const remoteMethod = (query: string) => {
  if (query) {
    loading.value = true;
    setTimeout(() => {
      loading.value = false;
      remoteOptions.value = [
        { value: 'javascript', label: 'JavaScript' },
        { value: 'typescript', label: 'TypeScript' },
        { value: 'vue', label: 'Vue.js' },
        { value: 'react', label: 'React' },
        { value: 'angular', label: 'Angular' },
      ].filter(item => item.label.toLowerCase().includes(query.toLowerCase()));
    }, 500);
  } else {
    remoteOptions.value = [];
  }
};

// 创建条目
const options = ref([
  { value: 'option1', label: '选项一' },
  { value: 'option2', label: '选项二' },
  { value: 'option3', label: '选项三' },
  { value: 'option4', label: '选项四' },
  { value: 'option5', label: '选项五' },
]);

const disabledOptions = ref([
  { value: 'option1', label: '选项一' },
  { value: 'option2', label: '选项二', disabled: true },
  { value: 'option3', label: '选项三' },
  { value: 'option4', label: '选项四', disabled: true },
  { value: 'option5', label: '选项五' },
]);

const groupOptions = ref([
  {
    label: '热门城市',
    options: [
      { value: 'shanghai', label: '上海' },
      { value: 'beijing', label: '北京' },
    ],
  },
  {
    label: '城市名',
    options: [
      { value: 'chengdu', label: '成都' },
      { value: 'shenzhen', label: '深圳' },
      { value: 'guangzhou', label: '广州' },
      { value: 'tianjin', label: '天津' },
    ],
  },
]);

const filterOptions = ref([
  { value: 'option1', label: '选项一' },
  { value: 'option2', label: '选项二' },
  { value: 'option3', label: '选项三' },
  { value: 'option4', label: '选项四' },
  { value: 'option5', label: '选项五' },
]);

// 带边框
const value13 = ref('');

// 自定义模板
const value14 = ref('');
const cities = ref([
  { value: 'beijing', label: '北京', code: 'BJ' },
  { value: 'shanghai', label: '上海', code: 'SH' },
  { value: 'guangzhou', label: '广州', code: 'GZ' },
  { value: 'shenzhen', label: '深圳', code: 'SZ' },
]);

// 隐藏多选文本
const value15 = ref(['选项1', '选项3', '选项5']);

// 远程搜索多选
const value16 = ref([]);
const states = ref([
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida',
  'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
  'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska',
  'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota',
  'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee',
  'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
]);
const loading2 = ref(false);
const statesOptions = ref([]);
const remoteMethod2 = (query: string) => {
  if (query) {
    loading2.value = true;
    setTimeout(() => {
      loading2.value = false;
      statesOptions.value = states.value.map(item => ({ value: item, label: item }))
        .filter(item => item.label.toLowerCase().includes(query.toLowerCase()));
    }, 500);
  } else {
    statesOptions.value = [];
  }
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Select 选择器 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        当选项过多时，使用下拉菜单展示并选择内容
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        基础的 select 用法，选项通过 options 配置
      </p>
      <UdpSelect class="max-w-[220px]" v-model="value" placeholder="请选择">
        <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </UdpSelect>
    </div>

    <!-- 区域2：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        选择器禁用或选项禁用
      </p>
      <div class="flex gap-4 flex-wrap">
        <UdpSelect class="max-w-[220px]" v-model="value2" placeholder="请选择">
          <UdpOption v-for="item in disabledOptions" :key="item.value" :label="item.label" :value="item.value" :disabled="item.disabled" />
        </UdpSelect>
        <UdpSelect class="max-w-[220px]" v-model="value2" placeholder="禁用选择器" disabled>
          <UdpOption label="选项一" value="option1" />
          <UdpOption label="选项二" value="option2" />
        </UdpSelect>
      </div>
    </div>

    <!-- 区域3：可清空 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可清空
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        包含清空按钮，点击可清除选择
      </p>
      <UdpSelect class="max-w-[220px]" v-model="value3" placeholder="请选择" clearable>
        <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </UdpSelect>
    </div>

    <!-- 区域4：基础多选 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础多选
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 multiple 属性启用多选，默认情况下选中值会以 Tag 的形式展现
      </p>
      <div class="flex gap-4 flex-wrap">
        <UdpSelect class="max-w-[220px]" v-model="value4" multiple placeholder="请选择">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
        <UdpSelect class="max-w-[220px]" v-model="value5" multiple disabled placeholder="请选择">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
      </div>
    </div>

    <!-- 区域5：限制多选数量 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        限制多选数量
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 multiple-limit 属性限制多选数量
      </p>
      <UdpSelect class="max-w-[220px]" v-model="value6" multiple :multiple-limit="3" placeholder="请选择">
        <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </UdpSelect>
    </div>

    <!-- 区域6：尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        可通过 size 属性指定选择器大小
      </p>
      <div class="flex gap-4 items-center">
        <UdpSelect class="max-w-[220px]" v-model="value7" placeholder="请选择" size="large">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
        <UdpSelect class="max-w-[220px]" v-model="value8" placeholder="请选择">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
        <UdpSelect class="max-w-[220px]" v-model="value9" placeholder="请选择" size="small">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
      </div>
    </div>

    <!-- 区域7：选项分组 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        选项分组
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 OptionGroup 进行分组
      </p>
      <UdpSelect class="max-w-[220px]" v-model="value10" placeholder="请选择">
        <UdpOptionGroup v-for="group in groupOptions" :key="group.label" :label="group.label">
          <UdpOption v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpOptionGroup>
      </UdpSelect>
    </div>

    <!-- 区域8：可搜索 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可搜索
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        利用 filterable 属性开启搜索功能，默认开启本地过滤
      </p>
      <UdpSelect class="max-w-[220px]" v-model="value11" filterable placeholder="请选择">
        <UdpOption v-for="item in filterOptions" :key="item.value" :label="item.label" :value="item.value" />
      </UdpSelect>
    </div>

    <!-- 区域9：远程搜索 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        远程搜索
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        输入关键字进行远程搜索，并根据返回的结果渲染选项列表
      </p>
      <UdpSelect
        class="max-w-[220px]"
        v-model="value12"
        multiple
        filterable
        remote
        reserve-keyword
        placeholder="请输入关键词"
        :remote-method="remoteMethod"
        :loading="loading"
      >
        <UdpOption
          v-for="item in remoteOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </UdpSelect>
    </div>

    <!-- 区域10：创建条目 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        创建条目
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        可以在输入框中输入新条目，按下回车键后即可创建新条目
      </p>
      <UdpSelect
        class="max-w-[220px]"
        v-model="value13"
        filterable
        allow-create
        default-first-option
        :reserve-keyword="false"
        placeholder="请选择或输入"
      >
        <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </UdpSelect>
    </div>

    <!-- 区域11：自定义模板 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义模板
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        可以自定义备选项的模板
      </p>
      <UdpSelect class="max-w-[220px]" v-model="value14" placeholder="请选择">
        <UdpOption v-for="item in cities" :key="item.value" :label="item.label" :value="item.value">
          <span style="float: left">{{ item.label }}</span>
          <span style="float: right; font-size: 13px; color: var(--el-text-color-secondary)">
            {{ item.code }}
          </span>
        </UdpOption>
      </UdpSelect>
    </div>

    <!-- 区域12：隐藏多选文本 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        隐藏多选文本
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        多选时选中值默认以 Tag 展示，可以设置 collapse-tags 折叠展示
      </p>
      <div class="flex gap-4 flex-wrap">
        <UdpSelect class="max-w-[220px]" v-model="value4" multiple collapse-tags placeholder="请选择">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
        <UdpSelect class="max-w-[220px]" v-model="value4" multiple collapse-tags-tooltip placeholder="请选择">
          <UdpOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </UdpSelect>
      </div>
    </div>

    <!-- 区域13：远程搜索多选 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        远程搜索多选
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        远程搜索并多选
      </p>
      <UdpSelect
        class="max-w-[220px]"
        v-model="value16"
        multiple
        filterable
        remote
        reserve-keyword
        placeholder="请输入关键词"
        :remote-method="remoteMethod2"
        :loading="loading2"
      >
        <UdpOption
          v-for="item in statesOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </UdpSelect>
    </div>
  </div>
</template>
