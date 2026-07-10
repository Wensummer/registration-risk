<template>
  <div class="person-options">
    <!-- 选项拖拽列表 -->
    <draggable
      v-model="localOptions"
      handle=".drag-handle"
      item-key="value"
      @end="emitChange"
    >
      <template #item="{ element, index }">
        <div class="option-item">
          <div class="option-content">
            <!-- 头像预览 -->
            <img
              v-if="element.avatarUrl"
              :src="element.avatarUrl"
              class="avatar-preview"
              @error="handleImageError"
            />
            <div v-else class="avatar-placeholder">
              <el-icon><User /></el-icon>
            </div>
            <!-- 选项名 -->
            <span class="option-label">{{ element.label }}</span>
          </div>
          <div class="option-actions">
            <el-button
              link
              type="primary"
              @click="editOption(index)"
              :disabled="disabled"
            >
              <i class="fc-icon icon-edit"></i>
            </el-button>
            <el-popconfirm
              title="确定删除该选项吗？"
              @confirm="deleteOption(index)"
            >
              <template #reference>
                <el-button link type="danger" :disabled="disabled">
                  <i class="fc-icon icon-delete"></i>
                </el-button>
              </template>
            </el-popconfirm>
            <el-button
              link
              class="drag-handle"
              :disabled="disabled"
            >
              <i class="fc-icon icon-drag"></i>
            </el-button>
          </div>
        </div>
      </template>
    </draggable>

    <!-- 底部按钮 -->
    <div class="footer-actions">
      <el-button link type="primary" @click="addOption" :disabled="disabled">
        <i class="fc-icon icon-add"></i> 添加人员
      </el-button>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="编辑人员选项"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="editingOption"
        label-width="80px"
        @submit.prevent="confirmEdit"
      >
        <el-form-item label="姓名" :error="labelError" required>
          <el-input
            v-model="editingOption.label"
            placeholder="请输入姓名"
            @input="clearLabelError"
            @blur="validateLabel"
          />
        </el-form-item>
        <el-form-item label="值" :error="valueError" required>
          <el-input
            v-model="editingOption.value"
            placeholder="请输入值（如：user_id）"
            @input="clearValueError"
            @blur="validateValue"
          />
        </el-form-item>
        <el-form-item label="头像URL">
          <el-input
            v-model="editingOption.avatarUrl"
            placeholder="请输入头像图片地址（可选）"
          />
          <div v-if="editingOption.avatarUrl" class="avatar-preview-container">
            <img
              :src="editingOption.avatarUrl"
              class="avatar-preview-large"
              @error="handlePreviewError"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmEdit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { User } from '@element-plus/icons-vue';
import draggable from 'vuedraggable/src/vuedraggable';

