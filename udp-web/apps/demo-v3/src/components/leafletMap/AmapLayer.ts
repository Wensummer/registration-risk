import L from 'leaflet';
import './Leaflet.CustomLayer';
import AMapLoader from '@amap/amap-jsapi-loader';
import { mapConfig } from '#/config/mapConfig';

/**
 * 高德地图内置样式
 */
export const AMAP_STYLES: Record<string, string> = {
  normal: 'amap://styles/normal',
  dark: 'amap://styles/dark',
  light: 'amap://styles/light',
  whitesmoke: 'amap://styles/whitesmoke',
  fresh: 'amap://styles/fresh',
  grey: 'amap://styles/grey',
  graffiti: 'amap://styles/graffiti',
  macaron: 'amap://styles/macaron',
  blue: 'amap://styles/blue',
  darkblue: 'amap://styles/darkblue',
  wine: 'amap://styles/wine',
};

interface AmapLayerOptions {
  minZoom?: number;
  maxZoom?: number;
  opacity?: number;
  visible?: boolean;
  zIndex?: number;
  apiKey?: string;
  securityConfig?: {
    securityJsCode: string;
  };
  amapConfig?: {
    zoomEnable?: boolean;
    dragEnable?: boolean;
    resizeEnable?: boolean;
    animateEnable?: boolean;
    jogEnable?: boolean;
    mapStyle?: string;
  };
}

const DEFAULT_CONFIG: AmapLayerOptions = {
  minZoom: 3,
  maxZoom: 20,
  opacity: 1,
  visible: true,
  zIndex: 100,
  apiKey: '',
  securityConfig: {
    securityJsCode: '',
  },
  amapConfig: {
    zoomEnable: true,
    dragEnable: true,
    resizeEnable: false,
    animateEnable: false,
    jogEnable: false,
    mapStyle: 'amap://styles/whitesmoke',
  },
};

/**
 * 高德地图图层类
 */
export class AmapLayer {
  private map: L.Map | null = null;
  private customLayer: any = null;
  private amapInstance: any = null;
  private amapContainer: HTMLDivElement | null = null;
  private options: AmapLayerOptions;
  private isLoaded = false;
  private resizeHandler: (() => void) | null = null;

  constructor(options: AmapLayerOptions = {}) {
    this.options = { ...DEFAULT_CONFIG, ...options };
  }

  /**
   * 添加到地图
   */
  async addTo(map: L.Map, center: [number, number], zoom: number): Promise<void> {
    if (this.isLoaded) {
      console.warn('AmapLayer is already loaded');
      return;
    }

    try {
      this.map = map;
      await this.loadAmapSDK();
      this.createAmapContainer();
      this.initCustomLayer();
      this.initAmap(center, zoom);
      this.setupEventListeners();
      this.isLoaded = true;
    } catch (error) {
      console.error('Failed to add AmapLayer:', error);
      throw error;
    }
  }

  /**
   * 加载高德地图SDK
   */
  private async loadAmapSDK(): Promise<void> {
    try {
      if ((window as any).AMap) {
        return;
      }

      (window as any)._AMapSecurityConfig = this.options.securityConfig;

      await AMapLoader.load({
        key: this.options.apiKey || mapConfig.key,
        version: '2.0',
        plugins: [],
      });
    } catch (error) {
      console.error('高德地图 SDK 加载失败:', error);
      throw error;
    }
  }

  /**
   * 创建高德地图容器
   */
  private createAmapContainer(): void {
    let aMapScale = 1;

    this.amapContainer = document.createElement('div');
    this.amapContainer.id = `amap-container-${Date.now()}`;

    const mapContainer = this.map?.getContainer();
    if (!mapContainer) {
      throw new Error('Map container not found');
    }

    const containerRect = mapContainer.getBoundingClientRect();
    let width = containerRect.width;
    let height = containerRect.height;

    // 如果容器尺寸为 0，使用默认值
    if (width === 0 || height === 0) {
      console.warn('Map container size is 0, using default size');
      width = 800;
      height = 600;
    }

    Object.assign(this.amapContainer.style, {
      position: 'absolute',
      width: `${width * 1 / aMapScale}px`,
      height: `${height * 1 / aMapScale}px`,
      pointerEvents: 'none',
      zIndex: '-1',
    });

    document.body.appendChild(this.amapContainer);

    this.resizeHandler = () => {
      if (this.amapContainer && this.map) {
        const mapContainer = this.map.getContainer();
        if (mapContainer) {
          const rect = mapContainer.getBoundingClientRect();
          Object.assign(this.amapContainer.style, {
            width: `${rect.width * 1 / aMapScale}px`,
            height: `${rect.height * 1 / aMapScale}px`,
          });

          if (this.amapInstance) {
            this.amapInstance.getSize();
            this.amapInstance.setFitView();
          }
        }
      }
    };

    window.addEventListener('resize', this.resizeHandler);

    setTimeout(() => {
      if (this.resizeHandler) {
        this.resizeHandler();
      }
    }, 0);
  }

