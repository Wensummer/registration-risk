<script setup lang="ts">
import { MessageBox } from './src';

async function testInfo() {
  try {
    const result = await MessageBox.info({
      title: '信息提示',
      message: '这是一个信息提示框',
      subMessage: '请仔细阅读相关内容',
    });
    console.log('信息框结果:', result);
  } catch (error) {
    console.log('信息框错误:', error);
  }
}

async function testSuccess() {
  try {
    const result = await MessageBox.success({
      title: '操作成功',
      message: '您的操作已成功完成！',
      subMessage: '数据已保存到服务器',
    });
    console.log('成功框结果:', result);
  } catch (error) {
    console.log('成功框错误:', error);
  }
}

async function testWarning() {
  try {
    const result = await MessageBox.warning({
      title: '警告提示',
      message: '这个操作可能有风险',
      subMessage: '请确认您要继续执行此操作',
    });
    console.log('警告框结果:', result);
  } catch (error) {
    console.log('警告框错误:', error);
  }
}

async function testError() {
  try {
    const result = await MessageBox.error({
      title: '操作失败',
      message: '网络连接超时',
      subMessage: '请检查您的网络连接并重试',
    });
    console.log('错误框结果:', result);
  } catch (error) {
    console.log('错误框错误:', error);
  }
}

async function testDelete() {
  try {
    const result = await MessageBox.delete({
      title: '删除确认',
      message: '您确定要删除这条记录吗？',
      subMessage: '删除后无法恢复，请谨慎操作',
    });
    console.log('删除框结果:', result);
  } catch (error) {
    console.log('删除框错误:', error);
  }
}

async function testNoCancel() {
  try {
    const result = await MessageBox.info({
      title: '仅确认框',
      message: '这个对话框只有确认按钮',
      subMessage: '没有取消按钮',
      showCancelButton: false,
    });
    console.log('仅确认框结果:', result);
  } catch (error) {
    console.log('仅确认框错误:', error);
  }
}

async function testCustomText() {
  try {
    const result = await MessageBox.confirm({
      title: '自定义按钮',
      message: '这是自定义按钮文字的对话框',
      subMessage: '按钮文字已修改',
      confirmButtonText: '我同意',
      cancelButtonText: '我拒绝',
    });
    console.log('自定义按钮结果:', result);
  } catch (error) {
    console.log('自定义按钮错误:', error);
  }
}

async function testLongMessage() {
  try {
    const result = await MessageBox.info({
      title: '长消息测试',
      message:
        '这是一个非常长的消息内容，用来测试对话框在处理长文本时的显示效果。这段文字包含了很多信息，目的是验证文本是否能够正确换行和显示。',
      subMessage:
        '这是一个同样很长的子消息，用来测试子消息的显示效果。子消息通常用来提供额外的详细信息或者操作指导。',
    });
    console.log('长消息结果:', result);
  } catch (error) {
    console.log('长消息错误:', error);
  }
}

async function testSequence() {
  console.log('开始连续弹出测试...');

  // 快速连续弹出
  setTimeout(() => MessageBox.info('第1个对话框'), 0);
  setTimeout(() => MessageBox.success('第2个对话框'), 100);
  setTimeout(() => MessageBox.warning('第3个对话框'), 200);

  console.log('连续弹出已触发，应该只显示最后一个');
}

function testCleanup() {
  console.log('执行清理操作...');
  MessageBox.destroy();

  // 检查DOM
  const containers = document.querySelectorAll('.el-overlay');
  console.log(`清理后剩余容器数量: ${containers.length}`);
}
</script>

<template>
  <div style="padding: 20px">
    <h2>重写后的函数式MessageBox测试</h2>

    <div style="margin-bottom: 20px">
      <h3>基础功能测试:</h3>
      <el-button @click="testInfo" type="primary">信息框 (info)</el-button>
      <el-button @click="testSuccess" type="success">
        成功框 (success)
      </el-button>
      <el-button @click="testWarning" type="warning">
        警告框 (warning)
      </el-button>
      <el-button @click="testError" type="danger">错误框 (error)</el-button>
      <el-button @click="testDelete" type="default">删除框 (delete)</el-button>
    </div>

    <div style="margin-bottom: 20px">
      <h3>特殊配置测试:</h3>
      <el-button @click="testNoCancel" type="info">无取消按钮</el-button>
      <el-button @click="testCustomText" type="primary">
        自定义按钮文字
      </el-button>
      <el-button @click="testLongMessage" type="default">长消息测试</el-button>
    </div>

    <div style="margin-bottom: 20px">
      <h3>连续测试:</h3>
      <el-button @click="testSequence" type="warning">连续弹出测试</el-button>
      <el-button @click="testCleanup" type="danger">清理测试</el-button>
    </div>

    <div
      style="
        padding: 16px;
        margin-top: 20px;
        background: #f0f9ff;
        border-radius: 4px;
      "
    >
      <h4>使用说明:</h4>
      <p>1. 点击各种按钮测试不同类型的MessageBox</p>
      <p>2. 新版本直接使用内联样式，不依赖Element Plus组件</p>
      <p>3. 支持点击遮罩关闭对话框</p>
      <p>4. 自动处理单例模式，避免重复创建</p>
    </div>
  </div>
</template>

<style scoped>
h2,
h3,
h4 {
  margin-bottom: 16px;
  color: #333;
}

.el-button {
  margin-right: 8px;
  margin-bottom: 8px;
}

p {
  margin: 8px 0;
  line-height: 1.6;
}
</style>
