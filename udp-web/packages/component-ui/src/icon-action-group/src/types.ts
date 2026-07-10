export interface IconActionItem<RowType = any> {
  access?: string[];
  disabled?: ((row: RowType) => boolean) | boolean;
  icon: string;
  key: string;
  label: string;
  onClick?: (row: RowType) => void;
  show?: ((row: RowType) => boolean) | boolean;
  type?: 'danger' | 'default' | 'primary' | 'success' | 'warning';
}
