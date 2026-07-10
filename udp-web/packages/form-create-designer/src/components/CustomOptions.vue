<template>
  <div class="custom-options">
    <!-- 选项拖拽列表 -->
    <draggable
      v-model="localOptions"
      handle=".drag-handle"
      item-key="value"
      @end="onDragEnd"
    >
      <template #item="{ element, index }">
        <div
          class="option-item"
          :class="{ 'option-item-other': element.value === '__other__' }"
        >
          <span class="option-label">{{ element.label }}</span>
          <div class="option-actions">
            <el-button
              link
              type="primary"
              @click="editOption(index)"
              :disabled="disabled || element.value === '__other__'"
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
              :disabled="disabled || element.value === '__other__'"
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
        <i class="fc-icon icon-add"></i> 添加选项
      </el-button>
      <template v-if="showOtherOption">
        <span class="divider">|</span>
        <el-button
          link
          :disabled="disabled || hasOtherOption"
          @click="addOtherOption"
        >
          其他选项
        </el-button>
      </template>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="编辑选项"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="editingOption"
        label-width="80px"
        @submit.prevent="confirmEdit"
        class="edit-option-form"
      >
        <el-form-item label="选项名" :error="labelError" required>
          <el-input
            v-model="editingOption.label"
            placeholder="请输入选项名"
            @input="clearLabelError"
            @blur="validateLabel"
          />
        </el-form-item>
        <el-form-item label="值" :error="valueError" required>
          <el-input
            v-model="editingOption.value"
            placeholder="请输入值"
            @input="clearValueError"
            @blur="validateValue"
          />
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
import draggable from 'vuedraggable/src/vuedraggable';

export default defineComponent({
  name: 'CustomOptions',
  components: {
    draggable,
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
    showOtherOption: {
      type: Boolean,
      default: false, // 只保留普通选项，隐藏“其他选项”入口
    },
  },
  data() {
    return {
      localOptions: [],
      dialogVisible: false,
      editingIndex: -1,
      editingOption: { label: '', value: '' },
      labelError: '',
      valueError: '',
    };
  },
  computed: {
    hasOtherOption() {
      // 检测是否已存在"其他"选项
      return this.localOptions.some((opt) => opt.value === '__other__');
    },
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
      // 计算新选项的编号（不包括"其他"）
      const regularCount = this.localOptions.filter(
        (opt) => opt.value !== '__other__',
      ).length;
      const count = regularCount + 1;
      const optionValue = `选项${count}`;
      const newOption = {
        label: optionValue,
        value: optionValue,
      };

      // 如果有"其他"选项，插入到"其他"之前
      if (this.hasOtherOption) {
        const otherIndex = this.localOptions.findIndex(
          (opt) => opt.value === '__other__',
        );
        this.localOptions.splice(otherIndex, 0, newOption);
      } else {
        this.localOptions.push(newOption);
      }
      this.emitChange();
    },
    addOtherOption() {
      // 添加"其他"选项（总是在最后）
      const otherOption = {
        label: '其他',
        value: '__other__',
      };
      this.localOptions.push(otherOption);
      this.emitChange();
    },
    onDragEnd() {
      // 拖拽结束后，确保"其他"选项始终在最后
      const otherIndex = this.localOptions.findIndex(
        (opt) => opt.value === '__other__',
      );
      if (otherIndex !== -1 && otherIndex !== this.localOptions.length - 1) {
        // 如果"其他"选项不在最后，移动到最后
        const otherOption = this.localOptions.splice(otherIndex, 1)[0];
        this.localOptions.push(otherOption);
      }
      this.emitChange();
    },
    editOption(index) {
      // 编辑选项（不包括"其他"选项）
      const option = this.localOptions[index];
      if (option.value === '__other__') {
        return; // 不允许编辑"其他"选项
      }
      this.editingIndex = index;
      this.editingOption = {
        label: option.label || '',
        value: option.value || '',
      };
      this.labelError = '';
      this.valueError = '';
      this.dialogVisible = true;
    },
    deleteOption(index) {
      // 删除选项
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
        this.labelError = '选项名不能为空';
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

      // 唯一性校验（同时校验选项名和值）
      if (!this.validateUnique()) {
        return;
      }

      // 更新数据
      this.localOptions[this.editingIndex] = {
        label: this.editingOption.label.trim(),
        value: this.editingOption.value,
      };
      this.dialogVisible = false;
      this.emitChange();
    },
    validateUnique() {
      const trimmedLabel = this.editingOption.label.trim();
      let hasError = false;

      // 选项名唯一性校验
      const duplicateLabel = this.localOptions.some((option, index) => {
        return index !== this.editingIndex && option.label === trimmedLabel;
      });

      if (duplicateLabel) {
        this.labelError = '选项名已存在';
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
        this.labelError = '选项名不能为空';
        return;
      }

      // 唯一性校验
      const trimmedLabel = this.editingOption.label.trim();
      const duplicateLabel = this.localOptions.some((option, index) => {
        return index !== this.editingIndex && option.label === trimmedLabel;
      });

      if (duplicateLabel) {
        this.labelError = '选项名已存在';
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
    emitChange() {
      this.$emit('update:modelValue', this.localOptions);
      this.$emit('change', this.localOptions);
    },
  },
});
</script>

<style scoped>
.custom-options {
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

.option-label {
  flex: 1;
  padding: 4px 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
  border: 1px solid #dcdfe6;
}

.option-actions {
  display: flex;
  flex-shrink: 0;
  gap: 4px;
  align-items: center;

  .el-button + .el-button {
    margin-left: 0;
  }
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

.footer-actions .divider {
  margin: 0 4px;
  color: #dcdfe6;
}

/* 拖拽时的样式 */
.sortable-ghost {
  background-color: #f0f2f5;
  opacity: 0.5;
}

.sortable-drag {
  opacity: 0.8;
}

/* "其他"选项的特殊样式 */
.option-item-other {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
}

.option-item-other .option-label {
  color: #909399;
}

.option-item-other:hover {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
}

/* 编辑对话框表单样式 */
.edit-option-form {
  padding: 10px 0;
}

/* 使用深度选择器确保样式生效，增加表单项间距以容纳错误信息 */
.edit-option-form :deep(.el-form-item) {
  margin-bottom: 22px !important;
}

.edit-option-form :deep(.el-form-item:last-child) {
  margin-bottom: 0 !important;
}

/* 确保错误信息区域有足够空间显示，不被遮挡 */
.edit-option-form :deep(.el-form-item__error) {
  display: block;
  min-height: 20px;
  padding-top: 2px;
  line-height: 1.5;
  word-wrap: break-word;
}
</style>
