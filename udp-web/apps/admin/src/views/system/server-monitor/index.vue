<script setup lang="tsx">
import type {
  ServiceMonitor,
  ServiceMonitorListParams,
} from '#/api/server-monitor';

import { computed, onMounted, ref } from 'vue';

import { getServiceMonitorList } from '#/api/server-monitor';

import EchartsFree from './components/EchartsFree.vue';
import EchartsUse from './components/EchartsUse.vue';

const value1 = ref('');

const serverMonitorList = ref<ServiceMonitor[]>([]);
const tableData = computed(() => {
  return {
    cpu: serverMonitorList.value
      .map((item) => {
        return {
          usages: item.cpuUsageRate,
          time: item.createTime,
          free: item.cpuFreeCapacity,
        };
      })
      .reverse(),
    jvm: serverMonitorList.value
      .map((item) => {
        return {
          usages: item.jvmUsageRate,
          time: item.createTime,
          free: item.jvmFreeCapacity,
        };
      })
      .reverse(),
    mem: serverMonitorList.value
      .map((item) => {
        return {
          usages: item.memoryUsageRate,
          time: item.createTime,
          free: item.memoryFreeCapacity,
        };
      })
      .reverse(),
  };
});

const newData = computed(() => {
  return serverMonitorList.value[0] || {};
});

const dateChangeFn = async (val: null | string[]) => {
  let params: ServiceMonitorListParams | undefined;
  if (val && val.length > 0) {
    params = {
      startTime: val[0],
      endTime: val[1],
    };
  }
  serverMonitorList.value = await getServiceMonitorList(params);
};
onMounted(() => {
  dateChangeFn(null);
});
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-4">
    <div class="border-border border-b pb-4">
      <el-date-picker
        v-model="value1"
        type="datetimerange"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
        range-separator="To"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        @change="dateChangeFn"
      />
    </div>
    <div
      class="my-4 flex max-h-[330px] min-h-[330px] justify-around rounded border border-[#e0e0e0] pt-5"
    >
      <div class="w-[48%]">
        <EchartsUse :table-data="tableData" />
      </div>
      <div class="w-[48%]">
        <EchartsFree :table-data="tableData" />
      </div>
    </div>
    <div
      class="flex h-[353px] w-full justify-between rounded border border-[#e0e0e0]"
    >
      <div class="h-[313px] w-1/2 p-5">
        <span class="text-foreground mb-4 text-lg">磁盘信息</span>
        <div class="flex h-[80px] items-center">
          <img src="../../../assets/svgs/diskmsg.svg" alt="磁盘信息" />
          <div class="ml-3 h-full flex-1">
            <div class="my-3 flex items-center justify-between">
              <div>
                <span class="text-foreground text-sm">磁盘类型</span>
                <span class="text-muted-foreground pl-3">{{
                  newData.diskType || '--'
                }}</span>
              </div>
              <span class="text-foreground text-sm">{{
                `${newData.diskUsedCapacity} / ${newData.diskTotalCapacity} GB 已使用`
              }}</span>
            </div>
            <el-progress
              :text-inside="true"
              :stroke-width="20"
              :percentage="newData.diskUsageRate || 0"
            />
          </div>
        </div>
        <el-descriptions direction="vertical" :column="2" border>
          <el-descriptions-item label="磁盘总容量">
            {{ `${newData.diskTotalCapacity} GB` || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="磁盘空闲容量">
            {{ `${newData.diskFreeCapacity} GB` || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="磁盘已使用容量">
            {{ `${newData.diskUsedCapacity} GB` || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="磁盘资源的使用率">
            {{ `${newData.diskUsageRate} %` || '--' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <div class="h-[313px] w-1/2 p-5">
        <span class="text-foreground mb-4 text-lg">主机信息</span>
        <div class="flex h-[80px] items-center">
          <img src="../../../assets/svgs/contentmsg.svg" alt="主机信息" />
          <div class="ml-3 flex-1">
            <div class="my-3 flex items-center">
              <span class="text-foreground text-sm">主机名称</span>
              <span class="text-muted-foreground pl-3">{{
                newData.hostName || '--'
              }}</span>
            </div>
          </div>
        </div>
        <el-descriptions direction="vertical" :column="2" border>
          <el-descriptions-item label="主机IP">
            {{ newData.hostIp || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="主机类型">
            {{ newData.hostType || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="显卡类型">
            {{ newData.graphicsCardType || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="所在路径">
            {{ newData.currentPaths || '--' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-collapse-item__header) {
  @apply bg-[#f8f8f9] pl-3 text-base text-[#606266];
}
</style>