export default defineComponent({
  name: 'PersonOptions',
  components: {
    draggable,
    User,
  },
  emits: ['update:modelValue', 'change'],
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      localOptions: [],
      dialogVisible: false,
      editingIndex: -1,
      editingOption: { label: '', value: '', avatarUrl: '' },
      labelError: '',
      valueError: '',
    };
  },
  watch: {
    modelValue: {
      handler(newVal) {
        this.localOptions = Array.isArray(newVal) ? [...newVal] : [];
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    addOption() {
      const count = this.localOptions.length + 1;
      const optionValue = `选项${count}`;
      const newOption = {
        label: optionValue,
        value: optionValue,
        avatarUrl: '',
      };
      this.localOptions.push(newOption);
      this.emitChange();
    },
    editOption(index) {
      const option = this.localOptions[index];
      this.editingIndex = index;
      this.editingOption = {
        label: option.label || '',
        value: option.value || '',
        avatarUrl: option.avatarUrl || '',
      };
      this.labelError = '';
      this.valueError = '';
      this.dialogVisible = true;
    },
    deleteOption(index) {
      this.localOptions.splice(index, 1);
      this.emitChange();
    },
    confirmEdit() {
      // 清除之前的错误
      this.labelError = '';
      this.valueError = '';

      let hasError = false;

      // 必填校验
      if (!this.editingOption.label || !this.editingOption.label.trim()) {
        this.labelError = '姓名不能为空';
        hasError = true;
      }
      if (!this.editingOption.value && this.editingOption.value !== 0) {
        this.valueError = '值不能为空';
        hasError = true;
      }

      // 如果必填校验不通过，直接返回
      if (hasError) {
        return;
      }

      // 唯一性校验
      if (!this.validateUnique()) {
        return;
      }

      // 更新数据（保留 avatarUrl，即使为空）
      this.localOptions[this.editingIndex] = {
        label: this.editingOption.label.trim(),
        value: this.editingOption.value,
        avatarUrl: this.editingOption.avatarUrl || '',
      };
      this.dialogVisible = false;
      this.emitChange();
    },
    validateUnique() {
      const trimmedLabel = this.editingOption.label.trim();
      let hasError = false;

      // 姓名唯一性校验
      const duplicateLabel = this.localOptions.some((option, index) => {
        return index !== this.editingIndex && option.label === trimmedLabel;
      });

      if (duplicateLabel) {
        this.labelError = '姓名已存在';
        hasError = true;
      }

      // 值唯一性校验
      const duplicateValue = this.localOptions.some((option, index) => {
        return (
          index !== this.editingIndex &&
          option.value === this.editingOption.value
        );
      });

      if (duplicateValue) {
        this.valueError = '值已存在';
        hasError = true;
      }

      return !hasError;
    },
    clearLabelError() {
      this.labelError = '';
    },
    clearValueError() {
      this.valueError = '';
    },
    validateLabel() {
      // 必填校验
      if (!this.editingOption.label || !this.editingOption.label.trim()) {
        this.labelError = '姓名不能为空';
        return;
      }

      // 唯一性校验
      const trimmedLabel = this.editingOption.label.trim();
      const duplicateLabel = this.localOptions.some((option, index) => {
        return index !== this.editingIndex && option.label === trimmedLabel;
      });

      if (duplicateLabel) {
        this.labelError = '姓名已存在';
      }
    },
    validateValue() {
      // 必填校验
      if (!this.editingOption.value && this.editingOption.value !== 0) {
        this.valueError = '值不能为空';
        return;
      }

      // 唯一性校验
      const duplicateValue = this.localOptions.some((option, index) => {
        return (
          index !== this.editingIndex &&
          option.value === this.editingOption.value
        );
      });

      if (duplicateValue) {
        this.valueError = '值已存在';
      }
    },
    handleImageError(event) {
      event.target.style.display = 'none';
    },
    handlePreviewError(event) {
      event.target.src = '';
      event.target.style.display = 'none';
    },
    emitChange() {
      this.$emit('update:modelValue', this.localOptions);
      this.$emit('change', this.localOptions);
    },
  },
});
</script>

<style scoped>
.person-options {
  width: 100%;
}

.option-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  background-color: #fff;
  border-radius: 4px;
  transition: all 0.3s;
}

.option-item:hover {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
}

.option-content {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  padding: 4px 8px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
}

.avatar-preview,
.avatar-placeholder {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.avatar-preview {
  object-fit: cover;
}

.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #999;
  background-color: #f0f0f0;
}

.option-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.option-actions {
  display: flex;
  flex-shrink: 0;
  gap: 4px;
  align-items: center;
}

.option-actions .el-button + .el-button {
  margin-left: 0;
}

.option-actions .el-button {
  font-size: 16px;
}

.drag-handle {
  cursor: move;
}

.drag-handle:active {
  cursor: grabbing;
}

.footer-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.avatar-preview-container {
  display: flex;
  justify-content: center;
  padding: 8px;
  margin-top: 8px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
}

.avatar-preview-large {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 50%;
}

/* 拖拽时的样式 */
.sortable-ghost {
  background-color: #f0f2f5;
  opacity: 0.5;
}

.sortable-drag {
  opacity: 0.8;
}
</style>