  /**
   * 初始化自定义图层
   */
  private initCustomLayer(): void {
    if (!this.amapContainer || !(L as any).customLayer) {
      throw new Error('Custom layer not available or container not created');
    }

    this.customLayer = (L as any).customLayer({
      container: this.amapContainer,
      minZoom: this.options.minZoom,
      maxZoom: this.options.maxZoom,
      opacity: this.options.opacity,
      visible: this.options.visible,
      zIndex: this.options.zIndex,
    });

    this.setupCustomLayerEvents();
  }

  /**
   * 设置自定义图层事件
   */
  private setupCustomLayerEvents(): void {
    if (!this.customLayer) return;

    this.customLayer.on('layer-render', (e: any) => {
      if (this.amapInstance && e.target._zoom && e.target._center) {
        const zoom = e.target._zoom;
        const center = [e.target._center.lng, e.target._center.lat];
        this.amapInstance.setZoomAndCenter(zoom, center, true);
      }
    });
  }

  /**
   * 初始化高德地图实例
   */
  private initAmap(center: [number, number], zoom: number): void {
    if (!(window as any).AMap || !this.amapContainer) {
      throw new Error('AMap SDK not loaded or container not available');
    }

    this.options.amapConfig = { ...DEFAULT_CONFIG.amapConfig, ...this.options.amapConfig };
    if (this.options.amapConfig?.mapStyle) {
      this.options.amapConfig.mapStyle = this.convertMapStyleName(this.options.amapConfig.mapStyle);
    }

    this.amapInstance = new (window as any).AMap.Map(this.amapContainer.id, {
      ...this.options.amapConfig,
      resizeEnable: false,
      viewMode: '2D',
    });

    const position = new (window as any).AMap.LngLat(center[1], center[0]);
    this.amapInstance.setCenter(position);
    this.amapInstance.setZoom(zoom);

    this.customLayer.addTo(this.map);
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    // 可以在这里添加其他事件监听器
  }

  /**
   * 设置图层可见性
   */
  setVisible(visible: boolean): void {
    if (this.customLayer) {
      if (visible) {
        this.customLayer.show();
      } else {
        this.customLayer.hide();
      }
    }
  }

  /**
   * 设置图层透明度
   */
  setOpacity(opacity: number): void {
    if (this.customLayer) {
      this.customLayer.setOpacity(opacity);
    }
  }

  private convertMapStyleName(style: string): string {
    return style in AMAP_STYLES ? AMAP_STYLES[style] : style;
  }

  /**
   * 设置高德地图样式
   */
  setMapStyle(style: string): void {
    if (this.amapInstance) {
      const styleUrl = this.convertMapStyleName(style);
      if (styleUrl) {
        this.amapInstance.setMapStyle(styleUrl);
        if (this.options.amapConfig) {
          this.options.amapConfig.mapStyle = style;
        }
      }
    }
  }

  /**
   * 获取当前地图样式
   */
  getMapStyle(): string | undefined {
    return this.options.amapConfig?.mapStyle;
  }

  /**
   * 获取所有可用的内置样式
   */
  getAvailableStyles(): Record<string, string> {
    return AMAP_STYLES;
  }

  /**
   * 设置图层z-index
   */
  setZIndex(zIndex: number): void {
    if (this.customLayer) {
      this.customLayer.setZIndex(zIndex);
    }
  }

  /**
   * 获取高德地图实例
   */
  getAmapInstance(): any {
    return this.amapInstance;
  }

  /**
   * 获取自定义图层实例
   */
  getCustomLayer(): any {
    return this.customLayer;
  }

  /**
   * 销毁图层
   */
  destroy(): void {
    if (this.customLayer) {
      this.customLayer.remove();
      this.customLayer = null;
    }

    if (this.amapInstance) {
      this.amapInstance.destroy();
      this.amapInstance = null;
    }

    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);

      if (this.map) {
        this.map.off('move', this.resizeHandler);
        this.map.off('zoom', this.resizeHandler);
      }

      this.resizeHandler = null;
    }

    if (this.amapContainer && this.amapContainer.parentNode) {
      this.amapContainer.parentNode.removeChild(this.amapContainer);
      this.amapContainer = null;
    }

    this.map = null;
    this.isLoaded = false;
  }

  /**
   * 检查图层是否已加载
   */
  isLayerLoaded(): boolean {
    return this.isLoaded;
  }
}

/**
 * 创建高德地图图层的工厂函数
 */
export function createAmapLayer(options: AmapLayerOptions = {}): AmapLayer {
  return new AmapLayer(options);
}
