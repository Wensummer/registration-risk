export type MetricCardTone = 'blue' | 'green' | 'orange' | 'purple' | 'red';

export interface MetricCardItem {
  description?: string;
  icon?: string;
  label?: string;
  title: string;
  tone?: MetricCardTone;
  value: number | string;
}
