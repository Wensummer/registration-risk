<script lang="tsx">
import type { FormInstance, FormRules } from 'element-plus';

import type { FormItemConfig, FormProps } from './types';

import {
  computed,
  defineComponent,
  h,
  nextTick,
  onMounted,
  reactive,
  ref,
  unref,
  watch,
} from 'vue';

import { useMask } from '@udp/mask';

// 检测是否运行在微前端（wujie）环境中
const isMicroApp =
  typeof window !== 'undefined' &&
  ((window as any).__POWERED_BY_WUJIE__ || (window as any).$wujie);

import { useDebounceFn } from '@vueuse/core';

import { Icon } from '../../icon';
import { IconPickerInput } from '../../icon-picker';

interface Props {
  // 表单属性
  formProps?: Partial<FormProps>;
  // 栅格列数
  gridCols?: number;
  // 栅格间隙
  gridGutter?: number;
  // 初始值
  initialValues?: Record<string, any>;
  // 表单项配置
  items: FormItemConfig[];
  // 表单数据
  modelValue?: Record<string, any>;
  // 重置按钮文本
  resetButtonText?: string;
  // 是否显示操作按钮
  showActions?: boolean;
  // 是否显示重置按钮
  showResetButton?: boolean;
  // 提交按钮文本
  submitButtonText?: string;
  // 提交时的loading状态
  submitLoading?: boolean;
  // 是否启用栅格布局
  useGrid?: boolean;
  // 是否在初始化时验证
  validateOnMount?: boolean;
}

