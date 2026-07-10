export interface BusinessAlertAction {
  label: string;
  type?: 'danger' | 'default' | 'primary' | 'success' | 'warning';
}

export type BusinessAlertType = 'danger' | 'info' | 'success' | 'warning';
