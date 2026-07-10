<script setup lang="ts">
import { ArrowRight, House, SetUp, EditPen } from '@element-plus/icons-vue';
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Breadcrumb 面包屑
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        显示当前页面的层级结构，帮助用户返回之前的任意页面
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        最常用的面包屑展示
      </p>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/' }">门户首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/' }">门户管理</el-breadcrumb-item>
        <el-breadcrumb-item>门户编辑</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 区域2：图标分隔符 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图标分隔符
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        使用图标作为分隔符
      </p>
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item :to="{ path: '/' }">门户首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/' }">门户管理</el-breadcrumb-item>
        <el-breadcrumb-item>门户编辑</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 区域4：可配置分隔符 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可配置分隔符
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        自定义分隔符内容
      </p>
      <el-breadcrumb separator=">">
        <el-breadcrumb-item :to="{ path: '/' }">
          <div class="flex items-center gap-1">
            <el-icon><House /></el-icon>
            门户首页
          </div>
        </el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/' }">
          <div class="flex items-center gap-1">
            <el-icon><SetUp /></el-icon>
            门户管理
          </div>
        </el-breadcrumb-item>
        <el-breadcrumb-item>
          <div class="flex items-center gap-1">
            <el-icon><EditPen /></el-icon>
            门户编辑
          </div>
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
  </div>
</template>
