import type { HxIconifyJson } from '#/api/icon/types';

import { useIconStore } from '@udp/stores';

import { addCollection } from '@iconify/vue';

import { getAllIconJson } from '#/api/icon';
import builtinIcons from '#/assets/icons-builtin.json';

/**
 * 初始化自定义图标
 */
export async function initCustomIcons() {
  const iconStore = useIconStore();
  const prefixes: { label: string; value: string }[] = [];

  try {
    const res = await getAllIconJson();
    console.log('[init-icons] getAllIconJson 返回:', res);

    res?.forEach((item: HxIconifyJson) => {
      prefixes.push({
        label: item.prefix,
        value: item.prefix,
      });

      if (item.icons) {
        Object.keys(item.icons).forEach((name: string) => {
          const it: any = item.icons[name] || {};
          // 处理 SVG 内容转换为 Iconify body 格式
          if (!it.body && it.svg) {
            try {
              const svgStr = String(it.svg);
              const viewBoxMatch = svgStr.match(/viewBox=["']([^"']+)["']/i);
              const widthMatch = svgStr.match(/width=["'](\d+(?:\.\d+)?)["']/i);
              const heightMatch = svgStr.match(/height=["'](\d+(?:\.\d+)?)["']/i);
              const inner = svgStr
                .replace(/^[\s\S]*?<svg[^>]*>/i, '')
                .replace(/<\/svg>\s*$/i, '');
              it.body = inner;
              const w = widthMatch?.[1]
                ? Number(widthMatch[1])
                : item.width;
              const h = heightMatch?.[1]
                ? Number(heightMatch[1])
                : item.height;
              if (w) it.width = +w;
              if (h) it.height = +h;
              if (!it.attributes) {
                it.attributes = JSON.stringify({
                  width: w || item.width,
                  height: h || item.height,
                  viewBox: viewBoxMatch
                    ? viewBoxMatch[1]
                    : `0 0 ${w || item.width} ${h || item.height}`,
                });
              }
              (item.icons as any)[name] = it;
            } catch (error) {
              console.warn('Failed to parse svg:', error);
            }
          }
          // 处理 attributes 属性
          if ((item.icons as any)[name]?.attributes) {
            try {
              const attrs = JSON.parse((item.icons as any)[name].attributes);
              if (attrs.width) (item.icons as any)[name].width = +attrs.width;
              if (attrs.height) (item.icons as any)[name].height = +attrs.height;
              if (attrs.viewBox) (item.icons as any)[name].viewBox = attrs.viewBox;
            } catch (error) {
              console.warn('Failed to parse attributes:', error);
            }
          }
        });

        // 注册图标集合
        addCollection({
          ...item,
          prefix: item.prefix,
          icons: item.icons as Record<string, any>,
        });
        console.log('[init-icons] 注册图标集:', item.prefix, '图标数量:', Object.keys(item.icons).length);
      }
    });
  } catch (error) {
    console.warn('Failed to init custom icons:', error);
  }

  iconStore.setCustomPrefixes(prefixes);
}

/**
 * 注册内置公共图标集（离线）
 *
 * 代码中直接引用的公共 iconify 图标（mdi / ep / carbon 等）默认会回退到在线
 * API 拉取，纯内网部署时不可用。此处注册构建期生成的离线子集，使图标可离线渲染。
 * 与 initCustomIcons（后端动态下发的自定义图标）互不影响。
 */
export function initBuiltinIcons() {
  try {
    (builtinIcons as Array<any>).forEach((item) => {
      if (item?.prefix) {
        addCollection(item);
      }
    });
  } catch (error) {
    console.warn('Failed to init builtin icons:', error);
  }
}
