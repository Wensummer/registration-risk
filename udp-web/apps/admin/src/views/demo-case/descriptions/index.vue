<script setup lang="ts">
import { ref } from 'vue';

// 用户信息
const userInfo = ref({
  name: '张三',
  age: 28,
  department: '研发部',
  position: '前端开发工程师',
  email: 'zhangsan@example.com',
  phone: '13800138000',
  address: '北京市朝阳区',
  joinDate: '2020-01-15',
  status: '在职',
});

// 项目信息
const projectInfo = ref({
  name: '翼构统一开发平台',
  version: 'v2.0.0',
  leader: '李四',
  members: '张三、王五、赵六',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  progress: '70%',
  status: '进行中',
  description: '这是一个统一的前端开发平台项目',
});

// 尺寸
const sizeOptions = ['large', 'default', 'small'] as const;
const currentSize = ref<typeof sizeOptions[number]>('default');
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Descriptions 描述列表
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        用于展示多行属性的列表组件
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        基础的描述列表
      </p>
      <ElDescriptions title="用户信息" :column="2" border>
        <ElDescriptionsItem label="用户名">{{ userInfo.name }}</ElDescriptionsItem>
        <ElDescriptionsItem label="年龄">{{ userInfo.age }}</ElDescriptionsItem>
        <ElDescriptionsItem label="部门">{{ userInfo.department }}</ElDescriptionsItem>
        <ElDescriptionsItem label="职位">{{ userInfo.position }}</ElDescriptionsItem>
        <ElDescriptionsItem label="邮箱">{{ userInfo.email }}</ElDescriptionsItem>
        <ElDescriptionsItem label="手机号">{{ userInfo.phone }}</ElDescriptionsItem>
        <ElDescriptionsItem label="地址" :span="2">{{ userInfo.address }}</ElDescriptionsItem>
      </ElDescriptions>
    </div>

    <!-- 区域2：不同尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 size 属性设置不同尺寸
      </p>
      <div class="space-y-4">
        <ElRadioGroup v-model="currentSize">
          <ElRadio label="large">大号</ElRadio>
          <ElRadio label="default">默认</ElRadio>
          <ElRadio label="small">小号</ElRadio>
        </ElRadioGroup>

        <ElDescriptions title="用户信息" :size="currentSize" border>
          <ElDescriptionsItem label="用户名">{{ userInfo.name }}</ElDescriptionsItem>
          <ElDescriptionsItem label="年龄">{{ userInfo.age }}</ElDescriptionsItem>
          <ElDescriptionsItem label="部门">{{ userInfo.department }}</ElDescriptionsItem>
          <ElDescriptionsItem label="职位">{{ userInfo.position }}</ElDescriptionsItem>
        </ElDescriptions>
      </div>
    </div>

    <!-- 区域3：垂直列表 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        垂直列表
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 layout="vertical" 设置垂直布局
      </p>
      <ElDescriptions title="项目信息" :column="1" border layout="vertical">
        <ElDescriptionsItem label="项目名称">{{ projectInfo.name }}</ElDescriptionsItem>
        <ElDescriptionsItem label="项目版本">{{ projectInfo.version }}</ElDescriptionsItem>
        <ElDescriptionsItem label="项目负责人">{{ projectInfo.leader }}</ElDescriptionsItem>
        <ElDescriptionsItem label="项目成员">{{ projectInfo.members }}</ElDescriptionsItem>
        <ElDescriptionsItem label="开始时间">{{ projectInfo.startDate }}</ElDescriptionsItem>
        <ElDescriptionsItem label="结束时间">{{ projectInfo.endDate }}</ElDescriptionsItem>
        <ElDescriptionsItem label="项目进度">{{ projectInfo.progress }}</ElDescriptionsItem>
        <ElDescriptionsItem label="项目状态">
          <ElTag type="primary">{{ projectInfo.status }}</ElTag>
        </ElDescriptionsItem>
      </ElDescriptions>
    </div>

    <!-- 区域4：自定义样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        自定义标签和内容的样式
      </p>
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="用户名" label-class-name="custom-label">
          <span class="text-primary font-bold">{{ userInfo.name }}</span>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="状态">
          <ElTag type="success">{{ userInfo.status }}</ElTag>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="入职时间">{{ userInfo.joinDate }}</ElDescriptionsItem>
        <ElDescriptionsItem label="邮箱">
          <ElTag type="info">{{ userInfo.email }}</ElTag>
        </ElDescriptionsItem>
      </ElDescriptions>
    </div>

    <!-- 区域5：不显示标题 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不显示标题
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        不显示标题的描述列表
      </p>
      <ElDescriptions :column="3" border>
        <ElDescriptionsItem label="用户名">{{ userInfo.name }}</ElDescriptionsItem>
        <ElDescriptionsItem label="年龄">{{ userInfo.age }}</ElDescriptionsItem>
        <ElDescriptionsItem label="部门">{{ userInfo.department }}</ElDescriptionsItem>
        <ElDescriptionsItem label="职位">{{ userInfo.position }}</ElDescriptionsItem>
        <ElDescriptionsItem label="邮箱">{{ userInfo.email }}</ElDescriptionsItem>
        <ElDescriptionsItem label="手机号">{{ userInfo.phone }}</ElDescriptionsItem>
      </ElDescriptions>
    </div>
  </div>
</template>

<style scoped>
:deep(.custom-label) {
  font-weight: bold;
  color: #409eff;
}
</style>
