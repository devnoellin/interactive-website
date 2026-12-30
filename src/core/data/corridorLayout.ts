import type { StationId } from './types';

export const STREET_3D_CONFIG = {
  focalLength: 740,
  maxCameraZ: 4060,
  minRenderDz: 130,
  maxRenderDz: 5200,
  horizonRatioY: 0.54,
  groundWorldY: 360,
  endwallWorldZ: 4820,
  endwallWorldW: 2106,
  endwallWorldH: 825,
  endwallWorldY: -52,
} as const;

export interface StreetBuildingSpec {
  id: string;
  stationId?: StationId;
  orderCode?: string;
  side: 'left' | 'right';
  image: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  worldW: number;
  worldH: number;
  doorOffsetX: number;
  doorOffsetY: number;
  /** 淡出街景襯景房屋（純背景氛圍，無互動、柔和淡出不搶主視覺） */
  isBackdrop?: boolean;
  baseAlpha?: number;
  title?: { 'zh-TW': string; 'en-US': string };
  ctaLabel?: { 'zh-TW': string; 'en-US': string };
}

export interface StreetSidewalkPropSpec {
  id: string;
  image: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  worldW: number;
  worldH: number;
  hoverAnim: 'hop' | 'wiggle' | 'sway';
  tooltip: { 'zh-TW': string; 'en-US': string };
  actionKind: 'cat' | 'station' | 'none';
  stationId?: StationId;
}

export interface StreetLanternGarlandSpec {
  id: string;
  worldZ: number;
}

function bottomAlignedY(worldH: number, lift = 0): number {
  return STREET_3D_CONFIG.groundWorldY - worldH * 0.5 - lift;
}

