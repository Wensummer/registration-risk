<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  Delete,
  Edit,
  Plus,
  Search,
  Upload,
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

import type {
  DisposalLevel,
  RuleCategory,
  RuleItem,
  RuleType,
  TriggerTime,
} from '../data';
import {
  DISPOSAL_LEVEL_OPTIONS,
  generateRuleId,
  MOCK_RULES,
  PROVINCE_OPTIONS,
  RULE_CATEGORY_OPTIONS,
  RULE_TYPE_OPTIONS,
  STATUS_COLOR_MAP,
  TRIGGER_TIME_OPTIONS,
} from '../data';

import DocParser from './DocParser.vue';

defineOptions({ name: 'RulesTable' });

// ==================== 状态 ====================
// 搜索条件
const searchForm = reactive({
  province: '',
  ruleCategory: '',
  keyword: '',
});

// 规则列表数据（使用模拟数据）
const rules = ref<RuleItem[]>([...MOCK_RULES]);

// 弹窗状态
const dialogVisible = ref(false);
const dialogTitle = ref('新增规则');
const isEdit = ref(false);

// 表单
const formRef = ref<FormInstance>();
const formModel = reactive<Partial<RuleItem>>({
  id: generateRuleId(),
  ruleName: '',
  province: [],
  provinceLabel: '',
  lawAnchor: '',
  judgeLogic: '',
  ruleType: '法定强制' as RuleType,
  ruleCategory: '' as RuleCategory,
  triggerTime: '事前拦截' as TriggerTime,
  disposalLevel: '硬阻断' as DisposalLevel,
  status: true,
  lawText: '',
});

const formRules: FormRules = {
  ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  province: [{ required: true, message: '请选择适用省份', trigger: 'change' }],
  lawAnchor: [{ required: true, message: '请输入法条锚点', trigger: 'blur' }],
  ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
  ruleCategory: [{ required: true, message: '请选择规则分类', trigger: 'change' }],
};

// 文档解析相关
const docParserVisible = ref(false);

// ==================== 计算属性 ====================
const filteredRules = computed(() => {
  return rules.value.filter((item) => {
    // 省份筛选
    if (searchForm.province && searchForm.province !== '') {
      if (!item.province.includes(searchForm.province)) return false;
    }
    // 规则分类筛选
    if (searchForm.ruleCategory && searchForm.ruleCategory !== '') {
      if (item.ruleCategory !== searchForm.ruleCategory) return false;
    }
    // 关键词搜索
    if (searchForm.keyword && searchForm.keyword.trim() !== '') {
      const kw = searchForm.keyword.trim().toLowerCase();
      if (
        !item.ruleName.toLowerCase().includes(kw) &&
        !item.lawAnchor.toLowerCase().includes(kw)
      ) {
        return false;
      }
    }
    return true;
  });
});

// ==================== 方法 ====================
const handleSearch = () => {
  ElMessage.success('查询完成');
};

const handleReset = () => {
  searchForm.province = '';
  searchForm.ruleCategory = '';
  searchForm.keyword = '';
};

const openAddDialog = () => {
  isEdit.value = false;
  dialogTitle.value = '新增规则';
  Object.assign(formModel, {
    id: generateRuleId(),
    ruleName: '',
    province: [],
    provinceLabel: '',
    lawAnchor: '',
    judgeLogic: '',
    ruleType: '法定强制' as RuleType,
    ruleCategory: '' as RuleCategory,
    triggerTime: '事前拦截' as TriggerTime,
    disposalLevel: '硬阻断' as DisposalLevel,
    status: true,
    lawText: '',
  });
  dialogVisible.value = true;
};

