import type { ComputedRef, Directive } from 'vue';

import { useTippy } from 'vue-tippy';

export default function useTippyDirective(isDark: ComputedRef<boolean>) {
  const tippyEventMappings: Array<[string, string]> = [
    ['onTippyShow', 'onShow'],
    ['onTippyShown', 'onShown'],
    ['onTippyHidden', 'onHidden'],
    ['onTippyHide', 'onHide'],
    ['onTippyMount', 'onMount'],
  ];

  const directive: Directive = {
    mounted(el, binding, vnode) {
      const opts =
        typeof binding.value === 'string'
          ? { content: binding.value }
          : binding.value || {};

      const modifiers = Object.keys(binding.modifiers || {});
      const placement = modifiers.find((modifier) => modifier !== 'arrow');
      const withArrow = modifiers.includes('arrow');

      if (placement) {
        opts.placement = opts.placement || placement;
      }

      if (withArrow) {
        opts.arrow = opts.arrow === undefined ? true : opts.arrow;
      }

      // 绑定 vnode 上的 tippy 事件到 opts
      if (vnode.props) {
        for (const [propKey, optKey] of tippyEventMappings) {
          if (vnode.props[propKey]) {
            // eslint-disable-next-line @typescript-eslint/no-loop-func
            opts[optKey] = function (...args: any[]) {
              return vnode.props?.[propKey](...args);
            };
          }
        }
      }

      if (el.getAttribute('title') && !opts.content) {
        opts.content = el.getAttribute('title');
        el.removeAttribute('title');
      }

      if (el.getAttribute('content') && !opts.content) {
        opts.content = el.getAttribute('content');
      }

      useTippy(el, opts);
    },
    unmounted(el) {
      if (el.$tippy) {
        el.$tippy.destroy();
      } else if (el._tippy) {
        el._tippy.destroy();
      }
    },

    updated(el, binding) {
      const opts =
        typeof binding.value === 'string'
          ? { content: binding.value, theme: isDark.value ? '' : 'light' }
          : { theme: isDark.value ? '' : 'light', ...binding.value };

      if (el.getAttribute('title') && !opts.content) {
        opts.content = el.getAttribute('title');
        el.removeAttribute('title');
      }

      if (el.getAttribute('content') && !opts.content) {
        opts.content = el.getAttribute('content');
      }

      if (el.$tippy) {
        el.$tippy.setProps(opts || {});
      } else if (el._tippy) {
        el._tippy.setProps(opts || {});
      }
    },
  };
  return directive;
}