/** 兩側迪化街二層巴洛克紅磚街屋（4 大可進店地標＋8 棟純裝飾連棟鄰房，全程零空景斷層） */
export const STREET_3D_BUILDINGS: StreetBuildingSpec[] = [
  // 入口兩側迎賓老街商行（含完整外側馬背山牆與後落延伸屋身，內側街面鎖齊於 ±350 路緣線）
  {
    id: 'entry-left-shophouse',
    side: 'left',
    image: './art/street-bldg-grocery.webp',
    worldX: -768,
    worldY: bottomAlignedY(788),
    worldZ: 740,
    worldW: 825,
    worldH: 788,
    doorOffsetX: 180,
    doorOffsetY: 160,
  },
  {
    id: 'entry-right-shophouse',
    side: 'right',
    image: './art/street-bldg-bakery.webp',
    worldX: 874,
    worldY: bottomAlignedY(756),
    worldZ: 860,
    worldW: 1047,
    worldH: 756,
    doorOffsetX: -220,
    doorOffsetY: 140,
  },

  // 站點 01（左側）：百年中藥行（含完整左側轉角山牆，與前後鄰房同 3/4 街角透視）
  {
    id: 'bldg-herbal',
    stationId: 'herbal',
    orderCode: '01',
    side: 'left',
    image: './art/street-bldg-herbal.webp',
    worldX: -675,
    worldY: bottomAlignedY(784),
    worldZ: 1480,
    worldW: 690,
    worldH: 784,
    doorOffsetX: 120,
    doorOffsetY: 155,
    title: { 'zh-TW': '百年中藥行', 'en-US': 'Century Apothecary' },
    ctaLabel: { 'zh-TW': '走進抓一帖平安茶 →', 'en-US': 'Pack Herbal Tea →' },
  },

  // 補位鄰房（右側，含完整右側轉角山牆，順接入口餅舖與永樂布市，純觀賞無功能）
  {
    id: 'filler-right-bookshop',
    side: 'right',
    image: './art/street-bldg-filler-right-1.webp',
    worldX: 695,
    worldY: bottomAlignedY(776),
    worldZ: 1560,
    worldW: 695,
    worldH: 776,
    doorOffsetX: -115,
    doorOffsetY: 140,
  },

  // 補位鄰房（左側，含完整左側轉角山牆，純觀賞無功能）
  {
    id: 'filler-left-bamboo',
    side: 'left',
    image: './art/street-bldg-filler-left-1.webp',
    worldX: -675,
    worldY: bottomAlignedY(784),
    worldZ: 2220,
    worldW: 685,
    worldH: 784,
    doorOffsetX: 115,
    doorOffsetY: 150,
  },

  // 站點 02（右側）：永樂布市（含完整右側馬背山牆、後落白牆與轉角石磚巷道，內側街面鎖齊於右側街線）
  {
    id: 'bldg-yongle',
    stationId: 'poster',
    orderCode: '02',
    side: 'right',
    image: './art/street-bldg-yongle.webp',
    worldX: 826,
    worldY: bottomAlignedY(715),
    worldZ: 2260,
    worldW: 1018,
    worldH: 715,
    doorOffsetX: -245,
    doorOffsetY: 145,
    title: { 'zh-TW': '永樂布市', 'en-US': 'Yongle Fabric Market' },
    ctaLabel: { 'zh-TW': '走進拼永樂海報 →', 'en-US': 'Restore 1924 Poster →' },
  },

  // 站點 03（左側）：百年老茶行（含完整左側轉角山牆，與前後鄰房同 3/4 街角透視）
  {
    id: 'bldg-tea',
    stationId: 'tea',
    orderCode: '03',
    side: 'left',
    image: './art/street-bldg-tea.webp',
    worldX: -675,
    worldY: bottomAlignedY(786),
    worldZ: 2960,
    worldW: 660,
    worldH: 786,
    doorOffsetX: 120,
    doorOffsetY: 155,
    title: { 'zh-TW': '百年老茶行', 'en-US': 'Formosa Tea House' },
    ctaLabel: { 'zh-TW': '走進沏一壺包種茶 →', 'en-US': 'Brew Baozhong Tea →' },
  },

  // 補位鄰房（右側，順接永樂布市與霞海城隍廟，純觀賞無功能）
  {
    id: 'filler-right-silk',
    side: 'right',
    image: './art/street-bldg-filler-right-2.webp',
    worldX: 670,
    worldY: bottomAlignedY(774),
    worldZ: 2980,
    worldW: 635,
    worldH: 774,
    doorOffsetX: -110,
    doorOffsetY: 140,
  },

  // 站點 04（右側）：台北霞海城隍廟（退齊至右側統一街線）
  {
    id: 'bldg-xiahai',
    stationId: 'lantern',
    orderCode: '04',
    side: 'right',
    image: './art/street-bldg-xiahai.webp',
    worldX: 705,
    worldY: bottomAlignedY(660),
    worldZ: 3720,
    worldW: 775,
    worldH: 660,
    doorOffsetX: -135,
    doorOffsetY: 120,
    title: { 'zh-TW': '台北霞海城隍廟', 'en-US': 'Xiahai City God Temple' },
    ctaLabel: { 'zh-TW': '走進搖一支霞海靈籤 →', 'en-US': 'Draw a Fortune Slip →' },
  },

  // 補位鄰房（左側，順接百年老茶行與街尾南北貨，純觀賞無功能）
  {
    id: 'filler-left-herbdrink',
    side: 'left',
    image: './art/street-bldg-filler-left-2.webp',
    worldX: -660,
    worldY: bottomAlignedY(780),
    worldZ: 3740,
    worldW: 640,
    worldH: 780,
    doorOffsetX: 110,
    doorOffsetY: 150,
  },

  // 街尾兩側對稱紅磚老商行（含完整馬背山牆與後落延伸屋身，腳緣全程落於馬路側而不位移踩上碼頭人行道）
  {
    id: 'tail-left-shophouse',
    side: 'left',
    image: './art/street-bldg-grocery.webp',
    worldX: -799,
    worldY: bottomAlignedY(762),
    worldZ: 4320,
    worldW: 798,
    worldH: 762,
    doorOffsetX: 170,
    doorOffsetY: 160,
  },
  {
    id: 'tail-right-shophouse',
    side: 'right',
    image: './art/street-bldg-bakery.webp',
    worldX: 874,
    worldY: bottomAlignedY(714),
    worldZ: 4320,
    worldW: 989,
    worldH: 714,
    doorOffsetX: -210,
    doorOffsetY: 140,
  },
];