export default defineComponent({
  name: 'Form',
  props: {
    items: {
      type: Array as () => FormItemConfig[],
      default: () => [],
    },
    modelValue: {
      type: Object as () => Record<string, any>,
      default: () => ({}),
    },
    formProps: {
      type: Object as () => Partial<FormProps>,
      default: () => ({
        validateOnRuleChange: false,
        inlineMessage: true
      }),
    },
    showActions: {
      type: Boolean,
      default: true,
    },
    showResetButton: {
      type: Boolean,
      default: true,
    },
    submitButtonText: {
      type: String,
      default: '提交',
    },
    resetButtonText: {
      type: String,
      default: '重置',
    },
    submitLoading: {
      type: Boolean,
      default: false,
    },
    initialValues: {
      type: Object as () => Record<string, any>,
      default: () => ({}),
    },
    validateOnMount: {
      type: Boolean,
      default: false,
    },
    useGrid: {
      type: Boolean,
      default: false,
    },
    gridCols: {
      type: Number,
      default: 2,
    },
    gridGutter: {
      type: Number,
      default: 20,
    },
  },
  emits: {
    fieldChange: (_prop: string, _value: any, _values: Record<string, any>) =>
      true,
    reset: (_values: Record<string, any>) => true,
    submit: (_values: Record<string, any>, _isValid: boolean) => true,
    'update:modelValue': (_value: Record<string, any>) => true,
    validate: (_prop: string, _isValid: boolean, _message: string) => true,
  },
  setup(props: Props, { emit, slots, expose }) {
    // 脱敏工具
    const { maskText } = useMask();

    // 表单引用
    const formRef = ref<FormInstance>();

    // 表单项配置
    const formItems = computed(() => props.items);

    // 使用 reactive 创建内部表单数据，避免重新渲染
    const internalFormData = reactive<Record<string, any>>({});

    // 初始化内部表单数据
    const initInternalFormData = () => {
      const mergedData = { ...props.initialValues, ...props.modelValue };
      Object.keys(mergedData).forEach((key) => {
        internalFormData[key] = mergedData[key];
      });
    };

    // 监听外部数据变化，同步到内部数据
    watch(
      () => props.modelValue,
      (newValue) => {
        if (newValue) {
          Object.keys(newValue).forEach((key) => {
            if (internalFormData[key] !== newValue[key]) {
              internalFormData[key] = newValue[key];
            }
          });
        }
      },
      { immediate: true, deep: true },
    );

    watch(
      () => props.initialValues,
      (newValue) => {
        if (newValue) {
          Object.keys(newValue).forEach((key) => {
            if (internalFormData[key] === undefined) {
              internalFormData[key] = newValue[key];
            }
          });
        }
      },
      { immediate: true, deep: true },
    );

    // 表单数据（只读计算属性，用于传递给 el-form）
    const formModel = computed(() => internalFormData);

    // 表单规则
    const formRules = computed<FormRules>(() => {
      const rules: FormRules = {};
      formItems.value.forEach((item) => {
        if (item.rules) {
          rules[item.prop] = item.rules;
        }
      });
      return rules;
    });

    // 设置字段值
    const setValue = (prop: string, value: any) => {
      // 直接更新内部数据，避免重新渲染
      internalFormData[prop] = value;

      // 发送更新事件
      const newModel = { ...props.modelValue };
      newModel[prop] = value;
      emit('update:modelValue', newModel);
    };

    const getValue = (prop: string) => {
      return internalFormData[prop];
    };

    const getValues = () => {
      return internalFormData;
    };

    const setValues = (values: Record<string, any>) => {
      Object.keys(values).forEach((key) => {
        internalFormData[key] = values[key];
      });
    };

    // 字段变化处理
    const handleFieldChange = (
      prop: string,
      value: any,
      needValid: boolean = true,
    ) => {
      setValue(prop, value);
      emit('fieldChange', prop, value, internalFormData);

      // 触发当前字段验证
      needValid &&
        nextTick(() => {
          formRef.value?.validateField(
            prop,
            (isValid: boolean, invalidFields?: any) => {
              // 提取错误信息
              let message = '';
              if (!isValid && invalidFields) {
                // invalidFields 是一个对象，包含错误信息
                message = invalidFields[prop]?.[0]?.message || '';
              }
              emit('validate', prop, isValid, message);
            },
          );
        });
    };

    // 带 trim 功能的字段变化处理
    const handleFieldChangeWithTrim = (
      prop: string,
      value: any,
      shouldTrim: boolean = false,
    ) => {
      const processedValue =
        shouldTrim && typeof value === 'string' ? value.trim() : value;
      handleFieldChange(prop, processedValue, false);
    };

    // 上传文件变化处理
    const handleUploadChange = (prop: string, fileList: any) => {
      setValue(prop, fileList);
      emit('fieldChange', prop, fileList, internalFormData);
    };

    // 表单验证
    const validate = async (): Promise<boolean> => {
      if (!formRef.value) return false;

      try {
        await formRef.value.validate();
        return true;
      } catch {
        return false;
      }
    };

    // 验证指定字段
    const validateField = async (prop: string): Promise<boolean> => {
      if (!formRef.value) return false;

      try {
        await formRef.value.validateField(prop);
        return true;
      } catch {
        return false;
      }
    };

    // 清除验证
    const clearValidate = (props?: string | string[]) => {
      console.log('clearValidate', props);
      formRef.value?.clearValidate(props);
    };

    // 重置表单
    const resetFields = () => {
      formRef.value?.resetFields();
    };

    // 提交处理
    const handleSubmitDebounced = useDebounceFn(async () => {
      const isValid = await validate();
      emit('submit', internalFormData, isValid);
    }, 500);

    // 重置处理
    const handleReset = () => {
      resetFields();
      const resetValues = { ...props.initialValues };
      // 更新内部数据
      Object.keys(internalFormData).forEach((key) => {
        internalFormData[key] = resetValues[key] || '';
      });
      emit('update:modelValue', resetValues);
      emit('reset', resetValues);
    };

    // 监听初始值变化
    watch(
      () => props.initialValues,
      (newInitialValues) => {
        if (newInitialValues && Object.keys(newInitialValues).length > 0) {
          const newModel = { ...newInitialValues, ...props.modelValue };
          emit('update:modelValue', newModel);
        }
      },
      { immediate: true, deep: true },
    );

    // 组件挂载后验证
    onMounted(() => {
      initInternalFormData();
      if (props.validateOnMount) {
        nextTick(() => {
          validate();
        });
      }
    });

    // 暴露方法
    expose({
      formRef,
      validate,
      validateField,
      clearValidate,
      resetFields,
      setValue,
      getValue,
      getValues,
      setValues,
      handleReset,
    });

    // 渲染表单项的函数
    const renderFormItem = (item: FormItemConfig) => {
      if (
        item.hidden ||
        (item.condition && !item.condition(internalFormData))
      ) {
        return null;
      }

      const renderSelectPrefix = (item) => {
        if (typeof item.props?.prefix === 'string') {
          return <Icon name={item.props.prefix} />;
        }
        return h(item?.props?.prefix as any);
      };

      const renderSelectOptions = (options: any) =>
        unref(options)?.map((option: any) => (
          <el-option
            disabled={option.disabled}
            key={option.value}
            label={option.label}
            value={option.value}
          />
        ));

      // NOSONAR: S3776 - 表单项内容渲染，依据组件类型 + 插槽 + 联动条件渲染不同组件
      const formItemContent = () => {
        // 自定义插槽内容
        if (item.slot && slots[item.slot]) {
          return slots[item.slot]?.({
            model: internalFormData,
            item,
            setValue: (value: any) => setValue(item.prop, value),
          });
        }

        const commonProps = {
          ...item.props,
          clearable: item.props?.clearable !== false,
          // 微前端 Shadow DOM 环境下，teleported 弹出层定位会偏移，改用组件内部定位
          ...(isMicroApp ? { teleported: false } : {}),
        };

        // 根据类型渲染不同的组件
        switch (item.type) {
          case 'cascader': {
            return (
              <el-cascader
                modelValue={internalFormData[item.prop]}
                options={item.options}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%' }}
              />
            );
          }

          case 'checkbox': {
            return (
              <el-checkbox-group
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              >
                {unref(item.options)?.map((option) => (
                  <el-checkbox
                    disabled={option.disabled}
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </el-checkbox>
                ))}
              </el-checkbox-group>
            );
          }

          case 'checkbox-single': {
            return (
              <el-checkbox
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              >
                {item.checkboxLabel || item.label}
              </el-checkbox>
            );
          }

          case 'color': {
            return (
              <el-color-picker
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              />
            );
          }

          case 'date': {
            return (
              <el-date-picker
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) => {
                  console.log('date picker value changed:', value);
                  handleFieldChange(item.prop, value);
                }}
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%' }}
              />
            );
          }

          case 'daterange': {
            return (
              <el-date-picker
                modelValue={internalFormData[item.prop]}
                type="daterange"
                {...commonProps}
                end-placeholder={item.endPlaceholder || '结束日期'}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                start-placeholder={item.startPlaceholder || '开始日期'}
                style={{ width: '100%' }}
              />
            );
          }

          case 'datetime': {
            return (
              <el-date-picker
                modelValue={internalFormData[item.prop]}
                type="datetime"
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%' }}
              />
            );
          }

          case 'icon-picker': {
            return (
              <IconPickerInput
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                placeholder={item.placeholder || `请选择${item.label}`}
              />
            );
          }

          case 'input': {
            // 检查是否需要脱敏（仅在 disabled 或 readonly 时）
            const isDisabled =
              item.props?.disabled === true || props.formProps?.disabled;
            const isReadonly =
              item.props?.readonly === true || props.formProps?.readonly;
            const needMask = item.mask && (isDisabled || isReadonly);

            // 获取显示值：如果需要脱敏，则对值进行脱敏处理
            let displayValue = internalFormData[item.prop];
            if (needMask && displayValue && item.mask) {
              const maskOptions = {
                type: item.mask.type || 'phone',
                start: item.mask.start,
                end: item.mask.end,
                maskChar: item.mask.maskChar,
                customRule: item.mask.customRule,
              };
              displayValue = maskText(String(displayValue), maskOptions);
            }

            return (
              <el-input
                modelValue={displayValue}
                {...commonProps}
                onInput={(value: any) =>
                  handleFieldChangeWithTrim(item.prop, value, item.trim)
                }
                placeholder={item.placeholder || `请输入${item.label}`}
              />
            );
          }

          case 'input-tag': {
            return (
              <el-input-tag
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onInput={(value: any) =>
                  handleFieldChangeWithTrim(item.prop, value, item.trim)
                }
                placeholder={item.placeholder || `请输入${item.label}`}
              />
            );
          }

          case 'number': {
            return (
              <el-input-number
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              />
            );
          }

          case 'password': {
            return (
              <el-input
                modelValue={internalFormData[item.prop]}
                show-password
                type="password"
                {...commonProps}
                onInput={(value: any) =>
                  handleFieldChangeWithTrim(item.prop, value, item.trim)
                }
                placeholder={item.placeholder || `请输入${item.label}`}
              />
            );
          }

          case 'radio': {
            return (
              <el-radio-group
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              >
                {unref(item.options)?.map((option) => (
                  <el-radio
                    disabled={option.disabled}
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </el-radio>
                ))}
              </el-radio-group>
            );
          }

          case 'radio-button': {
            return (
              <el-radio-group
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              >
                {unref(item.options)?.map((option) => (
                  <el-radio-button
                    disabled={option.disabled}
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </el-radio-button>
                ))}
              </el-radio-group>
            );
          }

          case 'rate': {
            return (
              <el-rate
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              />
            );
          }

          case 'select': {
            return (
              <el-select
                modelValue={internalFormData[item.prop]}
                show-arrow={false}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%', minWidth: '120px' }}
              >
                {{
                  ...(item.props?.prefix
                    ? { prefix: () => renderSelectPrefix(item) }
                    : {}),
                  default: () =>
                    renderSelectOptions(item.options),
                }}
              </el-select>
            );
          }

          case 'select-v2': {
            return (
              <el-select-v2
                modelValue={internalFormData[item.prop]}
                show-arrow={false}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                options={item.options}
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%', minWidth: '120px' }}
              >
                {{
                  ...(item.props?.prefix
                    ? { prefix: () => renderSelectPrefix(item) }
                    : {}),
                }}
              </el-select-v2>
            );
          }

          case 'slider': {
            return (
              <el-slider
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              />
            );
          }

          case 'switch': {
            return (
              <el-switch
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              />
            );
          }

          case 'textarea': {
            // 检查是否需要脱敏（仅在 disabled 或 readonly 时）
            const isDisabled = item.props?.disabled === true;
            const isReadonly = item.props?.readonly === true;
            const needMask = item.mask && (isDisabled || isReadonly);

            // 获取显示值：如果需要脱敏，则对值进行脱敏处理
            let displayValue = internalFormData[item.prop];
            if (needMask && displayValue && item.mask) {
              const maskOptions = {
                type: item.mask.type || 'phone',
                start: item.mask.start,
                end: item.mask.end,
                maskChar: item.mask.maskChar,
                customRule: item.mask.customRule,
              };
              displayValue = maskText(String(displayValue), maskOptions);
            }

            return (
              <el-input
                modelValue={displayValue}
                type="textarea"
                {...commonProps}
                onInput={(value: any) =>
                  handleFieldChangeWithTrim(item.prop, value, item.trim)
                }
                placeholder={item.placeholder || `请输入${item.label}`}
              />
            );
          }

          case 'time': {
            return (
              <el-time-picker
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%' }}
              />
            );
          }

          case 'transfer': {
            return (
              <el-transfer
                data={item.data || []}
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
              />
            );
          }

          case 'tree-select': {
            return (
              <el-tree-select
                data={item.data || []}
                modelValue={internalFormData[item.prop]}
                show-arrow={false}
                {...commonProps}
                onUpdate:modelValue={(value: any) =>
                  handleFieldChange(item.prop, value)
                }
                placeholder={item.placeholder || `请选择${item.label}`}
                style={{ width: '100%' }}
              />
            );
          }

          case 'upload': {
            return (
              <el-upload
                {...commonProps}
                file-list={internalFormData[item.prop] || []}
                onChange={(fileList: any) =>
                  handleUploadChange(item.prop, fileList)
                }
              >
                {item.uploadContent ? (
                  <item.uploadContent />
                ) : (
                  <el-button type="primary">点击上传</el-button>
                )}
              </el-upload>
            );
          }

          default: {
            return (
              <el-input
                modelValue={internalFormData[item.prop]}
                {...commonProps}
                onInput={(value: any) =>
                  handleFieldChangeWithTrim(item.prop, value, item.trim)
                }
                placeholder={item.placeholder || `请输入${item.label}`}
              />
            );
          }
        }
      };

      const extraClass = item.type === 'switch' ? 'is-switch-item' : '';
      return (
        <el-form-item
          prop={item.prop}
          required={item.required}
          rules={item.rules}
          {...item.formItemProps}
          class={[extraClass, item.formItemProps?.class]}
        >
          {{
            label: () => (
              <>
                {item.label}
                {item.tooltip && (
                  <el-tooltip
                    class="item"
                    content={item.tooltip}
                    placement="top"
                  >
                    <Icon
                      class="ml-1 mt-[8px] text-gray-400"
                      name="ep:info-filled"
                    />
                  </el-tooltip>
                )}
              </>
            ),
            default: () => (
              <>
                {formItemContent()}
                {item.description && (
                  <div class="form-field-description">{item.description}</div>
                )}
              </>
            ),
          }}
        </el-form-item>
      );
    };

    return () => (
      <el-form
        model={formModel.value}
        ref={formRef}
        rules={formRules.value}
        {...props.formProps}
        onSubmit={(e: Event) => {
          e.preventDefault();
          handleSubmitDebounced();
        }}
      >
        {props.useGrid ? (
          <el-row gutter={props.gridGutter}>
            {formItems.value.map((item) => (
              <el-col
                key={item.prop}
                span={24 / (item.gridCols || props.gridCols || 2)}
                v-show={
                  !item.hidden &&
                  (!item.condition || item.condition(internalFormData))
                }
              >
                {renderFormItem(item)}
              </el-col>
            ))}
          </el-row>
        ) : (
          formItems.value.map((item) => renderFormItem(item))
        )}

        {props.showActions && (
          <el-form-item
            class={['form-actions', { 'grid-actions': props.useGrid }]}
            label=" "
          >
            {slots.actions ? (
              slots.actions({
                submit: handleSubmitDebounced,
                reset: handleReset,
                validate,
              })
            ) : (
              <>
                {props.showResetButton && (
                  <el-button onClick={handleReset}>
                    {props.resetButtonText}
                  </el-button>
                )}
                <el-button
                  loading={props.submitLoading}
                  onClick={handleSubmitDebounced}
                  type="primary"
                >
                  {props.submitButtonText}
                </el-button>
              </>
            )}
          </el-form-item>
        )}
      </el-form>
    );
  },
});
</script>

<style scoped>
.form-field-description {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}

.form-actions {
  margin-top: 20px;
  text-align: right;
}

.form-actions.grid-actions {
  grid-column: 1 / -1;
}

/* 保证 switch 表单项的 label 与内容垂直居中对齐 */
:deep(.is-switch-item.el-form-item) {
  align-items: center;
}

:deep(.is-switch-item .el-form-item__label) {
  display: flex;
  align-items: center;
  padding-top: 0;
  padding-bottom: 0;
  line-height: 1.2;
}

:deep(.is-switch-item .el-form-item__content) {
  align-items: center;
}

/* 开关内部文字在开关高度内绝对居中，避免基线导致的轻微偏移 */
:deep(.is-switch-item .el-switch__core .el-switch__inner) {
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
