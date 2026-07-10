<template>
  <el-select
    v-model="currentValue"
    :multiple="multiple"
    :disabled="disabled"
    :clearable="clearable"
    :filterable="filterable"
    :collapse-tags="collapseTags"
    :multiple-limit="multipleLimit"
    :placeholder="placeholder"
    :default-first-option="defaultFirstOption"
    :no-match-text="noMatchText"
    :no-data-text="noDataText"
    class="fc-person-selector"
    :class="{ 'fc-person-selector--single': !multiple }"
    @change="handleChange"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
    @clear="handleClear"
    @blur="handleBlur"
    @focus="handleFocus"
  >
    <!-- 单选模式：使用 prefix 插槽显示头像 -->
    <template v-if="!multiple && selectedItem && showAvatar" #prefix>
      <img
        v-if="selectedItem.avatarUrl"
        :src="selectedItem.avatarUrl"
        :alt="selectedItem.label"
        class="fc-person-selector__prefix-avatar"
        @error="handleImageError"
      />
      <div v-else class="fc-person-selector__prefix-avatar-placeholder">
        <el-icon><User /></el-icon>
      </div>
    </template>

    <!-- 多选模式：自定义标签显示 -->
    <template v-if="multiple" #tag="{ item, close }">
      <el-tag
        v-if="item"
        :closable="!disabled"
        :disable-transitions="false"
        @close="close"
        class="fc-person-selector__tag"
      >
        <div class="fc-person-selector__tag-content">
          <template v-if="showAvatar">
            <img
              v-if="item.value && getItemByValue(item.value)?.avatarUrl"
              :src="getItemByValue(item.value).avatarUrl"
              :alt="getItemByValue(item.value).label || item.label"
              class="fc-person-selector__tag-avatar"
              @error="handleImageError"
            />
            <div
              v-else
              class="fc-person-selector__tag-avatar-placeholder"
            >
              <el-icon><User /></el-icon>
            </div>
          </template>
          <span class="fc-person-selector__tag-label">{{ item.label || item.value }}</span>
        </div>
      </el-tag>
    </template>

    <el-option
      v-for="item in allOptions"
      :key="item.value"
      :label="item.label"
      :value="item.value"
      :disabled="item.disabled"
    >
      <div class="person-option">
        <!-- 头像 -->
        <img
          v-if="showAvatar && item.avatarUrl"
          :src="item.avatarUrl"
          :alt="item.label"
          class="person-avatar"
          @error="handleImageError"
        />
        <div
          v-else-if="showAvatar && !item.avatarUrl"
          class="person-avatar-placeholder"
        >
          <el-icon><User /></el-icon>
        </div>

        <!-- 姓名或ID（后备显示） -->
        <span v-if="showName" class="person-name">{{ item.label }}</span>
        <span v-else-if="!showAvatar" class="person-id">{{ item.value }}</span>
      </div>
    </el-option>
  </el-select>
</template>

<script>
import { defineComponent, ref, watch, onMounted, computed } from 'vue';
import { User } from '@element-plus/icons-vue';