/** 街道騎樓門階上的可愛小物件（緊貼各自店家騎樓石磚人行道與門階，不再飄出到馬路中央） */
export const STREET_3D_PROPS: StreetSidewalkPropSpec[] = [
  {
    id: 'street-cat',
    image: './art/fg-cat-sleep.webp',
    worldX: -530,
    worldY: bottomAlignedY(88, 30),
    worldZ: 1435,
    worldW: 168,
    worldH: 88,
    hoverAnim: 'hop',
    tooltip: { 'zh-TW': '點我摸摸騎樓店貓阿橘！', 'en-US': 'Pet Ah-Ju the Shop Cat!' },
    actionKind: 'cat',
  },
  {
    id: 'street-ferns-left',
    image: './art/fg-s1-ferns.webp',
    worldX: -605,
    worldY: bottomAlignedY(148, 34),
    worldZ: 1450,
    worldW: 138,
    worldH: 148,
    hoverAnim: 'sway',
    tooltip: { 'zh-TW': '騎樓綠意蕨類盆栽', 'en-US': 'Shaded Arcade Ferns' },
    actionKind: 'none',
  },
  {
    id: 'street-fabric-rack',
    image: './art/fg-s3-fabric-rack.webp',
    worldX: 540,
    worldY: bottomAlignedY(212, 24),
    worldZ: 2220,
    worldW: 152,
    worldH: 212,
    hoverAnim: 'wiggle',
    tooltip: { 'zh-TW': '永樂布行藍染花布捲', 'en-US': 'Yongle Indigo Fabric Rolls' },
    actionKind: 'station',
    stationId: 'poster',
  },
  {
    id: 'street-tea-tins',
    image: './art/fg-s4-tins.webp',
    worldX: -560,
    worldY: bottomAlignedY(76, 50),
    worldZ: 2920,
    worldW: 136,
    worldH: 76,
    hoverAnim: 'hop',
    tooltip: { 'zh-TW': '包種・烏龍・東方美人茶罐', 'en-US': 'Formosa Vintage Tea Tins' },
    actionKind: 'station',
    stationId: 'tea',
  },
  {
    id: 'street-xiahai-jiaobei',
    image: './art/fg-s5-jiaobei.webp',
    worldX: 550,
    worldY: bottomAlignedY(64, 24),
    worldZ: 3680,
    worldW: 114,
    worldH: 64,
    hoverAnim: 'hop',
    tooltip: { 'zh-TW': '霞海紅色聖筊・點我求靈籤', 'en-US': 'Xiahai Jiaobei · Draw a Fortune' },
    actionKind: 'station',
    stationId: 'lantern',
  },
];

/** 高懸於迪化老街天空的喜氣紅燈籠串（橫跨左右街屋屋簷，隨前進大幅透視放大掠過頭頂） */
export const STREET_3D_GARLANDS: StreetLanternGarlandSpec[] = [
  { id: 'garland-1', worldZ: 1080 },
  { id: 'garland-2', worldZ: 1840 },
  { id: 'garland-3', worldZ: 2600 },
  { id: 'garland-4', worldZ: 3360 },
  { id: 'garland-5', worldZ: 4100 },
];

export interface ProjectedPose {
  isVisible: boolean;
  screenX: number;
  screenY: number;
  scale: number;
  opacity: number;
  zIndex: number;
  dz: number;
}

export function projectStreetPoint(
  worldX: number,
  worldY: number,
  worldZ: number,
  camX: number,
  camY: number,
  camZ: number,
  vpX: number,
  vpY: number,
  viewportScale: number,
): ProjectedPose {
  const dz = worldZ - camZ;

  if (dz <= STREET_3D_CONFIG.minRenderDz || dz >= STREET_3D_CONFIG.maxRenderDz) {
    return { isVisible: false, screenX: 0, screenY: 0, scale: 0, opacity: 0, zIndex: 0, dz };
  }

  const scale = (STREET_3D_CONFIG.focalLength / dz) * viewportScale;
  const screenX = vpX + (worldX - camX) * scale;
  const screenY = vpY + (worldY - camY) * scale;

  let opacity = 1;

  if (dz > 3850) {
    opacity = Math.max(0, (STREET_3D_CONFIG.maxRenderDz - dz) / (STREET_3D_CONFIG.maxRenderDz - 3850));
  } else if (dz < 300) {
    opacity = Math.max(0, (dz - STREET_3D_CONFIG.minRenderDz) / (300 - STREET_3D_CONFIG.minRenderDz));
  }

  return {
    isVisible: opacity > 0.01,
    screenX,
    screenY,
    scale,
    opacity,
    zIndex: Math.max(1, Math.round(6200 - dz)),
    dz,
  };
}
