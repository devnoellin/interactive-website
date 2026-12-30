import { computed, reactive } from 'vue';
import type { DrawerPanelId, EasterEggSpot, Locale, StationId } from '@/core/data/types';

const TOTAL_STATION_COUNT = 4;
const DEFAULT_CAT_ORIGIN_X_PCT = 50;
const DEFAULT_CAT_ORIGIN_Y_PCT = 72;

export type StreetViewMode = 'corridor' | 'panorama';

const state = reactive({
  locale: 'zh-TW' as Locale,
  completedStations: new Set<StationId>(),
  activeStation: null as StationId | null,
  activeEasterEgg: null as EasterEggSpot | null,
  isMenuOpen: false,
  activePanel: 'none' as DrawerPanelId,
  isCatModalOpen: false,
  catZoomOrigin: {
    xPct: DEFAULT_CAT_ORIGIN_X_PCT,
    yPct: DEFAULT_CAT_ORIGIN_Y_PCT,
  },
  // 預設不自動彈出左側待辦清單，讓旅人一進畫面就能直接沉浸在完整大稻埕街道（隨時可點右下角小清單開啟）
  isChecklistOpen: false,
  hasDismissedInitialDrawer: true,
  isSunsetMode: false,
  isSoundEnabled: false,
  streetViewMode: 'corridor' as StreetViewMode,
  scrollProgress: 0,
  requestedScrollRatio: null as number | null,
});

const completedCount = computed(() => state.completedStations.size);
const isAllCompleted = computed(() => state.completedStations.size >= TOTAL_STATION_COUNT);

export function useWalkState() {
  return {
    state,
    completedCount,
    isAllCompleted,
  };
}
