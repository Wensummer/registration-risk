<script setup lang="ts">
import type { HxIconLib } from '#/api/icon/types'
import { Form, type FormItemConfig } from "@udp/component-ui";
import { reactive, ref } from "vue";
import {checkIconLibCode, checkIconLibName} from "#/api/icon";

const props = defineProps<{
  editData: HxIconLib | null
}>()

const defaultFromValues = reactive<HxIconLib>(props.editData || {
  libCode: '',
  libName: '',
  libDesc: '',
})

const formRef = ref();

const formItem = reactive<FormItemConfig[]>([
  {
    prop: 'libName',
    label: '图标库名称',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入图标库名称',
    rules: [
      { required: true, message: '请输入图标库名称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '图标库名称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
      {
        validator: (_rule, value, callback) => {
          checkIconLibName({ libName: value, id: props.editData?.id || '' })
            .then(res => {
              console.log('res', res)
              callback()
            })
            .catch(err => {
              console.log('err', err)
              callback(err.msg)
            })
        },
        trigger: ['blur', 'input']
      }
    ],
  },
  {
    prop: 'libCode',
    label: '图标库编码',
    tooltip: 'IconifyJSON中的Prefix，即图标集前缀',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入图标库编码',
    rules: [
      { required: true, message: '请输入图标库编码', trigger: ['blur', 'input'] },
      {
        min: 1,
        max: 20,
        message: '图标库编码长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
      {
        pattern: /^[a-z][a-z0-9-]*$/,
        message: '图标库编码只能英文小写字母开头，包含英文、数字、短横杠（-）',
        trigger: ['blur', 'input'],
      },
      {
        validator: (_rule, value, callback) => {
          checkIconLibCode({ libCode: value, id: props.editData?.id || '' })
            .then(res => {
              console.log('res', res)
              callback()
            })
            .catch(err => {
              console.log('err', err)
              callback(err.msg)
            })
        },
        trigger: ['blur', 'input']
      }
    ],
    props: {
      disabled: !!props.editData?.id,
    }
  },
  // {
  //   prop: 'libType',
  //   label: '图标库类型',
  //   type: 'select',
  //   placeholder: '请选择图标库类型',
  //   options: [
  //     { label: '线性图标', value: '1' },
  //     { label: '面性图标', value: '2' },
  //   ],
  // },
  {
    prop: 'libDesc',
    label: '图标库描述',
    type: 'textarea',
    placeholder: '请输入图标库描述',
    props: {
      rows: 3,
      maxlength: 100,
      showWordLimit: true,
    },
  },
]);

const submit = async () => {
  try {
    const valid = await formRef.value?.validate();
    console.log('表单校验结果：', valid);
    if (!valid) return;
    return formRef.value?.getValues();
  } catch (e) {
    console.log(e)
  }
}

defineExpose({
  submit
})
</script>

<template>
  <Form
    ref="formRef"
    :items="formItem"
    :initial-values="defaultFromValues"
    :show-actions="false"
    label-width="auto"
  />
</template>
