<script setup lang="ts">
import type { HxIcon, HxIconLib } from '#/api/icon/types'
import type { UploadProps, UploadRawFile, UploadFile } from 'element-plus'

import { Form, type FormItemConfig } from "@udp/component-ui";
import { computed, nextTick, reactive, ref, watch } from "vue";
import useDict from "#/hooks/useDict";
import { genFileId } from 'element-plus'

import { buildParsedSVG, parseSVGContent } from '@iconify/utils';
import {checkIconName} from "#/api/icon";

const props = defineProps<{
  editData?: HxIcon | null,
  iconLib: HxIconLib,
  currentTypeId?: string
}>()

const { getDict } = useDict();

const iconTypeList = computed(() => {
  const dictList = getDict('icon_type', 'base')
    .map((item) => ({
      label: item.itemValue,
      value: item.itemCode,
    }));
  if (props.editData?.typeId && dictList.findIndex(item => item.value === props.editData?.typeId) < 0) {
    dictList.push({
      label: '未知类型',
      value: props.editData?.typeId,
      disabled: true,
    })
  }
  return dictList
});

const buildSvgMarkup = () => {
  if (!props.editData?.body) {
    return '';
  }
  const width = props.iconLib.width || 1024;
  const height = props.iconLib.height || 1024;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${props.editData.body}</svg>`;
};

const createDefaultFormValues = (): HxIcon => ({
  iconifyName: props.editData?.iconifyName || '',
  libCode: props.iconLib.libCode,
  body: props.editData?.body || '',
  typeId: props.editData?.typeId || props.currentTypeId || '',
  svg: buildSvgMarkup(),
} as HxIcon);

const defaultFromValues = reactive<HxIcon>(createDefaultFormValues())

const formRef = ref();

const formItem = reactive<FormItemConfig[]>([
  {
    prop: 'iconifyName',
    label: '图标名称',
    type: 'input',
    required: true,
    trim: true,
    placeholder: '请输入图标名称',
    rules: [
      { required: true, message: '请输入图标名称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '图标名称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
      {
        pattern: /^[a-z][a-z0-9-]*$/,
        message: '图标名称只能英文小写字母开头，包含英文、数字、短横杠（-）',
        trigger: ['blur', 'input'],
      },
      {
        validator: (_rule, value, callback) => {
          if (props.editData?.id) {
            callback()
            return
          }
          checkIconName({ iconifyName: value, libCode: props.iconLib.libCode })
            .then(() => {
              callback()
            })
            .catch(err => {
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
  {
    prop: 'libCode',
    label: '图标库',
    type: 'input',
    required: true,
    props: {
      disabled: true,
    },
    slot: 'libCode'
  },
  {
    prop: 'typeId',
    label: '图标类型',
    type: 'select',
    placeholder: '请选择图标类型',
    required: true,
    options: iconTypeList,
    rules: [
      { required: true, message: '请输入图标名称', trigger: ['blur', 'input'] },
    ]
  },
  {
    prop: 'svg',
    label: '上传图标',
    tooltip: '采用Iconify图标机制，仅支持上传svg格式文件',
    slot: 'upload-svg',
    required: true,
    rules: [
      { required: true, message: '请上传SVG图标', trigger: ['change'] },
    ]
  },
]);

const submit = async () => {
  try {
    const valid = await formRef.value?.validate();
    if (!valid) return;
    const iconData = formRef.value?.getValues();

    const parsed = parseSVGContent(iconData.svg);
    if (!parsed) {
      throw new Error('无效图标')
    }

    const built = buildParsedSVG(parsed);
    if (!built) {
      throw new Error('无效图标')
    }

    return {
      iconifyJson: JSON.parse(JSON.stringify({
        prefix: props.iconLib.libCode,
        icons: {
          [iconData.iconifyName]: {
            body: built.body,
            attributes: JSON.stringify(built.attributes),
          }
        },
        width: 1024,
        height: 1024,
        typeId: iconData.typeId,
      })),
      overFlag: 1,
    }
  } catch (e) {
    console.log(e)
  }
}

const uploadSvgRef = ref();
const handleExceed: UploadProps['onExceed'] = (files) => {
  uploadSvgRef.value!.clearFiles()
  const file = files[0] as UploadRawFile
  file.uid = genFileId()
  uploadSvgRef.value!.handleStart(file)
}

const handleChange = (file: UploadFile) => {
  if (file && file.raw && file.raw.type === 'image/svg+xml') {
    const reader = new FileReader();

    reader.onload = (e) => {
      let svgString = e.target.result; // 这里就是 SVG 标签字符串
      svgString = svgString.replace(/(fill|stroke)="(?!(none|currentColor))[^"]*"/g, '$1="currentColor"');
      formRef.value?.setValue('svg', svgString);
    };

    reader.readAsText(file.raw);
  } else {
    console.error("请选择有效的 SVG 文件");
  }
}

const syncFormValues = async () => {
  const values = createDefaultFormValues();
  Object.assign(defaultFromValues, values);
  await nextTick();
  formRef.value?.setValues(values);
  uploadSvgRef.value?.clearFiles?.();
  formRef.value?.clearValidate?.();
};

watch(
  () => [props.editData, props.currentTypeId, props.iconLib.libCode],
  () => {
    syncFormValues();
  },
  { immediate: true, deep: true },
);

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
  >
    <template #libCode>
      <el-input :value="`${iconLib.libName}(${iconLib.libCode})`" disabled />
    </template>
    <template #upload-svg="{ model }">
      <div class="w-full rounded-[var(--radius)] border border-[var(--el-border-color-light)] bg-[var(--el-fill-color-blank)] p-3">
        <div class="flex items-start gap-3">
          <div
            class="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-dashed border-[var(--el-border-color)] bg-[var(--el-fill-color-light)]"
          >
            <div
              v-if="model.svg"
              v-html="model.svg"
              class="svg-container h-10 w-10 text-[#606266]"
            />
            <span v-else class="text-xs text-[var(--el-text-color-secondary)]">
              SVG
            </span>
          </div>
          <div class="min-w-0 flex-1">
            <el-upload
              ref="uploadSvgRef"
              class="upload-demo"
              :limit="1"
              :on-exceed="handleExceed"
              :auto-upload="false"
              accept=".svg"
              :on-change="handleChange"
              :show-file-list="false"
            >
              <el-button>{{ model.svg ? '更换文件' : '选择文件' }}</el-button>
              <template #tip>
                <div class="el-upload__tip mt-2 leading-5 text-[var(--el-text-color-secondary)]">
                  仅支持 SVG 格式文件，系统会自动将填充色转换为 `currentColor`。
                </div>
              </template>
            </el-upload>
            <div v-if="model.iconifyName" class="mt-2 text-xs text-[var(--el-text-color-secondary)]">
              生成名称：{{ iconLib.libCode }}:{{ model.iconifyName }}
            </div>
          </div>
        </div>
      </div>
    </template>
  </Form>
</template>

<style scoped lang="scss">
.svg-container {
  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}
</style>
