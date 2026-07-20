/**
 * 悬浮球（FAB）拖拽 composable。
 *
 * 在 @vueuse/core 的 useDraggable 基础上，针对悬浮球场景做了三件事：
 *  1. 拖拽时把元素限制在视口内（拖到边缘不会超出可视区）；
 *  2. 区分「点击」与「拖拽」——位移超过阈值才算拖拽，否则在松手时触发 onTap；
 *  3. 自动监听 window resize，把元素拉回视口（组件卸载时自动解绑）。
 *
 * 用法：
 * ```ts
 * const { fabRef, fabX, fabY, isDragging, onClick } = useFabDraggable({
 *   initialValue: { x: window.innerWidth - 168, y: window.innerHeight - 168 },
 *   onTap: openDrawer,
 * });
 * ```
 */
import {
  onBeforeUnmount,
  onMounted,
  ref,
  toValue,
  type MaybeRefOrGetter,
} from 'vue';

import { useDraggable } from '@vueuse/core';

export interface UseFabDraggableOptions {
  /** 初始位置（相对视口左上角，px） */
  initialValue: { x: number; y: number };
  /** 点击回调（指针松开时若未发生明显位移则触发） */
  onTap?: () => void;
  /** 拖拽阈值（px），位移绝对值超过此值视为拖拽而非点击，默认 4 */
  dragThreshold?: number;
  /** 被拖元素的边长（px 或其 ref/getter），用于约束在视口内，默认 48；2026年7月10日 fjl modify 支持动态尺寸（如随视口等比缩放） */
  size?: MaybeRefOrGetter<number>;
}

export function useFabDraggable(options: UseFabDraggableOptions) {
  const { initialValue, onTap, dragThreshold = 4, size = 48 } = options;

  const fabRef = ref<HTMLElement | null>(null);

  // 拖拽起点（onStart 记录，onEnd 用于判定是否真的发生过拖动）
  let dragStartPos = { x: 0, y: 0 };
  let wasDragged = false;

  /** 把坐标限制在视口内 */
  function clampPos(x: number, y: number) {
    // 2026年7月10日 fjl modify 实时读取 size，支持随视口变化的动态尺寸
    const s = toValue(size);
    const maxX = Math.max(0, window.innerWidth - s);
    const maxY = Math.max(0, window.innerHeight - s);
    return {
      x: Math.max(0, Math.min(maxX, x)),
      y: Math.max(0, Math.min(maxY, y)),
    };
  }

  const { x, y, position, isDragging } = useDraggable(fabRef, {
    initialValue,
    onMove: (pos) => {
      position.value = clampPos(pos.x, pos.y);
    },
    onStart: () => {
      wasDragged = false;
      dragStartPos = { ...position.value };
    },
    onEnd: () => {
      const dx = position.value.x - dragStartPos.x;
      const dy = position.value.y - dragStartPos.y;
      wasDragged =
        Math.abs(dx) > dragThreshold || Math.abs(dy) > dragThreshold;
    },
  });

  /** click 事件处理：发生过拖动则吞掉，避免拖完误触发点击 */
  function onClick() {
    if (wasDragged) return;
    onTap?.();
  }

  function onWindowResize() {
    position.value = clampPos(position.value.x, position.value.y);
  }

  onMounted(() => {
    window.addEventListener('resize', onWindowResize);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('resize', onWindowResize);
  });

  return {
    /** 绑定到被拖元素的 ref */
    fabRef,
    /** 当前 x（给模板绑 transform 用） */
    fabX: x,
    /** 当前 y */
    fabY: y,
    /** 是否正在拖拽（给模板加 is-dragging class） */
    isDragging,
    /** 绑定到元素的 @click */
    onClick,
  };
}
