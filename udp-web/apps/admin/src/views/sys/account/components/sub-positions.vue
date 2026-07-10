<script setup lang="ts">
import type { AccountSubPosition } from '#/api/account/types';

import { ref, watch } from 'vue';

import { Icon } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { listDepartment } from '#/api/department';
import { getPostListByDepartId } from '#/api/post';

interface SubPositionFormItem extends AccountSubPosition {
  error?: string;
  postError?: string;
  postList?: any[];
  cacheData?: { departName: string; id: string }[];
}

const props = defineProps<{
  mainDepartmentId?: string;
  model?: AccountSubPosition[];
}>();

const treeSelectRef = ref<any[]>([]);

const treeProps = {
  children: 'children',
  label: 'departName',
  value: 'id',
  isLeaf: 'isLeaf',
  disabled: (data: any) => {
    return data.id === props.mainDepartmentId;
  },
};

const subPositions = ref<SubPositionFormItem[]>([]);

watch(
  () => props.mainDepartmentId,
  (newVal) => {
    if (newVal) {
      subPositions.value.forEach((item) => {
        if (item.subDepartmentId === newVal) {
          item.subDepartmentId = '';
          item.subDepartmentName = '';
          item.subPostIds = [];
          item.error = '请选择附属组织';
        }
      });
    }
  },
);

// 加载部门树数据
const loadNode = (node: any, resolve: (data: any[]) => void) => {
  listDepartment({ departId: (node as any)?.data?.id, status: 1 }).then(
    (res) => {
      resolve(
        res?.length > 0
          ? res.map((item: any) => {
              return {
                ...item,
                isLeaf: !item.hasChild,
              };
            })
          : [],
      );
    },
  );
};

const handleAddSubPosition = () => {
  if (!props.mainDepartmentId) {
    ElMessage.error('请先选择主组织');
    return;
  }
  // 校验当前附属机构是否为空
  if (!validate()) {
    return;
  }

  subPositions.value.push({
    subDepartmentId: '',
    subDepartmentName: '',
    subPostIds: [],
  });
};

const validate = () => {
  let flag = true;
  const departmentIds = new Set();

  subPositions.value.forEach((item, index) => {
    // 检查是否选择了部门
    if (!item.subDepartmentId) {
      item.error = '请先选择附属机构';
      flag = false;
      return;
    }

    // 检查是否与主组织重复
    if (item.subDepartmentId === props.mainDepartmentId) {
      item.error = '附属组织不能与主组织相同';
      flag = false;
      return;
    }

    // 检查是否重复选择
    if (departmentIds.has(item.subDepartmentId)) {
      item.error = '附属组织不能重复选择';
      flag = false;
      return;
    }

    departmentIds.add(item.subDepartmentId);
    item.error = '';
  });

  return flag;
};

const handleDepartmentChange = async (
  item: SubPositionFormItem,
  index: number,
) => {
  if (item.subDepartmentId) {
    // 检查是否与主组织重复
    if (item.subDepartmentId === props.mainDepartmentId) {
      item.error = '附属组织不能与主组织相同';
      item.subDepartmentId = '';
      item.subDepartmentName = '';
      return;
    }

    // 检查是否与其他附属组织重复
    const isDuplicate = subPositions.value.some(
      (pos, idx) =>
        idx !== index && pos.subDepartmentId === item.subDepartmentId,
    );

    if (isDuplicate) {
      item.error = '附属组织不能重复选择';
      item.subDepartmentId = '';
      item.subDepartmentName = '';
      return;
    }

    item.subDepartmentName = treeSelectRef.value[index].getNode(
      item.subDepartmentId,
    )?.label;
    item.error = '';
    item.subPostIds = [];
    item.postList = await loadPostList(item.subDepartmentId);
  }
};

const loadPostList = async (id: string) => {
  try {
    const res = await getPostListByDepartId(id);
    return res.map((item: any) => ({
      label: item.postName,
      value: item.id,
    }));
  } catch (error) {
    console.error(error);
    return [];
  }
};

const handlePostChange = (item: SubPositionFormItem) => {
  item.postError = '';
  if (item.subPostIds?.length > 0) {
    item.postError = '';
  }
};

const initPostList = async () => {
  subPositions.value?.forEach(async (item) => {
    item.postList = item.subDepartmentId
      ? await loadPostList(item.subDepartmentId)
      : [];
  });
};

const handleDeleteSubPosition = (index: number) => {
  subPositions.value.splice(index, 1);
};

watch(
  () => props.model,
  (newVal) => {
    console.log('newVal', newVal);
    if (newVal) {
      subPositions.value = newVal.map((item) => {
        return {
          ...item,
          cacheData: [
            {
              departName: item.subDepartmentName,
              id: item.subDepartmentId,
            },
          ],
        };
      });
      console.log('subPositions.value', subPositions.value);
      initPostList();
    }
  },
  {
    immediate: true,
    deep: true,
  },
);

defineExpose({
  validate,
  getSubPositions: () =>
    subPositions.value.map((item) => ({
      subDepartmentId: item.subDepartmentId,
      subDepartmentName: item.subDepartmentName,
      subPostIds: item.subPostIds,
    })),
});
</script>

<template>
  <div class="w-full">
    <div
      v-for="(item, index) in subPositions"
      :key="index"
      class="mb-4 flex w-full items-center"
    >
      <el-form-item label="" class="w-[calc(50%-48px)]" :error="item.error">
        <el-tree-select
          ref="treeSelectRef"
          v-model="item.subDepartmentId"
          lazy
          :load="loadNode"
          node-key="id"
          check-strictly
          :cache-data="item.cacheData"
          :props="treeProps"
          :show-arrow="false"
          @change="handleDepartmentChange(item, index)"
        />
      </el-form-item>
      <el-form-item
        label="附属岗位"
        class="ml-[24px] w-[calc(50%-29px)]"
        :error="item.postError"
      >
        <el-select
          v-model="item.subPostIds"
          placeholder="请选择附属岗位"
          multiple
          @change="handlePostChange(item)"
          :collapse-tags="true"
          :collapse-tags-tooltip="true"
          :max-collapse-tags="3"
          :show-arrow="false"
        >
          <el-option
            v-for="option in item.postList || []"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-button
        type="danger"
        text
        class="ml-2"
        @click="handleDeleteSubPosition(index)"
      >
        <Icon name="ep:delete" />
      </el-button>
    </div>
    <el-button @click="handleAddSubPosition">添加</el-button>
  </div>
</template>
