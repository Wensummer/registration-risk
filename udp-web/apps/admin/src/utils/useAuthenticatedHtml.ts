import { onBeforeUnmount, ref, watch } from 'vue';

/**
 * 处理富文本 HTML 中需要鉴权的 <img> 标签，
 * 将 src 替换为 blob URL，解决 <img> 无法带 token 的问题。
 *
 * @param htmlRef 原始 HTML 的 ref
 * @param fetchFn 鉴权请求函数，传入 src URL，返回 blob URL 字符串
 * @param pattern 可选，匹配哪些 src 需要处理，默认匹配 /api/common/preview/
 */
export function useAuthenticatedHtml(
  htmlRef: ReturnType<typeof ref<string>>,
  fetchFn: (url: string) => Promise<string>,
  pattern?: RegExp,
) {
  const matchPattern = pattern || /\/api\/common\/preview\//;

  const processedHtml = ref('');
  const loading = ref(false);

  /** 当前持有的 blob URL，组件卸载时释放 */
  const activeBlobUrls = new Set<string>();

  /** src → blob URL 缓存，避免重复请求 */
  const cache = new Map<string, string>();

  function revokeAll() {
    activeBlobUrls.forEach((url) => URL.revokeObjectURL(url));
    activeBlobUrls.clear();
  }

  async function processHtml(html: string) {
    if (!html) {
      processedHtml.value = '';
      return;
    }

    // 找出所有需要鉴权的 img src
    const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
    const allSrcs: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = imgRegex.exec(html)) !== null) {
      const src = match[1];
      if (src && matchPattern.test(src)) {
        allSrcs.push(src);
      }
    }

    if (allSrcs.length === 0) {
      processedHtml.value = html;
      return;
    }

    loading.value = true;
    try {
      // 去重
      const uniqueSrcs = [...new Set(allSrcs)];

      // 并发请求（未命中缓存的）
      const toFetch = uniqueSrcs.filter((src) => !cache.has(src));
      if (toFetch.length > 0) {
        const results = await Promise.allSettled(
          toFetch.map(async (src) => {
            const blobUrl = await fetchFn(src);
            cache.set(src, blobUrl);
            activeBlobUrls.add(blobUrl);
          }),
        );
        // 记录失败的（保留原始 src）
        results.forEach((r, i) => {
          if (r.status === 'rejected' && toFetch[i]) {
            cache.set(toFetch[i]!, toFetch[i]!); // fallback 原始 src
          }
        });
      }

      // 替换 HTML 中的 src
      let result = html;
      cache.forEach((blobUrl, src) => {
        if (blobUrl !== src) {
          // 同时匹配双引号和单引号
          result = result.replaceAll(`src="${src}"`, `src="${blobUrl}"`);
          result = result.replaceAll(`src='${src}'`, `src='${blobUrl}'`);
        }
      });
      processedHtml.value = result;
    } finally {
      loading.value = false;
    }
  }

  // 监听原始 HTML 变化，自动重新处理
  watch(htmlRef, (val) => processHtml(val || ''), { immediate: true });

  onBeforeUnmount(() => {
    revokeAll();
    cache.clear();
  });

  return { processedHtml, loading };
}