export default defineComponent({
  name: 'FcPersonSelector',
  inheritAttrs: false,  // 禁用 attribute 继承，避免 effect 等属性传递给 el-select
  components: {
    User
  },
  props: {
    modelValue: {
      type: [String, Number, Array],
      default: ''
    },
    options: {
      type: Array,
      default: () => []
    },
    // 部门配置（用于动态加载人员）
    departmentConfig: {
      type: Object,
      default: null
    },
    multiple: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false  // 改为 false，与 el-select 默认值一致
    },
    filterable: {
      type: Boolean,
      default: false  // 改为 false，与 el-select 默认值一致
    },
    collapseTags: {
      type: Boolean,
      default: false
    },
    multipleLimit: {
      type: Number,
      default: 0
    },
    placeholder: {
      type: String,
      default: '请选择人员'
    },
    defaultFirstOption: {
      type: Boolean,
      default: false
    },
    showAvatar: {
      type: Boolean,
      default: true
    },
    showName: {
      type: Boolean,
      default: true
    }
  },
  emits: ['update:modelValue', 'change', 'visible-change', 'remove-tag', 'clear', 'blur', 'focus'],
  setup(props, { emit }) {
    // 初始化 currentValue，根据 multiple 决定数据类型
    const initValue = () => {
      if (props.multiple) {
        if (Array.isArray(props.modelValue)) {
          return props.modelValue
        }
        return props.modelValue ? [props.modelValue] : []
      } else {
        if (Array.isArray(props.modelValue)) {
          return props.modelValue[0] || ''
        }
        return props.modelValue || ''
      }
    };

    const currentValue = ref(initValue());
    const dynamicOptions = ref([]);

    // 写死的提示文本
    const noMatchText = '无匹配数据';
    const noDataText = '暂无数据';

    // 获取所有可用的选项（动态选项优先）
    const allOptions = computed(() => {
      return dynamicOptions.value.length > 0 ? dynamicOptions.value : props.options;
    });

    // 根据 value 获取完整的 item 信息
    const getItemByValue = (value) => {
      return allOptions.value.find(item => item.value === value);
    };

    // 单选模式：获取当前选中的项
    const selectedItem = computed(() => {
      if (props.multiple || !currentValue.value) {
        return null;
      }
      return getItemByValue(currentValue.value);
    });

    // 根据部门配置加载人员数据
    const loadPersonsByDepartments = async () => {
      // 检查部门配置
      if (!props.departmentConfig || props.departmentConfig.type !== 'department') {
        return;
      }

      const departmentIds = props.departmentConfig.departmentIds || [];
      if (departmentIds.length === 0) {
        return;
      }

      try {
        // 获取全局注入的 API
        const api = window.__UDP_API__;
        if (!api?.user?.listDepartUser) {
          console.error('[PersonSelector] 未找到 listDepartUser API');
          return;
        }

        // 调用接口获取用户列表
        const users = await api.user.listDepartUser({ departmentIds });

        // 转换为 options 格式
        const convertedOptions = users.map(user => ({
          label: user.name + '/' + user.mobile || user.mobile || String(user.id),
          value: user.id,
          avatarUrl: '', // 新接口不返回头像字段
          disabled: user.delFlag === 1, // delFlag === 1 表示已删除，禁用
        }));

        dynamicOptions.value = convertedOptions;
      } catch (error) {
        console.error('[PersonSelector] 加载人员数据失败:', error);
        dynamicOptions.value = [];
      }
    };

    // 组件挂载时加载数据
    onMounted(() => {
      loadPersonsByDepartments();
    });

    // 监听外部 modelValue 变化
    watch(
      () => props.modelValue,
      (newVal) => {
        currentValue.value = newVal;
      }
    );

    // 监听 multiple 变化，转换数据类型
    watch(
      () => props.multiple,
      (isMultiple) => {
        if (isMultiple) {
          // 切换到多选：转为数组
          if (!Array.isArray(currentValue.value)) {
            currentValue.value = currentValue.value ? [currentValue.value] : [];
          }
        } else if (Array.isArray(currentValue.value)) {
          // 切换到单选：取第一个值或空字符串
          currentValue.value = currentValue.value[0] || '';
        }
      }
    );

    // 监听内部 currentValue 变化
    watch(currentValue, (newVal) => {
      emit('update:modelValue', newVal);
    });

    // 事件处理
    const handleChange = (value) => {
      emit('change', value);
    };

    const handleVisibleChange = (visible) => {
      emit('visible-change', visible);
    };

    const handleRemoveTag = (value) => {
      emit('remove-tag', value);
    };

    const handleClear = () => {
      emit('clear');
    };

    const handleBlur = (event) => {
      emit('blur', event);
    };

    const handleFocus = (event) => {
      emit('focus', event);
    };

    // 图片加载失败处理
    const handleImageError = (event) => {
      // 图片加载失败时隐藏图片，显示默认图标
      event.target.style.display = 'none';
    };

    return {
      currentValue,
      dynamicOptions,
      allOptions,
      noMatchText,
      noDataText,
      selectedItem,
      getItemByValue,
      handleChange,
      handleVisibleChange,
      handleRemoveTag,
      handleClear,
      handleBlur,
      handleFocus,
      handleImageError
    };
  }
});
</script>

<style scoped>
.fc-person-selector {
  width: 100%;
}

/* 单选模式：输入框内的头像显示 */
.fc-person-selector--single :deep(.el-input__wrapper) {
  padding-left: 32px; /* 为头像留出空间 */
}

.fc-person-selector--single :deep(.el-input__inner) {
  padding-left: 0; /* 移除内部 padding，让文本紧贴头像 */
}

/* 使用 prefix 插槽显示头像，通过 CSS 调整位置 */
.fc-person-selector--single :deep(.el-input__prefix) {
  right: auto;
  left: 8px;
  display: flex;
  align-items: center;
}

.fc-person-selector__prefix-avatar {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  object-fit: cover;
  border-radius: 50%;
}

.fc-person-selector__prefix-avatar-placeholder {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  font-size: 12px;
  color: #999;
  background-color: #f0f0f0;
  border-radius: 50%;
}

/* 多选模式：标签内的头像显示 */
.fc-person-selector__tag {
  display: inline-flex;
  align-items: center;
  height: auto;
  padding: 2px 8px;
}

.fc-person-selector__tag-content {
  display: flex;
  gap: 6px;
  align-items: center;
}

.fc-person-selector__tag-avatar {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  object-fit: cover;
  border-radius: 50%;
}

.fc-person-selector__tag-avatar-placeholder {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  font-size: 12px;
  color: #999;
  background-color: #f0f0f0;
  border-radius: 50%;
}

.fc-person-selector__tag-label {
  line-height: 1.5;
}

/* 下拉选项样式 */
.person-option {
  display: flex;
  gap: 8px;
  align-items: center;
}

.person-avatar {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  object-fit: cover;
  border-radius: 50%;
}

.person-avatar-placeholder {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 14px;
  color: #999;
  background-color: #f0f0f0;
  border-radius: 50%;
}

.person-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.person-id {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  color: #909399;
  white-space: nowrap;
}
</style>

