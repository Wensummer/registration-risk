<template>
  <div ref="mapContainer" class="map-container"></div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, defineProps, defineEmits, defineExpose } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createAmapLayer, AmapLayer } from './AmapLayer';
import { mapConfig } from '#/config/mapConfig';

interface Props {
  center?: number[];
  zoom?: number;
}

const props = withDefaults(defineProps<Props>(), {
  center: () => [],
  zoom: 13,
});

const emit = defineEmits<{
  (e: 'mapClick', data: any): void;
  (e: 'gridClick', data: any): void;
  (e: 'gridLabelClick', data: any): void;
}>();

const mapContainer = ref<HTMLDivElement>();
let map: L.Map | null = null;
let layerGroup: L.FeatureGroup | null = null;
let layerList: { id: string; layer: L.Layer }[] = [];
let currentHighlightedMarker: L.Marker | null = null;
let originalIcons: Record<number, L.Icon> = {};
let layerMarkers: Record<string, L.Marker[]> = {};
let amapLayer: AmapLayer | null = null;
let tileLayers: L.TileLayer[] = []; // 瓦片图层列表

const GD_TILE_LAYERS = {
  vec: {
    url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=7&x={x}&y={y}&z={z}',
    options: { layer: 'vec', subdomains: ['1', '2', '3', '4'] },
  },
  img: [
    {
      url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      options: { layer: 'img', subdomains: ['1', '2', '3', '4'] },
    },
    {
      url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}',
      options: { layer: 'img', subdomains: ['1', '2', '3', '4'] },
    },
  ],
};

watch(
  () => props.center,
  (newVal) => {
    if (newVal && newVal.length > 0) {
      if (!map && mapContainer.value) {
        initMap();
      }
    }
  },
  { immediate: false }
);

onMounted(() => {
  if (props.center && props.center.length > 0) {
    initMap();
  }
});

onBeforeUnmount(() => {
  destroyMap();
});

const initMap = async () => {
  if (!mapContainer.value || map) return;

  map = L.map(mapContainer.value, {
    crs: L.CRS.EPSG3857,
    center: props.center as L.LatLngExpression,
    zoom: props.zoom,
    attributionControl: false,
    zoomControl: false,
  });

  // 先加载高德瓦片图层
  loadGdTileLayer('vec');

  // 确保 Leaflet 地图正确渲染
  setTimeout(() => {
    map?.invalidateSize();
    // 延迟加载高德地图样式图层
    loadAmap();
  }, 100);

  layerGroup = L.featureGroup().addTo(map);
};

// 加载高德瓦片图层
const loadGdTileLayer = (type: string = 'vec') => {
  if (!map) return;

  const layers = (GD_TILE_LAYERS as any)[type];
  if (type === 'vec' && layers) {
    const tileLayer = L.tileLayer(layers.url, layers.options).addTo(map);
    tileLayers.push(tileLayer);
  } else if (type === 'img' && Array.isArray(layers)) {
    layers.forEach((layerConfig) => {
      const tileLayer = L.tileLayer(layerConfig.url, layerConfig.options).addTo(map);
      tileLayers.push(tileLayer);
    });
  }
};

const loadGdMap = (type: string = 'vec') => {
  if (!map) return;

  // 移除旧的瓦片图层
  tileLayers.forEach((layer) => {
    map?.removeLayer(layer);
  });
  tileLayers = [];

  const layers = (GD_TILE_LAYERS as any)[type];
  if (type === 'vec' && layers) {
    const tileLayer = L.tileLayer(layers.url, layers.options).addTo(map);
    tileLayers.push(tileLayer);
    // 平面图模式加载高德地图样式图层
    if (!amapLayer) {
      loadAmap();
    }
  } else if (type === 'img' && Array.isArray(layers)) {
    // 影像图模式移除高德地图样式图层
    removeAmapLayer();
    layers.forEach((layerConfig) => {
      const tileLayer = L.tileLayer(layerConfig.url, layerConfig.options).addTo(map);
      tileLayers.push(tileLayer);
    });
  }
};

const loadAmap = async () => {
  try {
    if (!map || !props.center?.length) return;

    amapLayer = createAmapLayer({
      opacity: 1,
      apiKey: mapConfig.key,
      securityConfig: {
        securityJsCode: mapConfig.securityJsCode,
      },
      amapConfig: {
        mapStyle: 'macaron',
      },
    });

    await amapLayer.addTo(map, props.center as [number, number], props.zoom);
    console.log('✅ 高德地图加载成功');
  } catch (error) {
    console.error('❌ 高德地图加载失败:', error);
  }
};

const removeAmapLayer = () => {
  if (amapLayer) {
    amapLayer.destroy();
    amapLayer = null;
    console.log('高德地图图层已移除');
  }
};

