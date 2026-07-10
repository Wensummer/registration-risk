import type { Component } from 'vue';

export interface CardData {
  [key: string]: any;
}

export interface CardOptions {
  badge?: CardColumn;
  columns: CardColumn[];
  icon?: CardIcon | string;
  isDelete?: boolean;
  isEdit?: boolean;
  isView?: boolean;
  onDelete?: (row: CardData, showConfirm: boolean) => void;
  onEdit?: (row: CardData, index: number) => void;
  onItemClick?: (row: CardData, index: number) => void;
  onView?: (row: CardData, index: number) => void;
  showActions?: boolean;
  title: string;
}

export interface CardColumn {
  backgroundColor?: string;
  className?: string;
  color?: string;
  label?: string;
  prop?: string;
  render?: Component | Function;
  span?: number;
  width?: number | string;
}

export interface CardIcon {
  backgroundColor?: string;
  color?: string;
  name: string;
  size?: number;
}
