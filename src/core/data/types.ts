export type Locale = 'zh-TW' | 'en-US';

export type StationId = 'herbal' | 'poster' | 'tea' | 'lantern';

export type DrawerPanelId = 'none' | 'directory' | 'map' | 'postcard';

export type ShopCategory = 'all' | 'tea' | 'fabric' | 'herbal' | 'architecture';

export interface LocalizedText {
  'zh-TW': string;
  'en-US': string;
}

export interface StationMeta {
  id: StationId;
  orderNumber: string;
  checklistTitle: LocalizedText;
  tagLabel: LocalizedText;
  promptHint: LocalizedText;
  iconPath: string;
  sceneImage: string;
  scrollTargetRatio: number;
  tagLeftVh: number;
  tagTopVh: number;
  tagTiltDeg: number;
  arrowDirection: 'down-left' | 'down-right' | 'left' | 'right';
  storyTitle: LocalizedText;
  storyEra: string;
  storyBody: LocalizedText;
  stampLabel: LocalizedText;
}

export interface EasterEggSpot {
  id: string;
  collectNo: string;
  title: LocalizedText;
  era: string;
  summary: LocalizedText;
  detail: LocalizedText;
  leftVh: number;
  topVh: number;
  sceneImage: string;
  /** 特寫裁切焦點，讓卡片真正聚焦在貓咪／山牆／鐵花窗／老花磚細節上 */
  focusOrigin: string;
  focusScale: number;
}

export interface HeritageShopItem {
  id: string;
  category: Exclude<ShopCategory, 'all'>;
  name: LocalizedText;
  foundedYear: string;
  address: LocalizedText;
  highlight: LocalizedText;
  story: LocalizedText;
  sceneImage: string;
}

export interface MapBuildingLandmark {
  id: string;
  order: string;
  name: LocalizedText;
  era: string;
  categoryTag: LocalizedText;
  walkMinutes: LocalizedText;
  summary: LocalizedText;
  story: LocalizedText;
  tip: LocalizedText;
  image: string;
  /** 在 16:9 大稻埕手繪地圖上的精準百分比座標 */
  xPercent: number;
  yPercent: number;
  /** 獨立白邊去背建築貼紙與精準疊合座標 */
  stickerImage: string;
  boxLeftPct: number;
  boxTopPct: number;
  boxWidthPct: number;
  boxHeightPct: number;
  /** 可選對應長卷滾動比例，讓使用者從地圖直接跳回長卷逛該站 */
  streetScrollRatio?: number;
  linkedStationId?: StationId;
}

export interface HerbIngredient {
  id: string;
  name: LocalizedText;
  benefit: LocalizedText;
  color: string;
}

export interface TeaVariety {
  id: string;
  name: LocalizedText;
  shortLabel: string;
  tinColor: string;
  liquorColor: string;
  aromaNotes: LocalizedText;
  historySnippet: LocalizedText;
}

export interface PosterPiece {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  accentColor: string;
  slotIndex: number;
}
