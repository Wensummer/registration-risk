<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';

const handleCommand = (command: string) => {
  ElMessage.success(`点击了: ${command}`);
};

const items = [
  { command: '001', label: '选项001' },
  { command: '002', label: '选项002' },
  { command: '003', label: '选项003' },
  { command: '004', label: '选项004' },
  { command: '005', label: '选项005' },
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Dropdown 下拉菜单
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        触发你需要的菜单项或下拉菜单中
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        鼠标在下拉菜单上或菜单项更多操作
      </p>
      <el-dropdown trigger="click">
        <el-button type="primary">
          下拉菜单
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
              {{ item.label }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 区域2：触发对象 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        触发对象
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        不同触发方式
      </p>
      <div class="flex items-center gap-4">
        <el-dropdown split-button type="primary" @click="handleCommand('按钮点击')">
          下拉菜单
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown>
          <span>
            更多操作
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 区域3：尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        尺寸
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        不同尺寸的下拉菜单
      </p>
      <div class="flex items-center gap-4">
        <el-dropdown>
          <el-button size="large">
            大尺寸
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown>
          <el-button>
            默认尺寸
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown>
          <el-button size="small">
            小尺寸
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 区域4：下拉方向 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        下拉方向
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        可以设置下拉菜单展开的方向
      </p>
      <div class="space-x-4">
        <el-dropdown placement="top">
          <el-button>上拉展开</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown placement="bottom">
          <el-button>下拉展开</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in items" :key="item.command" @click="handleCommand(item.label)">
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>
