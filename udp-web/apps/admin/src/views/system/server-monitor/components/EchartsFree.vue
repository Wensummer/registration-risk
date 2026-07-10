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
const colorData = ref(['#2F6CED', '#5989F1', '#ACC4F8']);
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
    cpu: 'CPU空闲容量',
    mem: '内存空闲容量',
    jvm: 'jvm空闲容量',
  };
  const seriesData = Object.keys(unref(props).tableData!).reduce(
    (pre: any[], key, index) => {
      const itemData = unref(props).tableData![key]; // Array
      const data = itemData.map((item) => item.free);
      pre.push({
        name: keyVal[key],
        type: 'bar',
        itemStyle: {
          color: colorData.value[index],
        },
        data,
        barGap: '12%',
      });
      return pre;
    },
    [],
  );
  const xAxisData = unref(props)
    .tableData!.cpu.map((item) => item.time)
    .splice(-7, 7);
  const newxAxisData = xAxisData.map((item) => {
    return item.substr(5, item.length - 8);
  });
  const option = {
    title: {
      text: '',
    },
    tooltip: {
      trigger: 'axis',
      formatter:
        // '{b0}<br/>{a0}: {c0}%<br/>{a1}: {c1}%<br/>{a2}: {c2}%<br/>'
        '',
    },
    legend: {
      data: ['CPU空闲容量', '内存空闲容量', 'jvm空闲容量'],
    },
    // dataZoom: [
    //   {
    //     type: 'inside',
    //     startValue: 0,
    //     endValue: 100
    //   },
    //   {
    //     startValue: 0,
    //     endValue: 100
    //   }
    // ],
    grid: {
      left: '4%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: newxAxisData,
    },
    yAxis: {
      type: 'value',
    },
    series: seriesData,
  };
  return option;
};
onMounted(() => {});
</script>

<template>
  <div style="width: 100%; height: 90%" ref="chartDom"></div>
</template>