const openEditDialog = (row: RuleItem) => {
  isEdit.value = true;
  dialogTitle.value = '编辑规则';
  Object.assign(formModel, {
    id: row.id,
    ruleName: row.ruleName,
    province: [...row.province],
    provinceLabel: row.provinceLabel,
    lawAnchor: row.lawAnchor,
    judgeLogic: row.judgeLogic,
    ruleType: row.ruleType,
    ruleCategory: row.ruleCategory,
    triggerTime: row.triggerTime,
    disposalLevel: row.disposalLevel,
    status: row.status,
    lawText: row.lawText,
  });
  dialogVisible.value = true;
};

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  const newItem: RuleItem = {
    id: formModel.id!,
    ruleName: formModel.ruleName!,
    province: formModel.province as string[],
    provinceLabel: (formModel.province as string[]).join('、'),
    lawAnchor: formModel.lawAnchor!,
    judgeLogic: formModel.judgeLogic || '',
    ruleType: formModel.ruleType as RuleType,
    ruleCategory: formModel.ruleCategory as RuleCategory,
    triggerTime: formModel.triggerTime as TriggerTime,
    disposalLevel: formModel.disposalLevel as DisposalLevel,
    status: formModel.status!,
    lawText: formModel.lawText || '',
  };

  if (isEdit.value) {
    const idx = rules.value.findIndex((r) => r.id === newItem.id);
    if (idx >= 0) {
      rules.value[idx] = newItem;
    }
    ElMessage.success('规则已更新');
  } else {
    rules.value.unshift(newItem);
    ElMessage.success('规则已新增');
  }
  dialogVisible.value = false;
};

