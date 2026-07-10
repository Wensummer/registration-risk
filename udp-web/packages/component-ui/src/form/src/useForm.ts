import type { FormInstance } from 'element-plus';

import { computed, reactive, ref, watch } from 'vue';

// 基础类型定义
interface FormOption {
  disabled?: boolean;
  label: string;
  value: any;
}

interface FormItemConfig {
  checkboxLabel?: string;
  condition?: (values: Record<string, any>) => boolean;
  data?: any[];
  description?: string;
  endPlaceholder?: string;
  formItemProps?: Record<string, any>;
  hidden?: boolean;
  label: string;
  options?: FormOption[];
  placeholder?: string;
  prop: string;
  props?: Record<string, any>;
  required?: boolean;
  rules?: any[];
  slot?: string;
  startPlaceholder?: string;
  type?: string;
  uploadContent?: any;
}

interface UseFormOptions {
  initialValues?: Record<string, any>;
  items?: FormItemConfig[];
  onFieldChange?: (
    prop: string,
    value: any,
    values: Record<string, any>,
  ) => void;
  onSubmit?: (values: Record<string, any>, isValid: boolean) => void;
  onValidate?: (prop: string, isValid: boolean, message: string) => void;
  rules?: Record<string, any[]>;
}

interface UseFormReturn {
  clearValidate: (props?: string | string[]) => void;
  errors: any;
  formData: Record<string, any>;
  formRef: any;
  getFieldValue: (prop: string) => any;
  loading: any;
  resetForm: () => void;
  setErrors: (errors: Record<string, string>) => void;
  setFieldValue: (prop: string, value: any) => void;
  setFormData: (data: Record<string, any>) => void;
  setLoading: (loading: boolean) => void;
  setTouched: (prop: string, touched?: boolean) => void;
  touched: any;
  validateField: (prop: string) => Promise<boolean>;
  validateForm: () => Promise<boolean>;
}

export function useForm(options: UseFormOptions = {}): UseFormReturn {
  const {
    initialValues = {},
    items = [],
    rules = {},
    onSubmit,
    onFieldChange,
  } = options;

  // 表单引用
  const formRef = ref<FormInstance>();

  // 表单数据
  const formData = reactive({ ...initialValues });

  // 加载状态
  const loading = ref(false);

  // 错误信息
  const errors = reactive<Record<string, string>>({});

  // 字段是否被触摸
  const touched = reactive<Record<string, boolean>>({});

  // 设置表单数据
  const setFormData = (data: Record<string, any>) => {
    Object.keys(data).forEach((key) => {
      formData[key] = data[key];
    });
  };

  // 设置字段值
  const setFieldValue = (prop: string, value: any) => {
    formData[prop] = value;
    onFieldChange?.(prop, value, formData);
  };

  // 获取字段值
  const getFieldValue = (prop: string) => {
    return formData[prop];
  };

  // 重置表单
  const resetForm = () => {
    formRef.value?.resetFields();
    Object.keys(formData).forEach((key) => {
      formData[key] = initialValues[key];
    });
    Object.keys(errors).forEach((key) => {
      delete errors[key];
    });
    Object.keys(touched).forEach((key) => {
      delete touched[key];
    });
  };

  // 验证表单
  const validateForm = async (): Promise<boolean> => {
    if (!formRef.value) return false;

    try {
      await formRef.value.validate();
      return true;
    } catch {
      return false;
    }
  };

  // 验证字段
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
    formRef.value?.clearValidate(props);
  };

  // 设置加载状态
  const setLoading = (loadingState: boolean) => {
    loading.value = loadingState;
  };

  // 设置错误信息
  const setErrors = (errorMap: Record<string, string>) => {
    Object.keys(errorMap).forEach((key) => {
      errors[key] = errorMap[key];
    });
  };

  // 设置字段触摸状态
  const setTouched = (prop: string, touchedState = true) => {
    touched[prop] = touchedState;
  };

  // 计算属性：表单是否有效
  const isValid = computed(() => {
    return Object.keys(errors).length === 0;
  });

  // 计算属性：表单是否脏了（有改动）
  const isDirty = computed(() => {
    return Object.keys(formData).some((key) => {
      return formData[key] !== initialValues[key];
    });
  });

  // 提交表单
  const submitForm = async () => {
    const isFormValid = await validateForm();
    onSubmit?.(formData, isFormValid);
    return isFormValid;
  };

  // 监听表单数据变化
  watch(
    () => formData,
    (newData) => {
      // 可以在这里执行一些副作用
    },
    { deep: true },
  );

  return {
    formData,
    setFormData,
    setFieldValue,
    getFieldValue,
    resetForm,
    validateForm,
    validateField,
    clearValidate,
    formRef,
    loading,
    setLoading,
    errors,
    setErrors,
    touched,
    setTouched,
    // 额外的便利属性和方法
    isValid,
    isDirty,
    submitForm,
  } as UseFormReturn & {
    isDirty: any;
    isValid: any;
    submitForm: () => Promise<boolean>;
  };
}

// 表单验证规则工厂函数
export const createFormRules = {
  required: (message?: string) => ({
    required: true,
    message: message || '此字段为必填项',
    trigger: 'blur',
  }),

  email: (message?: string) => ({
    type: 'email',
    message: message || '请输入有效的邮箱地址',
    trigger: 'blur',
  }),

  minLength: (min: number, message?: string) => ({
    min,
    message: message || `长度不能少于${min}个字符`,
    trigger: 'blur',
  }),

  maxLength: (max: number, message?: string) => ({
    max,
    message: message || `长度不能超过${max}个字符`,
    trigger: 'blur',
  }),

  pattern: (pattern: RegExp, message: string) => ({
    pattern,
    message,
    trigger: 'blur',
  }),

  custom: (validator: (rule: any, value: any, callback: any) => void) => ({
    validator,
    trigger: 'blur',
  }),
};

// 表单项配置工厂函数
export const createFormItem = {
  input: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'input',
    ...options,
  }),

  password: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'password',
    ...options,
  }),

  textarea: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'textarea',
    ...options,
  }),

  select: (
    prop: string,
    label: string,
    selectOptions: FormOption[],
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'select',
    options: selectOptions,
    ...options,
  }),

  radio: (
    prop: string,
    label: string,
    radioOptions: FormOption[],
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'radio',
    options: radioOptions,
    ...options,
  }),

  checkbox: (
    prop: string,
    label: string,
    checkboxOptions: FormOption[],
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'checkbox',
    options: checkboxOptions,
    ...options,
  }),

  switch: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'switch',
    ...options,
  }),

  date: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'date',
    ...options,
  }),

  datetime: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'datetime',
    ...options,
  }),

  daterange: (
    prop: string,
    label: string,
    options: Partial<FormItemConfig> = {},
  ): FormItemConfig => ({
    prop,
    label,
    type: 'daterange',
    ...options,
  }),
};
