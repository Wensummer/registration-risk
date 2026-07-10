<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import CrontabDay from './day.vue';
import CrontabHour from './hour.vue';
import CrontabMin from './min.vue';
import CrontabMonth from './month.vue';
import CrontabResult from './result.vue';
import CrontabSecond from './second.vue';
import CrontabWeek from './week.vue';
import CrontabYear from './year.vue';

const props = defineProps({
  hideComponent: {
    type: Array,
    default: () => [],
  },
  expression: {
    type: String,
    default: '',
  },
});

type CronType = 'day' | 'hour' | 'min' | 'month' | 'second' | 'week' | 'year';

const tabTitles = ref(['秒', '分钟', '小时', '日', '月', '周', '年']);
const hideComponentOwn = ref<any[]>([]);
const expressionOwn = ref('');
const crontabValueObj = ref<Record<CronType, string>>({
  second: '*',
  min: '*',
  hour: '*',
  day: '*',
  month: '*',
  week: '?',
  year: '',
});
const crontabValueString = computed(() => {
  const obj = crontabValueObj.value;
  const yearSuffix = obj.year === '' ? '' : ` ${obj.year}`;
  return `${obj.second} ${obj.min} ${obj.hour} ${obj.day} ${obj.month} ${obj.week}${yearSuffix}`;
});

watch(expressionOwn, () => resolveExp());
function shouldHide(key: any) {
  return !(hideComponentOwn.value && hideComponentOwn.value.includes(key));
}
function resolveExp() {
  // 反解析 表达式
  if (expressionOwn.value) {
    const arr = expressionOwn.value.split(/\s+/);
    if (arr.length >= 6) {
      // 6 位以上是合法表达式
      const obj = {
        second: arr[0] || '',
        min: arr[1] || '',
        hour: arr[2] || '',
        day: arr[3] || '',
        month: arr[4] || '',
        week: arr[5] || '',
        year: arr[6] || '',
      };
      crontabValueObj.value = {
        ...obj,
      };
    }
  } else {
    // 没有传入的表达式 则还原
    clearCron();
  }
}
// 由子组件触发，更改表达式组成的字段值
function updateCrontabValue(name: CronType, value: string) {
  crontabValueObj.value[name] = value;
}
// 表单选项的子组件校验数字格式（通过-props传递）
function checkNumber(value: number, minLimit: number, maxLimit: number) {
  // 检查必须为整数
  value = Math.floor(value);
  if (value < minLimit) {
    value = minLimit;
  } else if (value > maxLimit) {
    value = maxLimit;
  }
  return value;
}
function clearCron() {
  // 还原选择项
  crontabValueObj.value = {
    second: '*',
    min: '*',
    hour: '*',
    day: '*',
    month: '*',
    week: '?',
    year: '',
  };
}
onMounted(() => {
  expressionOwn.value = props.expression;
  hideComponentOwn.value = props.hideComponent;
});

defineExpose({
  clearCron,
  crontabValueString: () => crontabValueString.value,
});
</script>

<template>
  <div>
    <el-tabs type="border-card">
      <el-tab-pane label="秒" v-if="shouldHide('second')">
        <CrontabSecond
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>

      <el-tab-pane label="分钟" v-if="shouldHide('min')">
        <CrontabMin
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>

      <el-tab-pane label="小时" v-if="shouldHide('hour')">
        <CrontabHour
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>

      <el-tab-pane label="日" v-if="shouldHide('day')">
        <CrontabDay
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>

      <el-tab-pane label="月" v-if="shouldHide('month')">
        <CrontabMonth
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>

      <el-tab-pane label="周" v-if="shouldHide('week')">
        <CrontabWeek
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>

      <el-tab-pane label="年" v-if="shouldHide('year')">
        <CrontabYear
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
        />
      </el-tab-pane>
    </el-tabs>

    <div class="popup-main bg-white dark:bg-[#1c1e23]">
      <div class="popup-result">
        <p
          class="title cron-title bg-white dark:bg-[#1c1e23] dark:text-gray-300"
        >
          时间表达式
        </p>
        <table>
          <thead>
            <tr>
              <th v-for="item of tabTitles" :key="item">{{ item }}</th>
              <th>Cron 表达式</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <span v-if="crontabValueObj.second.length < 10">{{
                  crontabValueObj.second
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.second"
                  placement="top"
                >
                  <span>{{ crontabValueObj.second }}</span>
                </el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.min.length < 10">{{
                  crontabValueObj.min
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.min"
                  placement="top"
                >
                  <span>{{ crontabValueObj.min }}</span>
                </el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.hour.length < 10">{{
                  crontabValueObj.hour
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.hour"
                  placement="top"
                >
                  <span>{{ crontabValueObj.hour }}</span>
                </el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.day.length < 10">{{
                  crontabValueObj.day
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.day"
                  placement="top"
                >
                  <span>{{ crontabValueObj.day }}</span>
                </el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.month.length < 10">{{
                  crontabValueObj.month
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.month"
                  placement="top"
                >
                  <span>{{ crontabValueObj.month }}</span>
                </el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.week.length < 10">{{
                  crontabValueObj.week
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.week"
                  placement="top"
                >
                  <span>{{ crontabValueObj.week }}</span>
                </el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.year.length < 10">{{
                  crontabValueObj.year
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.year"
                  placement="top"
                >
                  <span>{{ crontabValueObj.year }}</span>
                </el-tooltip>
              </td>
              <td class="result">
                <span v-if="crontabValueString.length < 90">{{
                  crontabValueString
                }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueString"
                  placement="top"
                >
                  <span>{{ crontabValueString }}</span>
                </el-tooltip>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <CrontabResult :ex="crontabValueString" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.pop_btn {
  margin-top: 20px;
  text-align: center;
}

.popup-main {
  position: relative;
  margin: 10px auto;
  overflow: hidden;
  font-size: 12px;
  border-radius: 5px;
}

.popup-title {
  padding-top: 6px;
  overflow: hidden;
  line-height: 34px;
  background: #f2f2f2;
}

:global(.dark .popup-title)  {
  background: #2d3035;
}

.popup-result {
  position: relative;
  box-sizing: border-box;
  padding: 15px 10px 10px;
  margin: 25px auto;
  line-height: 24px;
  border: 1px solid #ccc;
}

:global(.dark .popup-result)  {
  border-color: #3a3a3a;
}

.popup-result .title {
  position: absolute;
  top: -28px;
  left: 50%;
  width: 140px;
  margin-left: -70px;
  font-size: 14px;
  line-height: 30px;
  text-align: center;
}

/* 全局样式，确保能覆盖所有scoped样式 */
:global(.cron-title) {
  background-color: white !important;
}

:global(.dark .cron-title) {
  color: #e0e0e0 !important;
  background-color: #1c1e23 !important;
}

.popup-result table {
  width: 100%;
  margin: 0 auto;
  text-align: center;
}

:global(.dark .popup-result table th) {
  color: #e0e0e0;
}

.popup-result table td:not(.result) {
  width: 3.5rem;
  min-width: 3.5rem;
  max-width: 3.5rem;
}

.popup-result table span {
  display: block;
  width: 100%;
  height: 30px;
  overflow: hidden;
  font-family: arial, sans-serif;
  line-height: 30px;
  white-space: nowrap;
  border: 1px solid #e8e8e8;
}

:global(.dark .popup-result table span) {
  color: #d1d5db;
  border-color: #3a3a3a;
}

.popup-result-scroll {
  height: 10em;
  overflow-y: auto;
  font-size: 12px;
  line-height: 24px;
}
</style>
