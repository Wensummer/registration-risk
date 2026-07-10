import type {
  FormItemDependencies,
  FormSchemaRuleType,
  MaybeComponentProps,
} from '../types';

import { computed, ref, watch } from 'vue';

import { isBoolean, isFunction } from '@udp-core/shared/utils';

import { useFormValues } from 'vee-validate';

import { injectRenderFormProps } from './context';

export default function useDependencies(
  getDependencies: () => FormItemDependencies | undefined,
) {
  const values = useFormValues();

  const formRenderProps = injectRenderFormProps();

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const formApi = formRenderProps.form!;

  if (!values) {
    throw new Error('useDependencies should be used within <VbenForm>');
  }

  const isIf = ref(true);
  const isDisabled = ref(false);
  const isShow = ref(true);
  const isRequired = ref(false);
  const dynamicComponentProps = ref<MaybeComponentProps>({});
  const dynamicRules = ref<FormSchemaRuleType>();

  const triggerFieldValues = computed(() => {
    // 该字段可能会被多个字段触发
    const triggerFields = getDependencies()?.triggerFields ?? [];
    return triggerFields.map((dep) => {
      return values.value[dep];
    });
  });

  const resetConditionState = () => {
    isDisabled.value = false;
    isIf.value = true;
    isShow.value = true;
    isRequired.value = false;
    dynamicRules.value = undefined;
    dynamicComponentProps.value = {};
  };

  // 各依赖处理器，返回 false 表示短路（停止执行后续处理器）
  const handleIf = async (whenIf: any, formValues: any) => {
    if (isFunction(whenIf)) {
      isIf.value = !!(await whenIf(formValues, formApi));
      return isIf.value;
    }
    if (isBoolean(whenIf)) {
      isIf.value = whenIf;
      return isIf.value;
    }
    return true;
  };

  const handleShow = async (show: any, formValues: any) => {
    if (isFunction(show)) {
      isShow.value = !!(await show(formValues, formApi));
      return isShow.value;
    }
    if (isBoolean(show)) {
      isShow.value = show;
      return isShow.value;
    }
    return true;
  };

  const handleComponentProps = async (componentProps: any, formValues: any) => {
    if (isFunction(componentProps)) {
      dynamicComponentProps.value = await componentProps(formValues, formApi);
    }
    return true;
  };

  const handleRules = async (rules: any, formValues: any) => {
    if (isFunction(rules)) {
      dynamicRules.value = await rules(formValues, formApi);
    }
    return true;
  };

  const handleDisabled = async (disabled: any, formValues: any) => {
    if (isFunction(disabled)) {
      isDisabled.value = !!(await disabled(formValues, formApi));
    } else if (isBoolean(disabled)) {
      isDisabled.value = disabled;
    }
    return true;
  };

  const handleRequired = async (required: any, formValues: any) => {
    if (isFunction(required)) {
      isRequired.value = !!(await required(formValues, formApi));
    }
    return true;
  };

  const handleTrigger = async (trigger: any, formValues: any) => {
    if (isFunction(trigger)) {
      await trigger(formValues, formApi);
    }
    return true;
  };

  const dependencyHandlers: Array<{ key: keyof FormItemDependencies; handler: Function }> = [
    { key: 'if', handler: handleIf },
    { key: 'show', handler: handleShow },
    { key: 'componentProps', handler: handleComponentProps },
    { key: 'rules', handler: handleRules },
    { key: 'disabled', handler: handleDisabled },
    { key: 'required', handler: handleRequired },
    { key: 'trigger', handler: handleTrigger },
  ];

  watch(
    [triggerFieldValues, getDependencies],
    async ([_values, dependencies]) => {
      if (!dependencies || !dependencies?.triggerFields?.length) {
        return;
      }
      resetConditionState();
      const formValues = values.value;

      for (const { key, handler } of dependencyHandlers) {
        const shouldContinue = await handler(dependencies[key], formValues);
        if (!shouldContinue) return;
      }
    },
    { deep: true, immediate: true },
  );

  return {
    dynamicComponentProps,
    dynamicRules,
    isDisabled,
    isIf,
    isRequired,
    isShow,
  };
}
