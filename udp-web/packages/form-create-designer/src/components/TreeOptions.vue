<template>
  <div class="_fd-tree-opt">
    <el-tree :data="value" node-key="index" :expand-on-click-node="false" :empty-text="''">
      <template #default="{ node, data }">
        <div class="_fd-tree-opt-node">
          <el-input
            class="_fd-tree-opt-first"
            v-model="data[overColumns.label]"
            :disabled="disabled"
            @blur="change"
          />
          <ValueInput
            class="_fd-tree-opt-last"
            v-model="data[overColumns.value]"
            @blur="change"
            :disabled="disabled"
            @change-type="change"
          >
            <template #append v-if="!disabled">
              <div class="_fd-tree-opt-btn" @click="add(node, data)">
                <i class="fc-icon icon-add"></i>
              </div>
              <div class="_fd-tree-opt-btn" @click="append(data)">
                <i class="fc-icon icon-add-child"></i>
              </div>
              <div
                class="_fd-tree-opt-btn _fd-tree-opt-danger"
                @click="remove(node, data)"
              >
                <i class="fc-icon icon-delete"></i>
              </div>
            </template>
          </ValueInput>
        </div>
      </template>
    </el-tree>

    <!-- 空状态提示 -->
    <div v-if="!value.length" class="_fd-tree-opt-empty">
      暂无数据
    </div>

    <!-- 底部固定按钮区域（参考 CustomOptions） -->
    <div class="_fd-tree-opt-footer">
      <el-button
        link
        type="primary"
        @click="addRoot"
        :disabled="disabled"
      >
        <i class="fc-icon icon-add"></i> 添加根节点
      </el-button>
    </div>
  </div>
</template>

<script>
import { defineComponent } from "vue";
import { deepCopy } from "@form-create/utils/lib/deepextend";
import ValueInput from "./ValueInput.vue";

export default defineComponent({
  name: "TreeOptions",
  emits: ["update:modelValue"],
  components: {
    ValueInput,
  },
  props: {
    modelValue: Array,
    columns: Object,
    disabled: Boolean,
  },
  inject: ["designer"],
  data() {
    return {
      value: [...deepCopy(this.modelValue || [])],
    };
  },
  computed: {
    t() {
      return this.designer.setupState.t;
    },
    overColumns() {
      if (!this.columns) {
        return {
          label: "label",
          value: "value",
        };
      }
      return {
        label: this.columns.label || "label",
        value: this.columns.value || "value",
      };
    },
  },
  created() {
    if (!this.value.length) {
      this.value = [{}];
    }
  },
  methods: {
    tidyValue() {
      return deepCopy(this.value);
    },
    change() {
      this.$emit("update:modelValue", this.tidyValue());
    },
    add(node) {
      const parent = node.parent;
      const children = parent.data.children || parent.data;
      children.push({});
      this.change();
    },
    append(data) {
      if (!data.children) {
        data.children = [];
      }
      data.children.push({});
      this.change();
    },
    addRoot() {
      // 添加根节点（参考 CustomOptions 的 addOption 方法）
      this.value.push({});
      this.change();
    },
    remove(node, data) {
      const parent = node.parent;
      if (parent.data.children) {
        parent.data.children.splice(parent.data.children.indexOf(data), 1);
        if (!parent.data.children.length) {
          delete parent.data.children;
        }
      } else {
        parent.data.splice(parent.data.indexOf(data), 1);
      }
      this.change();
    },
  },
});
</script>

<style>
._fd-tree-opt {
  width: 100%;
}

._fd-tree-opt ._fd-tree-opt-btn {
  float: left;
  justify-content: center;
  width: 18px;
  height: 19px;
  padding-bottom: 1px;
  line-height: 20px;
  color: #fff;
  text-align: center;
  cursor: pointer;
  background-color: #2f73ff;
}

._fd-tree-opt-node {
  display: flex;
  align-items: center;
}

._fd-tree-opt-first {
  width: 60px;
  margin-right: 5px;
}

._fd-tree-opt-last {
  width: 165px;
}

._fd-tree-opt-last._label {
  width: 175px;
}

._fd-tree-opt-last._label .el-input-group__append {
  width: 65px;
}

._fd-tree-opt ._fd-tree-opt-danger {
  background-color: #ff2d2e;
  border-radius: 0 2px 2px 0;
}

._fd-tree-opt .el-tree-node__content {
  height: 28px;
  margin-bottom: 3px;
}

._fd-tree-opt .el-input__inner {
  border-right: 0 none;
}

._fd-tree-opt .el-input-group__append {
  width: 90px;
  padding-right: 2px;
  padding-left: 1px;
  background: #fff;
}

._fd-tree-opt-empty {
  min-height: 40px;
  padding: 20px 0;
  font-size: 14px;
  color: #909399;
  text-align: center;
}

._fd-tree-opt-footer {
  display: flex;
  align-items: center;
  padding-top: 8px;
  margin-top: 8px;
  border-top: 1px solid #ebeef5;
}

._fd-tree-opt-footer .el-button {
  font-size: 14px;
}
</style>
