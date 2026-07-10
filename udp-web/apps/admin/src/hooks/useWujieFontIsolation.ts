import { onBeforeUnmount, onMounted } from 'vue';

// 2026年6月15日 fjl modify 隔离子应用字体的前缀与"系统同名字体"清单
const FONT_ISOLATE_PREFIX = 'wujie-iso-';
const ISOLATE_FONT_NAMES = [
  'Microsoft YaHei',
  '微软雅黑',
  'SimSun',
  '宋体',
  'Arial',
  'Helvetica',
];

/**
 * 重命名 CSS 文本中"与系统同名的字体"为隔离名
 *
 * 2026年6月15日 fjl modify
 * wujie 会把子应用 @font-face 拎到 <wujie-app> host（主应用 light DOM）全局生效，
 * 其中 font-family: Microsoft YaHei 会用子应用本地 yahei.ttf 顶替系统微软雅黑，导致主应用菜单变细。
 * 把这些"系统同名字体"统一加前缀重命名后，子应用仍加载自带字体文件，主应用系统字体不受影响（真正隔离）。
 * 同时覆盖 @font-face 的定义处和所有 font-family 引用处。
 *
 * @param code 原始 CSS 文本
 * @returns 重命名后的 CSS 文本
 */
const isolateFontNames = (code: string) =>
  ISOLATE_FONT_NAMES.reduce((acc, name) => {
    // 匹配 'name' / "name" / 裸名（反向引用配对引号），整体替换为"去空格的前缀名"
    const re = new RegExp(`(['"]?)${name}\\1`, 'gi');
    return acc.replace(
      re,
      () => `${FONT_ISOLATE_PREFIX}${name.replace(/\s+/g, '')}`,
    );
  }, code);

/**
 * 重命名单个 style 节点内泄漏的 @font-face（仅含 @font-face 时处理）
 *
 * @param style host 上的 style 元素
 */
const isolateHostStyleNode = (style: HTMLStyleElement) => {
  const text = style.textContent || '';
  if (!/@font-face/i.test(text)) return;
  const renamed = isolateFontNames(text);
  if (renamed !== text) style.textContent = renamed;
};

/**
 * 无界子应用字体隔离钩子
 *
 * 2026年6月15日 fjl modify
 * 子应用字体经两条路径泄漏，本钩子分别拦截：
 * 1. cssLoader：处理子应用原始 CSS 文本（@font-face 定义与 font-family 引用）；
 * 2. host 观察器：wujie 用 cssRule.cssText 二次生成 @font-face 后 appendChild 到
 *    <wujie-app> host（主应用 light DOM），这条不经 cssLoader，是污染系统微软雅黑的真正源头，
 *    用观察器监听 host 的 style 增删持续兜底。
 *
 * @returns wujieCssLoader 供组件拼装进 wujiePlugins 的 cssLoader 钩子
 */
export default function useWujieFontIsolation() {
  let fontFaceObserver: MutationObserver | null = null;
  const hostObservers: MutationObserver[] = [];

  /**
   * 处理单个 <wujie-app> host：重命名既有 style，并监听后续 style 增删
   */
  const isolateHostFontFace = (host: Element) => {
    host.querySelectorAll('style').forEach(isolateHostStyleNode);
    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeName === 'STYLE') {
            isolateHostStyleNode(n as HTMLStyleElement);
          }
        });
      }
    });
    obs.observe(host, { childList: true });
    hostObservers.push(obs);
  };

  // 启动监听：处理已存在的 host，并监听后续新增的 <wujie-app>
  onMounted(() => {
    document.querySelectorAll('wujie-app').forEach(isolateHostFontFace);
    fontFaceObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeName === 'WUJIE-APP') isolateHostFontFace(n as Element);
        });
      }
    });
    fontFaceObserver.observe(document.body, { childList: true, subtree: true });
  });

  // 组件卸载时停止所有观察器
  onBeforeUnmount(() => {
    fontFaceObserver?.disconnect();
    fontFaceObserver = null;
    hostObservers.forEach((o) => o.disconnect());
    hostObservers.length = 0;
  });

  return {
    // 供组件拼装进 wujiePlugins 的 cssLoader 钩子
    wujieCssLoader: (code: string) => isolateFontNames(code),
  };
}
