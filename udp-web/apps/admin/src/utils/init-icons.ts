import type { HxIconifyJson } from '#/api/icon/types'; // fjl modify

import { useIconStore } from '@udp/stores';

import { addCollection } from '@iconify/vue';

import { getAllIconJson } from '#/api/icon';

import builtinIcons from '#/assets/icons-builtin.json'; // 2026年6月29日 fjl modify

/**
 * 初始化自定义图标
 * // fjl modify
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
              const w = widthMatch ? +widthMatch[1] : item.width || 16;
              const h = heightMatch ? +heightMatch[1] : item.height || 16;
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
              const icon = (item.icons as any)[name];
              const parsedW = attrs.width ? +attrs.width : 0;
              const parsedH = attrs.height ? +attrs.height : 0;
              icon.width = Number.isNaN(parsedW) ? 16 : parsedW;
              icon.height = Number.isNaN(parsedH) ? 16 : parsedH;
              if (attrs.viewBox) icon.viewBox = attrs.viewBox;
              if (!icon.width) icon.width = item.width || 16;
              if (!icon.height) icon.height = item.height || 16;
            } catch (error) {
              console.warn('Failed to parse attributes:', error);
            }
          }
        });

        // 校验并修复所有图标的 width/height，防止 NaN
        Object.keys(item.icons).forEach((name: string) => {
          const icon = (item.icons as any)[name];
          if (!icon) return;
          const w = +icon.width;
          const h = +icon.height;
          icon.width = Number.isNaN(w) || !w ? (item.width || 16) : w;
          icon.height = Number.isNaN(h) || !h ? (item.height || 16) : h;
          if (!icon.body && !icon.svg) {
            console.warn(`[init-icons] 图标 "${item.prefix}:${name}" 缺少 body 和 svg`);
          }
        });

        // 校验并修复所有图标，确保 width/height 有效
        const defaultW = Number.isFinite(+item.width) && +item.width > 0 ? +item.width : 16;
        const defaultH = Number.isFinite(+item.height) && +item.height > 0 ? +item.height : 16;

        const fixedIcons: Record<string, any> = {};
        Object.keys(item.icons).forEach((name: string) => {
          const icon = (item.icons as any)[name];
          if (!icon) return;
          const w = Number.isFinite(+icon.width) && +icon.width > 0 ? +icon.width : defaultW;
          const h = Number.isFinite(+icon.height) && +icon.height > 0 ? +icon.height : defaultH;
          fixedIcons[name] = { ...icon, width: w, height: h };
        });

        // 注册图标集合
        addCollection({
          prefix: item.prefix,
          width: defaultW,
          height: defaultH,
          icons: fixedIcons,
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
 * // 2026年6月29日 fjl modify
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
