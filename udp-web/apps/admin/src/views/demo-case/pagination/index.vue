<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 基础分页
const currentPage1 = ref(1);
const currentPage2 = ref(1);
const currentPage3 = ref(1);
const currentPage4 = ref(1);
const currentPage5 = ref(1);

// 每页显示条数
const pageSize = ref(10);
const pageSizes = ref([10, 20, 50, 100]);

// 总条数
const total = ref(100);

// 带有背景色的分页
const currentPageWithBg = ref(1);

// 完整功能的分页
const currentPageComplete = ref(1);
const pageSizeComplete = ref(10);
const totalComplete = ref(500);

// 事件处理
const handleCurrentChange = (val: number) => {
  ElMessage.success(`当前页：${val}`);
  console.log('当前页：', val);
};

const handleSizeChange = (val: number) => {
  ElMessage.success(`每页 ${val} 条`);
  console.log('每页条数：', val);
};

const handlePrevClick = () => {
  ElMessage.info('点击了上一页');
};

const handleNextClick = () => {
  ElMessage.info('点击了下一页');
};

// 快速跳转
const currentPageJump = ref(1);
const currentPageJumpValue = ref('');

const handleJump = () => {
  const page = Number.parseInt(currentPageJumpValue.value);
  if (page >= 1 && page <= 50) {
    currentPageJump.value = page;
    ElMessage.success(`跳转到第 ${page} 页`);
  } else {
    ElMessage.warning('请输入有效的页码');
  }
};

// 简洁模式
const currentPageSimple = ref(1);
const totalSimple = ref(50);

// 折叠分页
const currentPageFold = ref(1);
const totalFold = ref(1000);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Pagination 分页 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        当数据量过多时，使用分页分解数据
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        基础的分页展示
      </p>
      <div class="space-y-4">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-regular))]">
            上一页、页码、下一页
          </h4>
          <UdpPagination
            layout="prev, pager, next"
            :total="total"
            :page-size="pageSize"
            v-model:current-page="currentPage1"
            @current-change="handleCurrentChange"
          />
        </div>

        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-regular))]">
            带总数
          </h4>
          <UdpPagination
            layout="total, prev, pager, next"
            :total="total"
            :page-size="pageSize"
            v-model:current-page="currentPage2"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>

    <!-- 区域2：带背景色 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带背景色
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 background 属性为分页按钮添加背景色
      </p>
      <UdpPagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        v-model:current-page="currentPageWithBg"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 区域3：完整功能 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        完整功能
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        包含总数、每页条数选择器、跳转等完整功能
      </p>
      <div class="space-y-4">
        <UdpPagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalComplete"
          :page-sizes="pageSizes"
          :page-size="pageSizeComplete"
          v-model:current-page="currentPageComplete"
          v-model:page-size="pageSizeComplete"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        />
        <UdpPagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalComplete"
          :page-sizes="pageSizes"
          :page-size="pageSizeComplete"
          v-model:current-page="currentPageComplete"
          v-model:page-size="pageSizeComplete"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <!-- 区域4：每页显示条数选择器 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        每页显示条数选择器
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        可切换每页显示的条数
      </p>
      <div class="flex items-center gap-4 flex-wrap">
        <span class="text-sm text-[hsl(var(--foreground-secondary))]">每页显示：</span>
        <UdpPagination
          layout="sizes, prev, pager, next"
          :total="total"
          :page-sizes="pageSizes"
          :page-size="pageSize"
          v-model:current-page="currentPage3"
          v-model:page-size="pageSize"
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <!-- 区域5：跳转到某页 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        跳转到某页
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        快速跳转到指定页码
      </p>
      <div class="space-y-4">
        <!-- 内置跳转 -->
        <UdpPagination
          background
          layout="prev, pager, next, jumper"
          :total="100"
          :page-size="10"
          v-model:current-page="currentPageJump"
        />

        <!-- 自定义跳转 -->
        <div class="flex items-center gap-3">
          <UdpPagination
            background
            layout="prev, pager, next"
            :total="totalSimple"
            :page-size="10"
            v-model:current-page="currentPageSimple"
          />
          <div class="flex items-center gap-2">
            <UdpInput
              v-model="currentPageJumpValue"
              placeholder="页码"
              style="width: 60px"
              @keyup.enter="handleJump"
            />
            <UdpButton @click="handleJump">跳转</UdpButton>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域6：事件 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        事件
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        点击上一页、下一页时的触发事件
      </p>
      <UdpPagination
        background
        layout="prev, pager, next"
        :total="50"
        :page-size="10"
        v-model:current-page="currentPage4"
        @prev-click="handlePrevClick"
        @next-click="handleNextClick"
      />
    </div>

    <!-- 区域7：简洁模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        简洁模式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        只显示上一页、下一页和页码
      </p>
      <UdpPagination
        background
        layout="prev, pager, next"
        :total="totalSimple"
        :page-size="10"
        v-model:current-page="currentPageSimple"
        small
      />
    </div>

    <!-- 区域8：小型分页 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        小型分页
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 small 属性使用小型分页
      </p>
      <div class="space-y-4">
        <div>
          <UdpPagination
            small
            background
            layout="total, prev, pager, next"
            :total="50"
            v-model:current-page="currentPage5"
          />
        </div>
        <div>
          <UdpPagination
            small
            background
            layout="prev, pager, next"
            :total="50"
            v-model:current-page="currentPage5"
          />
        </div>
      </div>
    </div>

    <!-- 区域9：折叠 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        折叠
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        当页数过多时，会自动折叠多余的页码
      </p>
      <UdpPagination
        background
        layout="prev, pager, next"
        :total="totalFold"
        :page-size="10"
        v-model:current-page="currentPageFold"
      />
    </div>

    <!-- 区域10：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 disabled 属性禁用分页
      </p>
      <UdpPagination
        background
        layout="prev, pager, next"
        :total="50"
        :page-size="10"
        disabled
      />
    </div>

    <!-- 区域11：只有页码 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        只有页码
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        只显示页码，不显示上一页下一页按钮
      </p>
      <UdpPagination
        background
        layout="pager"
        :total="50"
        :page-size="10"
      />
    </div>
  </div>
</template>