const removeLayer = (layerId: string) => {
  const layer = layerList.find((e) => e.id === layerId);
  if (layer) {
    layerGroup?.removeLayer(layer.layer);
    layerList = layerList.filter((e) => e.id !== layerId);
  }
};

const removeAllLayer = () => {
  layerList.forEach((item) => {
    removeLayer(item.id);
  });
};

const loadPointLayer = (
  layerId: string,
  data: any[],
  icon: L.IconOptions,
  highlightIcon: L.IconOptions
) => {
  if (!map) return;

  removeLayer(layerId);
  const pointLayer = L.layerGroup();
  layerList.push({ id: layerId, layer: pointLayer });

  const markers: L.Marker[] = [];
  for (let i = 0; i < data.length; i++) {
    const it = data[i];
    const markerIcon = L.icon(icon);
    const marker = L.marker([it.lat, it.lng], {
      icon: markerIcon,
    } as L.MarkerOptions);

    (marker as any).customData = { ...it };

    marker.on('click', (e) => {
      const markerInstance = e.target;
      toggleHighlight(marker, highlightIcon);
      emit('mapClick', (markerInstance as any).customData);
    });
    markers.push(marker);
  }

  markers.forEach((p) => {
    pointLayer.addLayer(p);
    originalIcons[(p as any)._leaflet_id] = p.getIcon();
  });

  layerMarkers[layerId] = markers;
  layerGroup?.addLayer(pointLayer);
};

const toggleHighlight = (marker: L.Marker, highlightIcon: L.IconOptions) => {
  if (currentHighlightedMarker) {
    const originalIcon = originalIcons[(currentHighlightedMarker as any)._leaflet_id];
    if (originalIcon) {
      currentHighlightedMarker.setIcon(originalIcon);
    }
  }

  if (currentHighlightedMarker === marker) {
    currentHighlightedMarker = null;
  } else {
    currentHighlightedMarker = marker;
    marker.setIcon(L.icon(highlightIcon));
  }
};

const clearHighlight = () => {
  if (currentHighlightedMarker) {
    const originalIcon = originalIcons[(currentHighlightedMarker as any)._leaflet_id];
    if (originalIcon) {
      currentHighlightedMarker.setIcon(originalIcon);
    }
    currentHighlightedMarker = null;
  }
};

const centerAndZoom = (lat: number, lng: number, zoom: number) => {
  if (map) {
    map.setView([lat, lng], zoom);
  }
};

const loadGridLayer = (layerId: string, data: any, style: any) => {
  if (!map) return;

  removeLayer(layerId);
  const gridLayer = L.geoJSON(data, {
    style: () => style,
    onEachFeature: (feature, layer) => {
      const bounds = (layer as L.Polygon).getBounds();
      const center = bounds.getCenter();

      const labelText = feature.properties?.name || '';
      const labelIcon = L.divIcon({
        className: 'grid-label',
        html: `<div class="grid-label-text" data-id="${layerId}" data-name="${labelText}">${labelText}</div>`,
        iconSize: null as any,
      });

      const labelMarker = L.marker(center, {
        icon: labelIcon,
        interactive: true,
      });

      layer.on('click', () => {
        emit('gridClick', {
          deptId: layerId,
          deptName: labelText,
        });
      });

      labelMarker.on('click', () => {
        emit('gridLabelClick', {
          deptId: layerId,
          deptName: labelText,
        });
      });

      layerGroup?.addLayer(labelMarker);
    },
  });

  layerList.push({ id: layerId, layer: gridLayer });
  layerGroup?.addLayer(gridLayer);
};

const removeAllLabels = () => {
  if (layerGroup) {
    layerGroup.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        const icon = layer.getIcon();
        if (icon && icon.options && icon.options.className === 'grid-label') {
          layerGroup?.removeLayer(layer);
        }
      }
    });
  }
};

const destroyMap = () => {
  removeAmapLayer();
  if (map) {
    map.remove();
    map = null;
  }
  layerList = [];
  originalIcons = {};
  layerMarkers = {};
  currentHighlightedMarker = null;
};

defineExpose({
  removeLayer,
  removeAllLayer,
  loadPointLayer,
  loadGridLayer,
  removeAllLabels,
  centerAndZoom,
  loadGdMap,
  clearHighlight,
});
</script>

<style scoped lang="scss">
.map-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>

<style>
.grid-label {
  text-align: center;
  border: 0;
  background: transparent;
}

.grid-label-text {
  font-weight: bold;
  font-size: 14px;
  color: #000;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
  text-align: center;
  pointer-events: none;
  display: block;
  transform: none;
}
</style>
