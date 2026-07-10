<!--
  脱敏功能使用示例
  展示如何在项目中使用脱敏指令和组件
-->
<template>
  <div class="mask-example">
    <h1>脱敏功能使用示例</h1>

    <!-- 1. 基础用法 - 指令方式 -->
    <section class="demo-section">
      <h2>1. 指令方式 - 基础用法</h2>
      <div class="demo-item">
        <label>手机号：</label>
        <span v-mask:phone="demoData.phone">{{ demoData.phone }}</span>
        <span class="original">（原始值：{{ demoData.phone }}）</span>
      </div>
      <div class="demo-item">
        <label>身份证：</label>
        <span v-mask:idCard="demoData.idCard">{{ demoData.idCard }}</span>
        <span class="original">（原始值：{{ demoData.idCard }}）</span>
      </div>
      <div class="demo-item">
        <label>银行卡：</label>
        <span v-mask:bankCard="demoData.bankCard">{{ demoData.bankCard }}</span>
        <span class="original">（原始值：{{ demoData.bankCard }}）</span>
      </div>
      <div class="demo-item">
        <label>邮箱：</label>
        <span v-mask:email="demoData.email">{{ demoData.email }}</span>
        <span class="original">（原始值：{{ demoData.email }}）</span>
      </div>
      <div class="demo-item">
        <label>姓名：</label>
        <span v-mask:name="demoData.name">{{ demoData.name }}</span>
        <span class="original">（原始值：{{ demoData.name }}）</span>
      </div>
    </section>

    <!-- 2. 组件方式 -->
    <section class="demo-section">
      <h2>2. 组件方式</h2>
      <div class="demo-item">
        <label>手机号：</label>
        <MaskControl :text="demoData.phone" :options="{ type: 'phone' }" />
        <span class="original">（原始值：{{ demoData.phone }}）</span>
      </div>
      <div class="demo-item">
        <label>身份证：</label>
        <MaskControl :text="demoData.idCard" :options="{ type: 'idCard' }" />
        <span class="original">（原始值：{{ demoData.idCard }}）</span>
      </div>
    </section>

    <!-- 3. 表单中使用 -->
    <section class="demo-section">
      <h2>3. 表单中使用（不影响表单提交）</h2>
      <el-form :model="formData" label-width="100px">
        <el-form-item label="手机号">
          <el-input
            v-model="formData.phone"
            v-mask:phone="formData.phone"
            placeholder="请输入手机号"
          />
          <p class="tip">表单值（原始值）：{{ formData.phone }}</p>
        </el-form-item>
        <el-form-item label="身份证">
          <el-input
            v-model="formData.idCard"
            v-mask:idCard="formData.idCard"
            placeholder="请输入身份证号"
          />
          <p class="tip">表单值（原始值）：{{ formData.idCard }}</p>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFormSubmit">提交表单</el-button>
          <el-button @click="handleFormReset">重置</el-button>
        </el-form-item>
      </el-form>
      <div v-if="submitResult" class="submit-result">
        <h3>提交结果：</h3>
        <pre>{{ JSON.stringify(submitResult, null, 2) }}</pre>
      </div>
    </section>

    <!-- 4. 表格中使用 -->
    <section class="demo-section">
      <h2>4. 表格中使用</h2>
      <el-table :data="tableData" border>
        <el-table-column prop="name" label="姓名" width="120">
          <template #default="{ row }">
            <span v-mask:name="row.name">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="150">
          <template #default="{ row }">
            <span v-mask:phone="row.phone">{{ row.phone }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="idCard" label="身份证" width="180">
          <template #default="{ row }">
            <span v-mask:idCard="row.idCard">{{ row.idCard }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" width="200">
          <template #default="{ row }">
            <span v-mask:email="row.email">{{ row.email }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="bankCard" label="银行卡" width="200">
          <template #default="{ row }">
            <span v-mask:bankCard="row.bankCard">{{ row.bankCard }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(row)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 5. 自定义脱敏规则 -->
    <section class="demo-section">
      <h2>5. 自定义脱敏规则</h2>
      <div class="demo-item">
        <label>自定义（保留前2位和后3位）：</label>
        <span
          v-mask:custom="{ type: 'custom', start: 2, end: 3 }"
          v-mask="customText"
        >
          {{ customText }}
        </span>
        <span class="original">（原始值：{{ customText }}）</span>
      </div>
    </section>

    <!-- 6. Composable 方式 -->
    <section class="demo-section">
      <h2>6. Composable 方式</h2>
      <div class="demo-item">
        <label>使用 useMask：</label>
        <span>{{ maskedPhone }}</span>
        <span class="original">（原始值：{{ demoData.phone }}）</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { MaskControl, useMask } from './index';

// 演示数据
const demoData = {
  phone: '13812345678',
  idCard: '110101199001011234',
  bankCard: '6222021234567890123',
  email: 'zhangsan@example.com',
  name: '张三',
};

// 表单数据
const formData = ref({
  phone: '13812345678',
  idCard: '110101199001011234',
});

// 表格数据
const tableData = ref([
  {
    name: '张三',
    phone: '13812345678',
    idCard: '110101199001011234',
    email: 'zhangsan@example.com',
    bankCard: '6222021234567890123',
  },
  {
    name: '李四',
    phone: '13987654321',
    idCard: '110101199002021234',
    email: 'lisi@example.com',
    bankCard: '6222029876543210987',
  },
  {
    name: '王五',
    phone: '13765432109',
    idCard: '110101199003031234',
    email: 'wangwu@example.com',
    bankCard: '6222021111222233334',
  },
]);

// 自定义文本
const customText = '1234567890';

// 使用 Composable
const { maskText } = useMask();
const maskedPhone = computed(() =>
  maskText(demoData.phone, { type: 'phone' }),
);

// 表单提交结果
const submitResult = ref<any>(null);

// 表单提交处理
const handleFormSubmit = () => {
  // 提交时 formData 中的值仍然是原始值
  submitResult.value = {
    message: '表单提交成功',
    data: {
      phone: formData.value.phone, // 原始值
      idCard: formData.value.idCard, // 原始值
    },
    timestamp: new Date().toISOString(),
  };
  console.log('提交的表单数据（原始值）：', formData.value);
};

// 表单重置
const handleFormReset = () => {
  formData.value = {
    phone: '13812345678',
    idCard: '110101199001011234',
  };
  submitResult.value = null;
};

// 查看详情（使用原始值）
const handleViewDetail = (row: any) => {
  alert(`查看详情：\n姓名：${row.name}\n手机号：${row.phone}\n身份证：${row.idCard}`);
};
</script>

<style scoped>
.mask-example {
  max-width: 1200px;
  padding: 20px;
  margin: 0 auto;
}

.demo-section {
  padding: 20px;
  margin-bottom: 40px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.demo-section h2 {
  padding-bottom: 10px;
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 18px;
  color: #303133;
  border-bottom: 2px solid #409eff;
}

.demo-item {
  padding: 10px;
  margin-bottom: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.demo-item label {
  margin-right: 10px;
  font-weight: 600;
  color: #606266;
}

.original {
  margin-left: 15px;
  font-size: 12px;
  color: #909399;
}

.tip {
  margin-top: 5px;
  margin-bottom: 0;
  font-size: 12px;
  color: #909399;
}

.submit-result {
  padding: 15px;
  margin-top: 20px;
  background-color: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 4px;
}

.submit-result h3 {
  margin-top: 0;
  color: #409eff;
}

.submit-result pre {
  padding: 10px;
  margin: 0;
  overflow-x: auto;
  background-color: #fff;
  border-radius: 4px;
}
</style>

