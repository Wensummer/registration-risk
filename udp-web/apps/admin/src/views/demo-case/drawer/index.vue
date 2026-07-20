<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 抽屉可见性控制
const drawer1 = ref(false);
const drawer2 = ref(false);
const drawer3 = ref(false);
const drawer4 = ref(false);
const drawer5 = ref(false);
const drawer6 = ref(false);
const drawer7 = ref(false);
const drawer8 = ref(false);
const drawer9 = ref(false);
const drawer10 = ref(false);
const drawer11 = ref(false);
const drawer12 = ref(false);

// 表格数据
const tableData = [
  { date: '2016-05-02', name: '王小虎', address: '上海市普陀区金沙江路 1518 弄' },
  { date: '2016-05-04', name: '王小虎', address: '上海市普陀区金沙江路 1517 弄' },
  { date: '2016-05-01', name: '王小虎', address: '上海市普陀区金沙江路 1519 弄' },
  { date: '2016-05-03', name: '王小虎', address: '上海市普陀区金沙江路 1516 弄' },
];

// 嵌套抽屉可见性
const innerDrawer = ref(false);

const handleClose = (done: () => void) => {
  ElMessage.info('关闭抽屉');
  done();
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Drawer 抽屉 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        有些时候，Dialog 组件并不满足我们的需求，比如你的表单很长，侧边栏需要放置某些操作等
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">呼出一个临时的侧边栏，在保留当前页面状态的情况下，承载用户的相关操作。</p>
      <UdpButton type="primary" @click="drawer1 = true">
        打开抽屉
      </UdpButton>

      <UdpDrawer v-model="drawer1" title="I'm the Drawer" direction="rtl" size="50%">
        <span>Hi, there!</span>
      </UdpDrawer>
    </div>

    <!-- 区域2：不添加 Title -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不添加 Title
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">当你不需要标题到时候，你仍然可以保留顶部的默认边距。</p>
      <div class="flex gap-3">
        <UdpButton type="primary" @click="drawer2 = true">
          不添加 Title
        </UdpButton>
        <UdpButton type="primary" @click="drawer3 = true">
          不添加 Header
        </UdpButton>
      </div>

      <UdpDrawer v-model="drawer2" direction="rtl" size="50%">
        <span>Hi, there!</span>
      </UdpDrawer>

      <UdpDrawer v-model="drawer3" :show-close="false" direction="rtl" size="50%">
        <span>Hi, there!</span>
      </UdpDrawer>
    </div>

    <!-- 区域3：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">和 Dialog 组件一样，你可以通过具名插槽来插入 Drawer 的内容。</p>
      <div class="flex gap-3">
        <UdpButton type="primary" @click="drawer4 = true">
          打开抽屉
        </UdpButton>
      </div>

      <UdpDrawer v-model="drawer4" title="我有一个漂亮的标题" direction="rtl" size="50%">
        <UdpTable :data="tableData" border>
          <UdpTableColumn property="date" label="日期" width="150" />
          <UdpTableColumn property="name" label="姓名" width="120" />
          <UdpTableColumn property="address" label="地址" />
        </UdpTable>
        <template #footer>
          <div style="flex: auto">
            <UdpButton @click="drawer4 = false">取消</UdpButton>
            <UdpButton type="primary" @click="drawer4 = false">确认</UdpButton>
          </div>
        </template>
      </UdpDrawer>
    </div>

    <!-- 区域4：嵌套 Drawer -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        嵌套的 Drawer
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">和 Dialog 组件一样，Drawer 也可以嵌套使用。</p>
      <UdpButton type="primary" @click="drawer5 = true">
        打开外层抽屉
      </UdpButton>

      <UdpDrawer v-model="drawer5" title="外层 Drawer" direction="rtl" size="50%">
        <span>第一层抽屉</span>
        <UdpButton type="primary" class="ml-4" @click="innerDrawer = true">
          打开内层抽屉!
        </UdpButton>

        <UdpDrawer
          v-model="innerDrawer"
          title="内层 Drawer"
          :append-to-body="true"
          direction="rtl"
          size="30%"
        >
          <span>第二层抽屉</span>
        </UdpDrawer>
      </UdpDrawer>
    </div>

    <!-- 区域5：多个抽屉可以同时打开 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        多个抽屉可以同时打开
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">通过设置不同的 direction 可以同时打开多个抽屉。</p>
      <div class="flex gap-3">
        <UdpButton type="primary" @click="drawer6 = true">
          从左打开
        </UdpButton>
        <UdpButton type="primary" @click="drawer7 = true">
          从右打开
        </UdpButton>
        <UdpButton type="primary" @click="drawer8 = true">
          从上打开
        </UdpButton>
        <UdpButton type="primary" @click="drawer9 = true">
          从下打开
        </UdpButton>
      </div>

      <UdpDrawer v-model="drawer6" title="从左打开" direction="ltr" size="30%">
        <span>从左往右打开抽屉</span>
      </UdpDrawer>

      <UdpDrawer v-model="drawer7" title="从右打开" direction="rtl" size="30%">
        <span>从右往左打开抽屉</span>
      </UdpDrawer>

      <UdpDrawer v-model="drawer8" title="从上打开" direction="ttb" size="30%">
        <span>从上往下打开抽屉</span>
      </UdpDrawer>

      <UdpDrawer v-model="drawer9" title="从下打开" direction="btt" size="30%">
        <span>从下往上打开抽屉</span>
      </UdpDrawer>
    </div>

    <!-- 区域6：Drawer 的尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        Drawer 的尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以通过设置 size 属性来控制抽屉的大小，可以是一个数字（像素）或百分比。</p>
      <div class="flex gap-3">
        <UdpButton type="primary" @click="drawer10 = true">
          50%
        </UdpButton>
        <UdpButton type="primary" @click="drawer11 = true">
          30%
        </UdpButton>
        <UdpButton type="primary" @click="drawer12 = true">
          500px
        </UdpButton>
      </div>

      <UdpDrawer v-model="drawer10" title="50% 宽度" direction="rtl" size="50%">
        <span>50% 宽度的抽屉</span>
      </UdpDrawer>

      <UdpDrawer v-model="drawer11" title="30% 宽度" direction="rtl" size="30%">
        <span>30% 宽度的抽屉</span>
      </UdpDrawer>

      <UdpDrawer v-model="drawer12" title="500px 宽度" direction="rtl" :size="500">
        <span>500px 宽度的抽屉</span>
      </UdpDrawer>
    </div>
  </div>
</template>