const handleDelete = async (row: RuleItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除规则「${row.ruleName}」吗？`,
      '删除确认',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' },
    );
    rules.value = rules.value.filter((r) => r.id !== row.id);
    ElMessage.success('规则已删除');
  } catch {
    // 取消操作
  }
};

const toggleStatus = (row: RuleItem) => {
  row.status = !row.status;
  ElMessage.success(
    row.status ? `规则「${row.ruleName}」已启用` : `规则「${row.ruleName}」已停用`,
  );
};

const syncToKnowledgeBase = (row: RuleItem) => {
  ElMessage.success(`规则「${row.ruleName}」已同步到知识库`);
};

const handleSyncAll = (ids: number[]) => {
  ElMessage.success(`成功同步 ${ids.length} 条规则到知识库`);
  docParserVisible.value = false;
};

const getStatusTagType = (status: boolean) => (status ? 'success' : 'info');
const getStatusLabel = (status: boolean) => (status ? '启用' : '停用');
</script>

<template>
  <div class="rules-table-container">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <div class="search-row">
        <div class="search-item">
          <span class="search-label">省份</span>
          <el-select
            v-model="searchForm.province"
            placeholder="请选择省份"
            clearable
            style="width: 160px"
          >
            <el-option
              v-for="p in PROVINCE_OPTIONS"
              :key="p.value"
              :label="p.label"
              :value="p.value"
            />
          </el-select>
        </div>
        <div class="search-item">
          <span class="search-label">规则分类</span>
          <el-select
            v-model="searchForm.ruleCategory"
            placeholder="请选择分类"
            clearable
            style="width: 160px"
          >
            <el-option
              v-for="c in RULE_CATEGORY_OPTIONS"
              :key="c.value"
              :label="c.label"
              :value="c.value"
            />
          </el-select>
        </div>
        <div class="search-item search-item--grow">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索规则名称/法条关键词"
            clearable
            :prefix-icon="Search"
          />
        </div>
        <div class="search-actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
      <div class="action-row">
        <el-button
          type="success"
          :icon="Plus"
          @click="openAddDialog"
        >
          新增规则
        </el-button>
        <el-button
          :icon="Upload"
          @click="docParserVisible = true"
        >
          红头文件解析
        </el-button>
      </div>
    </div>

    <!-- 规则列表表格 -->
    <div class="table-wrapper">
      <el-table
        :data="filteredRules"
        border
        stripe
        style="width: 100%"
        highlight-current-row
        height="100%"
        size="small"
      >
        <el-table-column prop="id" label="规则ID" width="80" align="center" />
        <el-table-column prop="ruleName" label="规则名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="provinceLabel" label="适用省份" width="160" />
        <el-table-column prop="lawAnchor" label="法条锚点" min-width="200" show-overflow-tooltip />
        <el-table-column prop="judgeLogic" label="判定逻辑" min-width="180" show-overflow-tooltip />
        <el-table-column prop="ruleType" label="规则类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="STATUS_COLOR_MAP[row.ruleType] as any" size="small">
              {{ row.ruleType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="triggerTime" label="触发时点" width="100" align="center" />
        <el-table-column prop="disposalLevel" label="处置级别" width="100" align="center" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status"
              :active-text="getStatusLabel(row.status)"
              inline-prompt
              size="small"
              active-color="#67C23A"
              inactive-color="#C0C4CC"
              @change="toggleStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <el-button
              text
              type="primary"
              size="small"
              :icon="Edit"
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              text
              type="warning"
              size="small"
              @click="syncToKnowledgeBase(row)"
            >
              同步
            </el-button>
            <el-button
              text
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑规则弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="680px"
      :close-on-click-modal="true"
      :close-on-press-escape="true"
      draggable
    >
      <el-form
        ref="formRef"
        :model="formModel"
        :rules="formRules"
        label-width="100px"
        label-position="right"
        size="default"
      >
        <el-form-item label="规则ID">
          <el-input v-model="formModel.id" disabled style="width: 200px" />
        </el-form-item>
        <el-form-item label="规则名称" prop="ruleName">
          <el-input
            v-model="formModel.ruleName"
            placeholder="请输入规则名称"
          />
        </el-form-item>
        <el-form-item label="适用省份" prop="province">
          <el-select
            v-model="formModel.province"
            multiple
            placeholder="请选择适用省份"
            style="width: 100%"
          >
            <el-option
              v-for="p in PROVINCE_OPTIONS"
              :key="p.value"
              :label="p.label"
              :value="p.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="法条锚点" prop="lawAnchor">
          <el-input
            v-model="formModel.lawAnchor"
            placeholder="格式：《法规名称》第X条"
          />
        </el-form-item>
        <el-form-item label="判定逻辑">
          <el-input
            v-model="formModel.judgeLogic"
            type="textarea"
            :rows="3"
            placeholder="支持SQL风格表达式"
          />
        </el-form-item>
        <el-form-item label="规则分类" prop="ruleCategory">
          <el-select
            v-model="formModel.ruleCategory"
            placeholder="请选择规则分类"
            style="width: 100%"
          >
            <el-option
              v-for="c in RULE_CATEGORY_OPTIONS"
              :key="c.value"
              :label="c.label"
              :value="c.value"
              :disabled="c.value === ''"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="规则类型" prop="ruleType" label-width="100px">
              <el-select v-model="formModel.ruleType">
                <el-option
                  v-for="t in RULE_TYPE_OPTIONS"
                  :key="t.value"
                  :label="t.label"
                  :value="t.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="触发时点" label-width="80px">
              <el-select v-model="formModel.triggerTime">
                <el-option
                  v-for="t in TRIGGER_TIME_OPTIONS"
                  :key="t.value"
                  :label="t.label"
                  :value="t.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="处置级别" label-width="80px">
              <el-select v-model="formModel.disposalLevel">
                <el-option
                  v-for="d in DISPOSAL_LEVEL_OPTIONS"
                  :key="d.value"
                  :label="d.label"
                  :value="d.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-switch
            v-model="formModel.status"
            active-text="启用"
            inactive-text="停用"
            active-color="#67C23A"
            inactive-color="#C0C4CC"
          />
        </el-form-item>
        <el-form-item label="法条原文">
          <el-input
            v-model="formModel.lawText"
            type="textarea"
            :rows="4"
            placeholder="粘贴红头文件原文"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 文档解析弹窗 -->
    <DocParser
      :visible="docParserVisible"
      :rules="rules"
      @sync-all="handleSyncAll"
      @update:visible="docParserVisible = $event"
    />
  </div>
</template>

<style scoped lang="scss">
.rules-table-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  overflow: hidden;
}

.search-bar {
  margin-bottom: 16px;
  background: var(--el-bg-color);
  padding: 16px;
  border-radius: var(--el-border-radius-base);
  border: 1px solid var(--el-border-color-light);
}

.search-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 8px;

  &.search-item--grow {
    flex: 1;
    min-width: 200px;
  }
}

.search-label {
  font-size: 14px;
  color: var(--el-text-color-regular);
  white-space: nowrap;
}

.search-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.action-row {
  margin-top: 12px;
  display: flex;
  gap: 8px;
}

.table-wrapper {
  flex: 1;
  overflow: hidden;
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
}
</style>