<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Delete, Edit } from '@element-plus/icons-vue';

const confirm = (event: MouseEvent) => {
  ElMessage.success('点击了确认');
};

const cancel = (event: MouseEvent) => {
  ElMessage.info('点击了取消');
};

const confirm1 = () => {
  ElMessage.success('点击了确认');
};

const cancel1 = () => {
  ElMessage.info('点击了取消');
};

const handleDelete = (index: number, row: any) => {
  ElMessage.success('删除了');
};

const tableData = [
  { date: '2016-05-02', name: '王小虎', address: '上海市普陀区金沙江路 1518 弄' },
  { date: '2016-05-04', name: '王小虎', address: '上海市普陀区金沙江路 1517 弄' },
  { date: '2016-05-01', name: '王小虎', address: '上海市普陀区金沙江路 1519 弄' },
  { date: '2016-05-03', name: '王小虎', address: '上海市普陀区金沙江路 1516 弄' },
];
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Popconfirm 气泡确认框 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        点击元素，弹出气泡确认框
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Popconfirm 的属性与 Popover 很类似，因此对于重复属性，请参考 Popover 的文档，此处不做罗列。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#626AEF"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#626AEF"
          title="Are you sure to delete this?"
          @confirm="confirm1"
          @cancel="cancel1"
        >
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#626AEF"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#626AEF"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
        </UdpPopconfirm>
      </div>
    </div>

    <!-- 区域2：自定义 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以在 Popconfirm 中自定义内容。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpPopconfirm width="300" title="Are you sure to delete this?">
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
          <div>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
          </div>
        </UdpPopconfirm>

        <UdpPopconfirm width="300" title="Are you sure to delete this?">
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
          <div>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
          </div>
        </UdpPopconfirm>

        <UdpPopconfirm width="300" title="Are you sure to delete this?">
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
          <div>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
          </div>
        </UdpPopconfirm>

        <UdpPopconfirm width="300" title="Are you sure to delete this?">
          <template #reference>
            <UdpButton>删除</UdpButton>
          </template>
          <div>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
            <p>Are you sure to delete this?</p>
          </div>
        </UdpPopconfirm>
      </div>
    </div>

    <!-- 区域3：嵌套在表格中使用 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        嵌套在表格中使用
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">在实际场景中，Popconfirm 通常会和表格一起使用，下面是一个示例。</p>

      <UdpTable :data="tableData" style="width: 100%" border>
        <UdpTableColumn prop="date" label="日期" width="180" />
        <UdpTableColumn prop="name" label="姓名" width="180" />
        <UdpTableColumn prop="address" label="地址" />
        <UdpTableColumn label="操作" width="200">
          <template #default="scope">
            <UdpPopconfirm
              confirm-button-text="确认"
              cancel-button-text="取消"
              :icon="Delete"
              icon-color="#626AEF"
              title="Are you sure to delete this?"
              @confirm="handleDelete(scope.$index, scope.row)"
            >
              <template #reference>
                <UdpButton type="danger" :icon="Delete" circle />
              </template>
            </UdpPopconfirm>
          </template>
        </UdpTableColumn>
      </UdpTable>
    </div>

    <!-- 区域4：不同的触发方式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同的触发方式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以设置不同的触发方式，例如点击、悬停等。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          trigger="click"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>点击触发</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          trigger="hover"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>悬停触发</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          trigger="focus"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>聚焦触发</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          trigger="contextmenu"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>右键触发</UdpButton>
          </template>
        </UdpPopconfirm>
      </div>
    </div>

    <!-- 区域5：不同的位置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同的位置
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以设置不同的弹出位置，例如上方、下方、左侧、右侧等。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <div class="flex flex-col gap-3">
          <UdpPopconfirm
            confirm-button-text="确认"
            cancel-button-text="取消"
            title="Are you sure to delete this?"
            placement="top"
            @confirm="confirm"
            @cancel="cancel"
          >
            <template #reference>
              <UdpButton>上方</UdpButton>
            </template>
          </UdpPopconfirm>
        </div>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          placement="bottom"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>下方</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          placement="left"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>左侧</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          title="Are you sure to delete this?"
          placement="right"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>右侧</UdpButton>
          </template>
        </UdpPopconfirm>
      </div>
    </div>

    <!-- 区域6：不同的颜色 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同的颜色
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以设置不同的图标颜色，使其更加符合你的设计风格。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#626AEF"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>紫色</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#409EFF"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>蓝色</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#67C23A"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>绿色</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#E6A23C"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>橙色</UdpButton>
          </template>
        </UdpPopconfirm>

        <UdpPopconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          :icon="Edit"
          icon-color="#F56C6C"
          title="Are you sure to delete this?"
          @confirm="confirm"
          @cancel="cancel"
        >
          <template #reference>
            <UdpButton>红色</UdpButton>
          </template>
        </UdpPopconfirm>
      </div>
    </div>
  </div>
</template>
