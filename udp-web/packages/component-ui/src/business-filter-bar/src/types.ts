export interface BusinessFilterOption {
  label: string;
  value: number | string;
}

export interface BusinessFilterItem {
  clearable?: boolean;
  label?: string;
  options?: BusinessFilterOption[];
  placeholder?: string;
  props?: Record<string, any>;
  prop: string;
  type: 'daterange' | 'input' | 'select';
  width?: number | string;
}

export type BusinessFilterModel = Record<string, any>;
