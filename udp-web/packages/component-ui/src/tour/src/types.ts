import type { TourProps, TourStepProps } from 'element-plus';

export type TourType = 'default' | 'primary';

export interface TourStepItem
  extends Pick<
    TourStepProps,
    | 'contentStyle'
    | 'description'
    | 'mask'
    | 'nextButtonProps'
    | 'placement'
    | 'prevButtonProps'
    | 'scrollIntoViewOptions'
    | 'showArrow'
    | 'showClose'
    | 'target'
    | 'title'
    | 'type'
  > {
  key?: number | string;
}

export interface TourPropsConfig
  extends Pick<
    TourProps,
    | 'appendTo'
    | 'closeOnPressEscape'
    | 'contentStyle'
    | 'gap'
    | 'mask'
    | 'placement'
    | 'scrollIntoViewOptions'
    | 'showArrow'
    | 'showClose'
    | 'targetAreaClickable'
    | 'type'
    | 'zIndex'
  > {
  steps: TourStepItem[];
}
