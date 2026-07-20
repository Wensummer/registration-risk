<template>
  <MainContainer>
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        @search="search"
        @reset="reset"
      />
    </template>
    <Table
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      show-pagination
      @refresh="refresh"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    />
  </MainContainer>
</template>

<script setup lang="ts">
import type { SearchItemConfig } from '@udp/component-ui'

import { h } from 'vue'

import { Search, Table, useTable } from '@udp/component-ui'

import { MainContainer } from '#/components/main-container'

import { ElTag } from 'element-plus'

import { pageMsgByMsgId } from '#/api/msg'

// 定义 props
const props = defineProps<{
  msgId?: string | number
}>()


// 搜索配置
const searchItems: SearchItemConfig[] = [
  {
    prop: 'nickName',
    label: '用户名',
    type: 'input',
    props: {
      placeholder: '请输入用户名进行查询',
      clearable: true,
    },
  },
]

// 表格列配置
const columns = [
  {
    prop: 'nickName',
    label: '用户名',
    width: 200,
  },
  {
    prop: 'status',
    label: '状态',
    width: 120,
    render: ({ row }: { row: any }) => {
      return h(ElTag, {
        type: row.readStatus === 1 ? 'success' : 'danger',
      }, () => row.readStatus === 1 ? '已读' : '未读')
    },
  },
  {
    prop: 'readTime',
    label: '已读时间',
  },
]

// 使用 useTable hook
const {
  data,
  loading,
  pagination,
  searchParams,
  search,
  reset,
  refresh,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api: {
    list: (params: any) => pageMsgByMsgId({
      current: params.current,
      size: params.size,
      model: {
        msgId: props.msgId,
        nickName: params.model?.nickName || ''
      }
    })
  },
  initParams: {
    nickName: '',
  },
  immediate: true, // 改为 false，等待 msgId 传入后再加载
})

// 初始化方法
const init = () => {
  // 重置搜索参数
  searchParams.value = {
    nickName: '',
  }
  refresh()
}

// 清除数据方法
const clearData = () => {
  // 重置搜索参数
  searchParams.value = {
    nickName: '',
  }

  // 清空数据
  data.value = []
}

// 暴露方法
defineExpose({
  refresh,
  clearData,
  init
})
</script>

