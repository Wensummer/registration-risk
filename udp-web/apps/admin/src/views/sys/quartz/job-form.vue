<script setup lang="tsx">
import { computed, onMounted, reactive, ref, unref, watch } from 'vue';

import { Dialog, Icon } from '@udp/component-ui';

import { ElForm, ElMessage } from 'element-plus';

import { create, update } from '#/api/quartz';

import Crontab from './cron/index.vue';

const props = defineProps<{
  editData?: any;
}>();
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);

export type TaskDataType = {
  cronExpression?: string;
  id?: string;
  invokeTarget?: string;
  jobConcurrent?: string;
  jobGroup?: string;
  jobName?: string;
  jobStatus?: string;
  misfirePolicy?: string;
};

const misfirePolicyList = reactive([
  { label: '立即执行', value: '0' },
  { label: '执行一次', value: '1' },
  { label: '放弃执行', value: '2' },
]);
const concurrentList = reactive([
  { label: '允许', value: '0' },
  { label: '禁止', value: '1' },
]);

const statusList = reactive([
  { label: '正常', value: '0' },
  { label: '暂停', value: '1' },
]);

const jobGroups = reactive([
  { itemValue: '默认', itemCode: '1' },
  { itemValue: '系统', itemCode: '2' },
]);

const formData = reactive({
  cronExpression: '',
  id: null,
  invokeTarget: '',
  jobConcurrent: '1',
  jobGroup: '',
  jobName: '',
  jobStatus: '1',
  misfirePolicy: '2',
});

const rules = reactive({
  jobName: [
    { required: true, message: '请输入任务名称' },
    {
      pattern: /^[\u4E00-\u9FA5a-z0-9]+$/i,
      message: '仅支持中文，英文字母和数字',
    },
    { max: 60, message: '任务名称不可以超过64个字符' },
  ],
  jobGroup: [{ required: true, message: '请选择任务组名' }],
  invokeTarget: [
    { required: true, message: '请输入调用方法' },
    { max: 500, message: '调用目标字符串长度不能超过500个字符' },
  ],
  cronExpression: [
    { required: true, message: '请输入cron表达式' },
    { max: 255, message: 'Cron执行表达式不能超过255个字符' },
  ],
});

const cronVisible = ref(false);
const cronLoading = ref(false);
const cronTitle = ref('');
const expression = ref('');

/** cron表达式按钮操作 */
const handleShowCron = () => {
  expression.value = formData.cronExpression || '';
  cronVisible.value = true;
};
declare type ComponentRef<T> = InstanceType<T>;
/** 确定后回传值 */
const crontabRef = ref<ComponentRef<typeof Crontab>>();
const crontabFill = async () => {
  formData.cronExpression = await unref(crontabRef)?.crontabValueString();
  cronVisible.value = false;
};
const resetCron = async () => {
  unref(crontabRef)?.clearCron();
};

const formRef = ref<ComponentRef<typeof ElForm>>();

const handleSubmit = async () => {
  try {
    loading.value = true;
    // 表单验证
    const valid = await unref(formRef)?.validate();
    if (!valid) {
      return false;
    }
    const submitData = {
      ...formData,
    };
    // 模拟API调用
    const res = await (isEdit.value ? update(submitData) : create(submitData));
    console.log(res);
    if (res) {
      ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
      return true;
    } else {
      ElMessage.error(res.message || '操作失败');
      return false;
    }
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

const initTask = () => {
  initFormData(props?.editData);
};

// 初始化表单数据
const initFormData = (data?: any) => {
  if (data?.id) {
    // 保持响应式，逐个属性赋值
    Object.assign(formData, {
      cronExpression: data.cronExpression || '',
      id: data.id || null,
      invokeTarget: data.invokeTarget || '',
      jobConcurrent: data.jobConcurrent || '',
      jobGroup: data.jobGroup || '',
      jobName: data.jobName || '',
      jobStatus: data.jobStatus || '',
      misfirePolicy: data.misfirePolicy || '',
    });
  } else {
    // 重置表单数据
    Object.assign(formData, {
      cronExpression: '',
      id: null,
      invokeTarget: '',
      jobConcurrent: '1',
      jobGroup: '',
      jobName: '',
      jobStatus: '1',
      misfirePolicy: '2',
    });
  }
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    console.log('编辑数据变化:', newData);
    initFormData(newData);
  },
  { immediate: true, deep: true },
);

onMounted(() => {
  initTask();
});

defineExpose({
  handleSubmit,
});
</script>

<template>
  <el-form :model="formData" ref="formRef" :rules="rules" label-width="auto">
    <el-form-item prop="jobName" label="任务名称">
      <el-input v-model.trim="formData.jobName" placeholder="请输入任务名称" />
    </el-form-item>
    <el-form-item prop="jobGroup" label="任务分组">
      <el-select
        v-model="formData.jobGroup"
        placeholder="请选择任务组名"
        clearable
        :show-arrow="false"
      >
        <el-option
          v-for="item in jobGroups"
          :value="item.itemCode.toLocaleString()"
          :key="item.itemCode.toLocaleString()"
          :label="item.itemValue"
        >
          {{ item.itemValue }}
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item prop="invokeTarget" label="调用方法">
      <template #label>
        <div class="flex items-center gap-1">
          调用方法
          <el-tooltip placement="top">
            <template #content>
              <div>
                Bean调用示例：biyiTask.biyiParams('biyi')
                <br />Class类调用示例：com.ctsi.ssdc.quartz.task.TestTask.biyiParams('biyi')
                <br />参数说明：支持字符串，布尔类型，长整型，浮点型，整型
              </div>
            </template>
            <Icon
              class="m-l-1 vertical--15%"
              name="ep:question-filled"
              color="var(--app-question-color)"
            />
          </el-tooltip>
        </div>
      </template>
      <el-input
        v-model.trim="formData.invokeTarget"
        placeholder="请输入调用目标字符串"
      />
    </el-form-item>
    <el-form-item prop="cronExpression" label="cron表达式">
      <el-input
        v-model.trim="formData.cronExpression"
        placeholder="请输入cron表达式"
      >
        <template #append>
          <el-button type="primary" @click="handleShowCron">
            生成表达式
            <Icon class="ml-1" name="tdesign:time" />
          </el-button>
        </template>
      </el-input>
    </el-form-item>
    <el-form-item prop="misfirePolicy" label="错误策略">
      <el-radio-group v-model="formData.misfirePolicy">
        <el-radio
          v-for="item in misfirePolicyList"
          :label="item.value"
          :key="item.value"
        >
          <span>{{ item.label }}</span>
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item prop="concurrent" label="是否并发">
      <el-radio-group v-model="formData.jobConcurrent">
        <el-radio
          v-for="item in concurrentList"
          :label="item.value"
          :key="item.value"
        >
          <span>{{ item.label }}</span>
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item prop="concurrent" label="状态">
      <el-radio-group v-model="formData.jobStatus">
        <el-radio
          v-for="item in statusList"
          :label="item.value"
          :key="item.value"
        >
          <span>{{ item.label }}</span>
        </el-radio>
      </el-radio-group>
    </el-form-item>
  </el-form>
  <Dialog
    v-model="cronVisible"
    title="生成表达式"
    icon="mdi:timer-cog"
    width="50%"
    max-height="70vh"
  >
    <Crontab ref="crontabRef" :expression="expression" />
    <template #footer>
      <el-button @click="cronVisible = false">取消</el-button>
      <el-button type="warning" @click="resetCron">重置</el-button>
      <el-button type="primary" :loading="cronLoading" @click="crontabFill">
        确定
      </el-button>
    </template>
  </Dialog>
</template>

