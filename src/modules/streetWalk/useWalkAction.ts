import { setMuted } from '@/core/audio/useSoundEngine';
import type { DrawerPanelId, EasterEggSpot, Locale, StationId } from '@/core/data/types';
import { setLocale as setI18nLocale } from '@/core/i18n/useI18n';
import { useWalkState, type StreetViewMode } from './useWalkState';

const LOCALE_STORAGE_KEY = 'dadaocheng_walk_locale_v1';
const LEGACY_PROGRESS_KEY = 'dadaocheng_walk_progress_v1';
const DRAWER_AUTO_DISMISS_SCROLL_RATIO = 0.035;
const FALLBACK_CAT_ORIGIN_X_PCT = 50;
const FALLBACK_CAT_ORIGIN_Y_PCT = 70;

const { state } = useWalkState();

/**
 * 於應用程式掛載前還原使用者先前儲存的語系設定，並清除舊版進度快取。
 */
export function hydrateLocale(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    // 清除舊版殘留的進度快取，確保每次重新進入／重整頁面都從 0/4 全新散步開始
    window.localStorage.removeItem(LEGACY_PROGRESS_KEY);
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);

    state.locale = saved === 'en-US' ? 'en-US' : 'zh-TW';
  } catch {
    state.locale = 'zh-TW';
  }

  setI18nLocale(state.locale);
}

function setLocale(nextLocale: Locale): void {
  state.locale = nextLocale;
  setI18nLocale(nextLocale);
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
  } catch {
    /* 隱私瀏覽無儲存空間時忽略寫入失敗 */
  }
}

function isStationCompleted(id: StationId): boolean {
  return state.completedStations.has(id);
}

function markStationCompleted(id: StationId): void {
  state.completedStations.add(id);
  if (id === 'lantern') {
    state.isSunsetMode = true;
  }
}

function resetWalkProgress(): void {
  state.completedStations.clear();
  state.isSunsetMode = false;
}

function openStation(id: StationId): void {
  state.activeEasterEgg = null;
  state.isCatModalOpen = false;
  state.isMenuOpen = false;
  state.activePanel = 'none';
  state.activeStation = id;
}

function closeStation(): void {
  state.activeStation = null;
}

function openEasterEgg(spot: EasterEggSpot): void {
  state.activeStation = null;
  state.isCatModalOpen = false;
  state.activeEasterEgg = spot;
}

function closeEasterEgg(): void {
  state.activeEasterEgg = null;
}

function openCatModal(origin?: { xPct: number; yPct: number }): void {
  state.activeStation = null;
  state.activeEasterEgg = null;
  state.isMenuOpen = false;
  state.activePanel = 'none';
  state.isChecklistOpen = false;
  state.catZoomOrigin = origin ?? {
    xPct: FALLBACK_CAT_ORIGIN_X_PCT,
    yPct: FALLBACK_CAT_ORIGIN_Y_PCT,
  };
  state.isCatModalOpen = true;
}

function closeCatModal(): void {
  state.isCatModalOpen = false;
}

function toggleMenu(): void {
  state.isMenuOpen = !state.isMenuOpen;
  if (state.isMenuOpen) {
    state.activeStation = null;
    state.activeEasterEgg = null;
    state.isCatModalOpen = false;
  }
}

function openPanel(panel: DrawerPanelId): void {
  state.isMenuOpen = false;
  state.activeStation = null;
  state.activeEasterEgg = null;
  state.isCatModalOpen = false;
  state.isChecklistOpen = false;
  state.activePanel = panel;
}

function closePanel(): void {
  state.activePanel = 'none';
}

function returnToStreet(): void {
  state.isMenuOpen = false;
  state.activePanel = 'none';
  state.activeStation = null;
  state.activeEasterEgg = null;
  state.isCatModalOpen = false;
}

function setChecklistOpen(isOpen: boolean): void {
  state.isChecklistOpen = isOpen;
  if (!isOpen) {
    state.hasDismissedInitialDrawer = true;
  }
}

function updateScrollProgress(progress: number): void {
  state.scrollProgress = Math.max(0, Math.min(1, progress));
  if (
    progress > DRAWER_AUTO_DISMISS_SCROLL_RATIO &&
    state.isChecklistOpen &&
    !state.hasDismissedInitialDrawer
  ) {
    state.isChecklistOpen = false;
    state.hasDismissedInitialDrawer = true;
  }
}

function requestScrollToRatio(ratio: number): void {
  state.isMenuOpen = false;
  state.activePanel = 'none';
  state.isChecklistOpen = false;
  state.hasDismissedInitialDrawer = true;
  state.requestedScrollRatio = ratio;
}

function clearRequestedScroll(): void {
  state.requestedScrollRatio = null;
}

function toggleSunsetMode(): void {
  state.isSunsetMode = !state.isSunsetMode;
}

function toggleSound(): void {
  state.isSoundEnabled = !state.isSoundEnabled;
  setMuted(!state.isSoundEnabled);
}

function setStreetViewMode(mode: StreetViewMode): void {
  if (state.streetViewMode === mode) {
    return;
  }
  state.streetViewMode = mode;
  state.scrollProgress = 0;
  state.requestedScrollRatio = null;
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }
}

export function useWalkAction() {
  return {
    hydrateLocale,
    setLocale,
    isStationCompleted,
    markStationCompleted,
    resetWalkProgress,
    openStation,
    closeStation,
    openEasterEgg,
    closeEasterEgg,
    openCatModal,
    closeCatModal,
    toggleMenu,
    openPanel,
    closePanel,
    returnToStreet,
    setChecklistOpen,
    updateScrollProgress,
    requestScrollToRatio,
    clearRequestedScroll,
    toggleSunsetMode,
    toggleSound,
    setStreetViewMode,
  };
}
