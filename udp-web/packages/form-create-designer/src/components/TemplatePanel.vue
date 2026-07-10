<template>
  <div class="template-panel">
    <!-- 搜索框 -->
    <el-input
      v-model="searchKeyword"
      placeholder="搜索模板名称"
      clearable
      @input="handleSearch"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <!-- 分类筛选 -->
    <el-select
      v-model="selectedCategory"
      placeholder="全部分类"
      @change="loadTemplates"
    >
      <el-option label="全部分类" :value="null" />
      <el-option
        v-for="cat in categories"
        :key="cat.id"
        :label="cat.typeName"
        :value="cat.id"
      />
    </el-select>

    <!-- 模板列表 -->
    <div class="template-list">
      <div
        v-for="template in templates"
        :key="template.id"
        class="template-item"
        @click="handleSelectTemplate(template)"
      >
        <div class="template-name">{{ template.templateName }}</div>
        <div class="template-category">{{ template.templateTypeName }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { getFormTemplateTypeList } from '@/api/formTemplateTypeManage.js';
import { getFormTemplateManageList } from '@/api/formTemplateManage.js';

export default {
  name: 'TemplatePanel',
  emits: ['apply-template'],
  data() {
    return {
      categories: [],
      templates: [],
      selectedCategory: null,
      searchKeyword: '',
    };
  },
  mounted() {
    this.loadCategories();
    this.loadTemplates();
  },
  methods: {
    async loadCategories() {
      try {
        const res = await getFormTemplateTypeList({});
        if (res?.data?.data) {
          this.categories = res.data.data || [];
        }
      } catch (error) {
        console.error('获取模板分类失败:', error);
      }
    },
    async loadTemplates() {
      // 先清空列表，避免旧数据残留
      this.templates = [];
      try {
        const res = await getFormTemplateManageList({
          templateName: this.searchKeyword || null,
          templateType: this.selectedCategory || null,
        });
        // 修复：使用 res?.data 而不是 res?.data?.data
        // 因为 data 可能是空数组 []，在 if 判断中是 falsy
        if (res?.data !== undefined) {
          this.templates = res.data.data || [];
        }
      } catch (error) {
        console.error('获取模板列表失败:', error);
        this.$message.error('获取模板列表失败');
      }
    },
    handleSearch() {
      // 调用 API 进行搜索
      this.loadTemplates();
    },
    handleSelectTemplate(template) {
      // 通过 emit 事件通知父组件应用模板
      this.$emit('apply-template', template.id);
    },
  },
};
</script>

<style scoped>
.template-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 10px;
}

.template-panel .el-input {
  margin-bottom: 10px;
}

.template-panel .el-select {
  width: 100%;
  margin-bottom: 10px;
}

.template-panel .template-list {
  flex: 1;
  overflow-y: auto;
}

.template-panel .template-item {
  padding: 10px;
  margin-bottom: 8px;
  cursor: pointer;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  transition: all 0.2s;
}

.template-panel .template-item:hover {
  background-color: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary);
}

.template-panel .template-name {
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.template-panel .template-category {
  font-size: 12px;
  color: #999;
}
</style>
