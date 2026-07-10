<script setup lang="tsx">
import { onMounted, ref, unref, watch } from 'vue';

import * as echarts from 'echarts';

//
const props = defineProps({
  tableData: {
    type: Object,
    require: true,
  },
});
watch(
  () => unref(props).tableData,
  () => {
    init();
  },
  { deep: true },
);
const colorData = ref([
  ['rgba(195, 212, 250,0.8)', 'rgba(195, 212, 250,0.2)'],
  ['rgba(201, 233, 198,0.8)', 'rgba(201, 233, 198,0.2)'],
  ['rgba(248, 220, 204,0.8)', 'rgba(248, 220, 204,0.2)'],
]);
const chartDom = ref(null);
const init = () => {
  const mychart = echarts.init(chartDom.value);
  mychart.setOption(getOption());
  window.addEventListener('resize', () => {
    mychart.resize();
  });
};
const getOption = () => {
  const keyVal = {
    cpu: 'CPU使用率',
    mem: '内存使用率',
    jvm: 'jvm使用率',
  };
  const seriesData = Object.keys(unref(props).tableData!).reduce(
    (pre: any[], key, index) => {
      const itemData = unref(props).tableData![key]; // Array
      const data = itemData.map((item) => item.usages);
      pre.push({
        name: keyVal[key],
        type: 'line',
        smooth: true,
        symbol: 'none',
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: colorData.value[index][0],
            },
            {
              offset: 1,
              color: colorData.value[index][1],
            },
          ]),
        },
        data,
      });
      return pre;
    },
    [],
  );
  const xAxisData = unref(props).tableData?.cpu.map((item) => item.time);
  const newxAxisData = xAxisData.map((item) => {
    return item.substr(5, item.length - 8);
  });
  const option = {
    title: {
      text: '',
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}<br/>{a0}: {c0}%<br/>{a1}: {c1}%<br/>{a2}: {c2}%<br/>',
    },
    legend: {
      data: ['CPU使用率', '内存使用率', 'jvm使用率'],
    },
    dataZoom: [
      {
        type: 'inside',
        startValue: 0,
        endValue: 100,
      },
      {
        startValue: 0,
        endValue: 100,
      },
    ],
    grid: {
      left: '4%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: newxAxisData,
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        show: true,
        interval: 'auto',
        formatter: '{value} %', // 纵坐标百分比
      },
    },
    series: seriesData,
  };
  return option;
};
//
onMounted(() => {});
</script>

<template>
  <div style="width: 100%; height: 90%" ref="chartDom"></div>
</template>
