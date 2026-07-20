<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { Account } from '#/api/account/types';

import { reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { getPostListByDepartId } from '#/api/post';
import { ContentCard } from '#/components/content-card';

interface PostOption {
  label: string;
  value: string;
}

const props = defineProps<{
  accountInfo: Account;
}>();

const formRef = ref();

const postList = ref<any[]>([]);

const formItems = reactive<FormItemConfig[]>([
  {
    prop: 'departmentName',
    label: '主组织',
    type: 'input',
    props: {
      disabled: true,
    },
  },
  {
    prop: 'postIds',
    label: '岗位',
    type: 'select',
    options: postList,
    props: {
      multiple: true,
      disabled: true,
    },
  },
]);

const initForm = async () => {
  const formValues: Record<string, any> = {
    departmentName: props.accountInfo?.departmentName,
    postIds: props.accountInfo?.postIds || '',
  };

  // 获取主部门岗位列表
  let allPosts: PostOption[] = await initPostList(
    props.accountInfo?.departmentId,
  );

  // 获取子部门岗位列表
  if (props.accountInfo?.subPositions?.length) {
    // 使用for...of循环替代reduce，处理异步操作
    for (const [index, item] of props.accountInfo.subPositions.entries()) {
      formItems.push(
        {
          prop: `subDepartmentName_${index}`,
          label: '附属组织',
          type: 'input',
          props: {
            disabled: true,
          },
        },
        {
          prop: `postIds_${index}`,
          label: '岗位',
          type: 'select',
          options: postList,
          props: {
            multiple: true,
            disabled: true,
          },
        },
      );
      formValues[`subDepartmentName_${index}`] = item.subDepartmentName;
      formValues[`postIds_${index}`] = item.subPostIds;
      if (item.subPostIds && item.subDepartmentId) {
        const posts = await initPostList(item.subDepartmentId);
        allPosts = [...allPosts, ...posts];
      }
    }
  }

  formRef.value.setValues(formValues);

  // 去重
  postList.value = [
    ...new Map(allPosts.map((item) => [item.value, item])).values(),
  ];
};

const initPostList = async (departmentId: string): Promise<PostOption[]> => {
  const res = await getPostListByDepartId(departmentId);
  return (
    res.map((item: any) => ({
      label: item.postName,
      value: item.id,
    })) || []
  );
};

watch(
  props.accountInfo,
  () => {
    props.accountInfo?.departmentId && initForm();
  },
  { immediate: true },
);
</script>

<template>
  <ContentCard title="组织/岗位">
    <Form
      v-if="accountInfo.departmentId"
      ref="formRef"
      class="mt-4 w-full"
      :items="formItems"
      label-position="top"
      :use-grid="true"
      :grid-cols="2"
      :grid-gutter="24"
      :show-actions="false"
    />
    <el-empty v-else description="暂无组织/岗位信息" />
  </ContentCard>
</template>
