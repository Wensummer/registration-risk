/**
 * 主题同步工具
 * 用于在子应用中监听主应用的主题变化并同步
 */

const PREFERENCES_KEY = 'preferences';

// 预设主题颜色映射（与主应用保持一致）
const BUILTIN_THEME_COLORS: Record<string, string> = {
  'udp-blue': 'hsl(217 86% 54%)',
  'technology-blue': 'hsl(201 99% 50%)',
  'wisdom-purple': 'hsl(239 97% 75%)',
  'vitality-orange': 'hsl(21 96% 64%)',
  'party-red': 'hsl(1 83% 47%)',
};

interface ThemeConfig {
  builtinType?: string;
  colorPrimary?: string;
  mode?: string;
}

interface Preferences {
  theme?: ThemeConfig;
}

/**
 * 查找主应用的 preferences key
 */
function findMainAppPreferencesKey(): string {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('udp-web') && key.endsWith(PREFERENCES_KEY)) {
      return key;
    }
  }
  return `udp-${PREFERENCES_KEY}`;
}

/**
 * 获取存储的主题配置
 */
function getStoredPreferences(): Preferences | null {
  try {
    const key = findMainAppPreferencesKey();
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed?.value || parsed;
    }
  } catch (e) {
    console.warn('[ThemeSync] 读取主题配置失败:', e);
  }
  return null;
}

/**
 * 获取主题颜色
 */
function getThemeColor(preferences: Preferences | null): string {
  const { theme } = preferences || {};

  if (theme?.colorPrimary) {
    return theme.colorPrimary;
  }

  if (theme?.builtinType && BUILTIN_THEME_COLORS[theme.builtinType]) {
    return BUILTIN_THEME_COLORS[theme.builtinType] ?? 'hsl(217 86% 54%)';
  }

  return BUILTIN_THEME_COLORS['udp-blue'] ?? 'hsl(217 86% 54%)';
}

/**
 * 同步主题到子应用
 */
function syncTheme(preferences: Preferences | null): void {
  const root = document.documentElement;
  const theme = preferences?.theme;

  // 同步主题模式（亮色/暗色）
  if (theme?.mode) {
    const dark = theme.mode === 'dark';
    root.classList.toggle('dark', dark);
  }

  // 同步主题类型
  if (theme?.builtinType) {
    root.dataset.theme = theme.builtinType;
  }

  // 同步主题颜色
  const colorPrimary = getThemeColor(preferences);
  if (colorPrimary) {
    // --primary 供 Tailwind 使用（值格式为 HSL 分量，不带 hsl() 包装）
    // --el-color-primary 供 Element Plus 使用（值格式为完整 hsl()）
    const hslMatch = colorPrimary.match(/hsl\(([^)]+)\)/);
    if (hslMatch) {
      root.style.setProperty('--primary', hslMatch[1] ?? '217 86% 54%');
    }
    root.style.setProperty('--el-color-primary', colorPrimary);
  }

  console.log('[ThemeSync] 主题已同步:', {
    mode: theme?.mode,
    builtinType: theme?.builtinType,
    colorPrimary,
  });
}

/**
 * 创建主题同步实例
 */
export function createThemeSync() {
  let lastTheme: string | null = null;
  let cleanup: (() => void) | null = null;

  const handleStorageChange = (e: StorageEvent) => {
    if (e.key && e.key.endsWith(PREFERENCES_KEY) && e.key.startsWith('udp-web')) {
      try {
        const parsed = e.newValue ? JSON.parse(e.newValue) : null;
        const preferences = parsed?.value || parsed;
        if (preferences) {
          syncTheme(preferences);
        }
      } catch (err) {
        console.warn('[ThemeSync] 解析主题配置失败:', err);
      }
    }
  };

  const checkThemeChange = () => {
    const preferences = getStoredPreferences();
    if (preferences) {
      const currentTheme = JSON.stringify(preferences.theme);
      if (currentTheme !== lastTheme) {
        lastTheme = currentTheme;
        syncTheme(preferences);
      }
    }
  };

  const start = () => {
    // 初始化时同步一次
    const preferences = getStoredPreferences();
    if (preferences) {
      lastTheme = JSON.stringify(preferences.theme);
      syncTheme(preferences);
    }

    // 监听 localStorage 变化
    window.addEventListener('storage', handleStorageChange);

    // 定时检查主题变化（用于同一页面内的变化）
    const intervalId = setInterval(checkThemeChange, 500);

    cleanup = () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(intervalId);
      cleanup = null;
    };

    return cleanup;
  };

  const stop = () => {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
  };

  return { start, stop };
}

export default createThemeSync;
