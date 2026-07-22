<script setup lang="ts">
import { ref } from 'vue';
import { Setting } from '@element-plus/icons-vue';

import RulesTable from './components/RulesTable.vue';
import AuditWorkbench from './components/AuditWorkbench.vue';
import ModelConfigDialog from './components/ModelConfigDialog.vue';

defineOptions({ name: 'RuleEngine' });

type ActiveView = 'rules' | 'audit';

const activeView = ref<ActiveView>('rules');
const modelConfigVisible = ref(false);

const menuItems = [
  { key: 'rules' as ActiveView, label: '统一规则引擎', icon: '📋' },
  { key: 'audit' as ActiveView, label: '审核工作台', icon: '🔍' },
];

const handleMenuClick = (key: ActiveView) => {
  activeView.value = key;
};
</script>

<template>
  <div class="rule-engine-layout">
    <!-- 左侧菜单栏 -->
    <aside class="rule-engine-sidebar">
      <div class="sidebar-header">
        <span class="sidebar-title">功能导航</span>
      </div>
      <el-menu
        :default-active="activeView"
        class="sidebar-menu"
        @select="handleMenuClick"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.key"
          :index="item.key"
        >
          <span class="menu-icon">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>

      <!-- 底部模型配置入口 -->
      <div class="sidebar-footer">
        <el-button
          text
          :icon="Setting"
          @click="modelConfigVisible = true"
          class="config-btn"
        >
          模型配置
        </el-button>
      </div>
    </aside>

    <!-- 右侧主内容区 -->
    <main class="rule-engine-content">
      <RulesTable v-if="activeView === 'rules'" />
      <AuditWorkbench v-if="activeView === 'audit'" />
    </main>

    <!-- 模型配置弹窗 -->
    <ModelConfigDialog v-model:visible="modelConfigVisible" />
  </div>
</template>

<style scoped lang="scss">
.rule-engine-layout {
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
  background: var(--el-bg-color-page);
}

.rule-engine-sidebar {
  width: 200px;
  min-width: 200px;
  background: var(--el-bg-color);
  border-right: 1px solid var(--el-border-color-light);
  display: flex;
  flex-direction: column;
  height: 100%;

  .sidebar-header {
    padding: 16px 16px 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
  }

  .sidebar-menu {
    flex: 1;
    border-right: none;

    .menu-icon {
      margin-right: 8px;
      font-size: 16px;
    }

    .el-menu-item {
      height: 44px;
      line-height: 44px;
      font-size: 14px;

      &.is-active {
        color: var(--el-color-primary);
        font-weight: 600;
        background-color: var(--el-color-primary-light-9);
        border-right: 3px solid var(--el-color-primary);
      }
    }
  }

  .sidebar-footer {
    padding: 12px 16px;
    border-top: 1px solid var(--el-border-color-light);

    .config-btn {
      width: 100%;
      justify-content: flex-start;
      font-size: 13px;
      color: var(--el-text-color-secondary);

      &:hover {
        color: var(--el-color-primary);
      }
    }
  }
}

.rule-engine-content {
  flex: 1;
  overflow: hidden;
  padding: 0;
}
</style>
