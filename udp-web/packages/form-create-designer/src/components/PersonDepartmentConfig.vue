<template>
  <div class="_fd-person-dept">
    <!-- 入口按钮 -->
    <el-badge type="warning" is-dot :hidden="!configured">
      <el-button @click="openDialog" size="small">
        {{ t('personDepartment.button') }}
      </el-button>
    </el-badge>

    <!-- 配置弹窗 -->
    <el-dialog
      v-model="visible"
      :title="t('personDepartment.title')"
      width="1080px"
      destroy-on-close
      :close-on-click-modal="false"
      append-to-body
    >
      <!-- 内容容器 - 仅包含树形结构 -->
      <el-container class="_fd-person-dept-container">
        <div class="_fd-person-dept-content">
      <el-tree
        ref="departTreeRef"
        :props="departTreeProps"
        :load="loadDepartNode"
        show-checkbox
        node-key="id"
        lazy
        check-strictly
        :default-checked-keys="config.departmentIds || []"
        @check="handleDepartChange"
      />
        </div>
      </el-container>

      <!-- 已选择信息 - 固定在底部（始终显示） -->
      <!-- 功能已暂时注释，后续可能需要恢复 -->
      <!--
      <div class="selected-info-fixed">
        <div class="selected-info-title">
          已选择 {{ selectedCount }} 个组织
          <span v-if="selectedCount > 80" class="selected-info-hint">（过多时可滚动查看）</span>
        </div>
        <div v-if="selectedCount === 0" class="selected-info-empty">
          暂未选择组织，请在上方树形结构中勾选
        </div>
        <div v-else class="selected-info-list">
          <el-tag
            v-for="(name, index) in selectedDepartments"
            :key="index"
            size="small"
            type="info"
            closable
            @close="handleRemoveTag(index)"
          >
            {{ name }}
          </el-tag>
        </div>
      </div>
      -->

      <!-- 底部按钮 -->
      <template #footer>
        <div>
          <el-button size="default" @click="handleCancel">{{ t('props.cancel') || '取消' }}</el-button>
          <el-button type="primary" size="default" @click="handleSave" color="#2f73ff">
            {{ t('props.ok') || '确定' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import is from '@form-create/utils/lib/type';

export default defineComponent({
  name: 'PersonDepartmentConfig',
  props: {
    modelValue: {
      type: [Object, String],  // 允许 Object 或 String
      default: () => ({}),
    },
    to: {
      type: String,
      default: 'props.options',
    },
  },
  emits: ['update:modelValue'],
  inject: ['designer'],
  data() {
    return {
      visible: false,
      config: {
        type: 'department',
        departmentIds: [],
        to: this.to || 'props.options',
      },
      // 树形配置（复制 role-form.vue）
      departTreeProps: {
        children: 'children',
        label: 'departName',
        isLeaf: (data) => data.isLeaf === true,
      },
    };
  },
  computed: {
    t() {
      return this.designer.setupState.t;
    },
    configured() {
      // 检查是否已配置
      return this.config.departmentIds?.length > 0 || !is.empty(this.modelValue);
    },
    /* [DISABLED] 部门选择计算属性 - 暂时不需要
    selectedCount() {
      return this.config.departmentIds?.length || 0;
    },
    // 获取选中的组织名称列表
    selectedDepartments() {
      if (!this.$refs.departTreeRef || !this.config.departmentIds?.length) {
        return [];
      }
      const checkedNodes = this.$refs.departTreeRef.getCheckedNodes();
      return checkedNodes.map(node => node.departName);
    },
    */
  },
  watch: {
    visible(v) {
      if (v) {
        // 弹窗打开时，确保树节点正确选中（支持回显）
        this.$nextTick(() => {
          if (this.$refs.departTreeRef && this.config.departmentIds?.length > 0) {
            // 延迟设置选中状态，确保树节点已加载
            setTimeout(() => {
              this.$refs.departTreeRef.setCheckedKeys(this.config.departmentIds);
              // 强制更新，确保标签列表同步显示（已注释功能相关）
            }, 100);
          }
        });
      }
    },
  },
  methods: {
    // 获取全局注入的 API
    getAPI() {
      if (!window.__UDP_API__) {
        console.error('[PersonDepartmentConfig] 未找到全局 API 注入 (window.__UDP_API__)');
        return null;
      }
      return window.__UDP_API__;
    },

    // 懒加载节点（与 role-form.vue 保持一致）
    async loadDepartNode(node, resolve) {
      try {
        // 获取全局 API
        const api = this.getAPI();
        if (!api || !api.department || !api.department.listDepartment) {
          console.error('[PersonDepartmentConfig] 未找到 listDepartment API');
          this.$message?.error?.(this.t('personDepartment.loadError') || '加载组织失败：API未注入');
          return resolve([]);
        }

        const { listDepartment } = api.department;

        // 如果是根节点
        if (node.level === 0) {
          // 根节点传递 null 作为 departId
          const result = await listDepartment({ departId: null, status: 1 });
          const rootNodes =
            result?.map((item) => ({
              ...item,
              isLeaf: !item.hasChild,
            })) || [];
          return resolve(rootNodes);
        }

        // 加载子节点，传递当前节点的 id 作为 departId
        const departId = node.data.id;
        const result = await listDepartment({ departId, status: 1 });

        // 转换数据，设置叶子节点标识
        const childNodes =
          result?.map((item) => ({
            ...item,
            isLeaf: !item.hasChild,
          })) || [];

        resolve(childNodes);
      } catch (error) {
        console.error('[PersonDepartmentConfig] 加载组织节点失败:', error);
        this.$message?.error?.(this.t('personDepartment.loadError') || '加载组织失败');
        resolve([]);
      }
    },

    // 选中处理
    handleDepartChange(data, checked) {
      this.config.departmentIds = checked.checkedKeys;
    },

    /* [DISABLED] 移除标签方法 - 暂时不需要
    handleRemoveTag(index) {
      const checkedNodes = this.$refs.departTreeRef.getCheckedNodes();
      if (checkedNodes[index]) {
        const nodeId = checkedNodes[index].id;
        // 取消勾选该节点
        this.$refs.departTreeRef.setChecked(nodeId, false);
        // 更新配置
        this.config.departmentIds = this.config.departmentIds.filter(id => id !== nodeId);
        this.$forceUpdate();
      }
    },
    */

    // 打开弹窗
    openDialog() {
      // 从 modelValue 恢复配置，或使用默认值
      const existingConfig = (this.modelValue && typeof this.modelValue === 'object')
        ? this.modelValue
        : {};

        this.config = {
          type: 'department',
        departmentIds: existingConfig.departmentIds || [],
        to: existingConfig.to || this.to || 'props.options',
        };

      this.visible = true;
    },

    // 保存
    handleSave() {
      this.$emit('update:modelValue', this.config);
      this.visible = false;
    },

    // 取消
    handleCancel() {
      this.visible = false;
    },
  },
});
</script>

<style scoped>
/* 入口按钮样式 */
._fd-person-dept,
._fd-person-dept .el-badge {
  width: 100%;
}

._fd-person-dept .el-button {
  width: 100%;
  font-weight: 400;
  color: #2e73ff;
  border-color: #2e73ff;
}

/* 弹窗容器 - 仅包含树形结构 */
._fd-person-dept-container {
  min-height: 380px;
  max-height: 380px;
}

._fd-person-dept-content {
  width: 100%;
  padding: 15px 20px;
  overflow-y: auto;
}

/* 组织树样式 */
._fd-person-dept-content :deep(.el-tree) {
  background: transparent;
}

._fd-person-dept-content :deep(.el-tree-node) {
  margin-bottom: 4px;
}

/* 已选择信息 - 固定在底部（不在滚动区域内） */
.selected-info-fixed {
  display: flex;
  flex-direction: column;
  min-height: 80px;   /* 保证空状态时也有合理高度 */
  max-height: 120px;  /* 限制最大高度，避免占用过多空间 */
  padding: 12px 20px;
  font-size: 14px;
  color: #606266;
  background: #f5f7fa;
  border-top: 1px solid #e4e7ed;
}

.selected-info-title {
  flex-shrink: 0;  /* 标题不收缩 */
  margin-bottom: 8px;
  font-weight: 500;
  color: #303133;
}

.selected-info-hint {
  margin-left: 8px;
  font-size: 12px;
  font-weight: normal;
  color: #909399;
}

/* 空状态提示 */
.selected-info-empty {
  padding: 20px 0;
  font-size: 13px;
  line-height: 1.6;
  color: #909399;
  text-align: center;
}

.selected-info-list {
  display: flex;
  flex: 1;  /* 占据剩余空间 */
  flex-wrap: wrap;
  gap: 4px;
  align-content: flex-start;  /* 内容从顶部开始 */
  padding: 4px 0;
  overflow-y: auto;  /* 超出时滚动 */
}

/* 滚动条样式优化 */
.selected-info-list::-webkit-scrollbar {
  width: 6px;
}

.selected-info-list::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.selected-info-list::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}

.selected-info-list::-webkit-scrollbar-track {
  background: transparent;
}
</style>

