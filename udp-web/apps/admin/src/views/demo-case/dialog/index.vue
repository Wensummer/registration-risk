<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 对话框可见性控制
const dialogVisible1 = ref(false);
const dialogVisible2 = ref(false);
const dialogVisible3 = ref(false);
const dialogVisible4 = ref(false);
const dialogVisible5 = ref(false);
const dialogVisible6 = ref(false);
const dialogVisible7 = ref(false);
const dialogVisible8 = ref(false);
const dialogVisible9 = ref(false);
const dialogVisible10 = ref(false);

// 表单数据
const form = ref({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: '',
});

const tableData = [
  { date: '2016-05-02', name: '王小虎', address: '上海市普陀区金沙江路 1518 弄' },
  { date: '2016-05-04', name: '王小虎', address: '上海市普陀区金沙江路 1517 弄' },
  { date: '2016-05-01', name: '王小虎', address: '上海市普陀区金沙江路 1519 弄' },
  { date: '2016-05-03', name: '王小虎', address: '上海市普陀区金沙江路 1516 弄' },
];

// 嵌套对话框可见性
const innerDialogVisible = ref(false);

const handleClose = (done: () => void) => {
  ElMessage.info('关闭对话框');
  done();
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Dialog 对话框 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 封装的 UDP UI 对话框组件，在保留当前页面状态的情况下，告知用户并承载相关操作
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Dialog 弹出一个对话框，在保留当前页面状态的情况下，告知用户并承载相关操作。</p>
      <UdpButton type="primary" @click="dialogVisible1 = true">
        点击打开 Dialog
      </UdpButton>

      <UdpDialog
        v-model="dialogVisible1"
        title="Tips"
        width="30%"
      >
        <span>这是一段信息</span>
        <template #footer>
          <span class="dialog-footer">
            <UdpButton @click="dialogVisible1 = false">取消</UdpButton>
            <UdpButton type="primary" @click="dialogVisible1 = false">
              确认
            </UdpButton>
          </span>
        </template>
      </UdpDialog>
    </div>

    <!-- 区域2：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Dialog 组件的内容可以是任意的，甚至可以是表格或表单，下面是应用了 Element Table 和 Form 组件的两个样例。</p>
      <div class="flex gap-3">
        <UdpButton type="primary" @click="dialogVisible2 = true">
          打开嵌套表格的 Dialog
        </UdpButton>
        <UdpButton type="primary" @click="dialogVisible3 = true">
          打开嵌套表单的 Dialog
        </UdpButton>
      </div>

      <!-- 嵌套表格的Dialog -->
      <ElDialog v-model="dialogVisible2" title="收货地址" width="30%">
        <UdpTable :data="tableData" border>
          <UdpTableColumn property="date" label="日期" width="150" />
          <UdpTableColumn property="name" label="姓名" width="120" />
          <UdpTableColumn property="address" label="地址" />
        </UdpTable>
      </ElDialog>

      <!-- 嵌套表单的Dialog -->
      <ElDialog v-model="dialogVisible3" title="收货地址" width="30%">
        <UdpForm :model="form" label-width="80px">
          <UdpFormItem label="活动名称">
            <UdpInput v-model="form.name" />
          </UdpFormItem>
          <UdpFormItem label="活动区域">
            <UdpInput v-model="form.region" />
          </UdpFormItem>
          <UdpFormItem label="活动时间">
            <UdpInput v-model="form.date1" />
          </UdpFormItem>
        </UdpForm>
      </ElDialog>
    </div>

    <!-- 区域3：嵌套 Dialog -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        嵌套的 Dialog
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">如果需要在一个 Dialog 内部嵌套另一个 Dialog，只需要使用 append-to-body 属性。</p>
      <UdpButton type="primary" @click="dialogVisible4 = true">
        点击打开外层 Dialog
      </UdpButton>

      <ElDialog v-model="dialogVisible4" title="外层 Dialog" width="30%">
        <span>这是一段信息</span>
        <UdpButton type="primary" class="ml-4" @click="innerDialogVisible = true">
          点击打开内层 Dialog
        </UdpButton>

        <ElDialog
          v-model="innerDialogVisible"
          title="内层 Dialog"
          width="30%"
          append-to-body
        >
          <span>这是一段内层信息</span>
        </ElDialog>
      </ElDialog>
    </div>

    <!-- 区域4：居中布局 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        居中布局
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">标题和底部可水平居中</p>
      <UdpButton type="primary" @click="dialogVisible5 = true">
        点击打开 Dialog
      </UdpButton>

      <ElDialog
        v-model="dialogVisible5"
        title="Tips"
        width="30%"
        center
      >
        <span>需要注意的是内容是默认不居中的</span>
        <template #footer>
          <span class="dialog-footer">
            <ElButton @click="dialogVisible5 = false">取消</ElButton>
            <UdpButton type="primary" @click="dialogVisible5 = false">
              确认
            </UdpButton>
          </span>
        </template>
      </ElDialog>
    </div>

    <!-- 区域5：当然它也是可以完全居中的 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        当然它也是可以完全居中的
      </h3>
      <div class="flex gap-3">
        <UdpButton type="text" @click="dialogVisible6 = true">
          点击打开 Message Box
        </UdpButton>
      </div>

      <ElDialog
        v-model="dialogVisible6"
        title="提示"
        width="30%"
        center
      >
        <span>需要注意的是内容是默认不居中的，如果需要居中，请自行添加 CSS样式</span>
        <template #footer>
          <span class="dialog-footer">
            <UdpButton type="primary" @click="dialogVisible6 = false">
              确认
            </UdpButton>
          </span>
        </template>
      </ElDialog>
    </div>

    <!-- 区域6：Attributes -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        Attributes
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过设置 custom-class 属性来自定义对话框的类名，从而实现自定义样式。</p>
      <UdpButton type="primary" @click="dialogVisible7 = true">
        点击打开 Dialog
      </UdpButton>

      <ElDialog
        v-model="dialogVisible7"
        title="自定义类名"
        width="30%"
        custom-class="custom-dialog"
      >
        <span>这是一段信息</span>
      </ElDialog>
    </div>

    <!-- 区域7：顶部抽屉 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        顶部抽屉
      </h3>
      <UdpButton type="primary" @click="dialogVisible8 = true">
        点击打开 Dialog
      </UdpButton>

      <ElDialog
        v-model="dialogVisible8"
        title="提示"
        width="30%"
        direction="ttb"
        :before-close="handleClose"
      >
        <span>这是一段信息</span>
        <template #footer>
          <span class="dialog-footer">
            <ElButton @click="dialogVisible8 = false">取消</ElButton>
            <UdpButton type="primary" @click="dialogVisible8 = false">
              确认
            </UdpButton>
          </span>
        </template>
      </ElDialog>
    </div>

    <!-- 区域8：如果 Dialog 打开较慢 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        如果 Dialog 打开较慢
      </h3>
      <UdpButton type="primary" @click="dialogVisible9 = true">
        点击打开 Dialog
      </UdpButton>

      <ElDialog
        v-model="dialogVisible9"
        title="提示"
        width="30%"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
      >
        <span>这是一段信息</span>
      </ElDialog>
    </div>

    <!-- 区域9：如果 Dialog 内容过多 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        如果 Dialog 内容过多
      </h3>
      <UdpButton type="primary" @click="dialogVisible10 = true">
        点击打开 Dialog
      </UdpButton>

      <ElDialog
        v-model="dialogVisible10"
        title="提示"
        width="30%"
        :draggable="true"
      >
        <div v-for="i in 50" :key="i" class="mb-2">
          这是一段信息 {{ i }}
        </div>
      </ElDialog>
    </div>
  </div>
</template>

<style scoped>
:deep(.custom-dialog) {
  background-color: #f0f9ff;
}
</style>
