import { computed } from 'vue';
import { EASTER_EGGS } from '@/core/data/heritageData';
import type { StreetStickerProp } from '@/core/data/streetPropsData';
import type { EasterEggSpot, StationId } from '@/core/data/types';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useSoundEngine } from '@/core/audio/useSoundEngine';

const CAT_ORIGIN_MIN_X = 10;
const CAT_ORIGIN_MAX_X = 90;
const CAT_ORIGIN_MIN_Y = 15;
const CAT_ORIGIN_MAX_Y = 85;
const CAT_ORIGIN_FALLBACK_X_PCT = 50;
const CAT_ORIGIN_FALLBACK_Y_PCT = 72;
const CAT_ORIGIN_FALLBACK = {
  xPct: CAT_ORIGIN_FALLBACK_X_PCT,
  yPct: CAT_ORIGIN_FALLBACK_Y_PCT,
};
const MOBILE_CAT_ORIGIN_X_PCT = 50;
const MOBILE_CAT_ORIGIN_Y_PCT = 50;
const MOBILE_CAT_ORIGIN = {
  xPct: MOBILE_CAT_ORIGIN_X_PCT,
  yPct: MOBILE_CAT_ORIGIN_Y_PCT,
};
const CENTER_FACTOR = 0.5;
const PROP_DELAY_CYCLE = 5;
const PROP_DELAY_STEP_SEC = 0.35;

export const PIER_TAG_TILT_DEG = -1.2;

export const PANORAMA_SCENE_FILES = [
  './art/scene-01.webp',
  './art/scene-02.webp',
  './art/scene-03.webp',
  './art/scene-04.webp',
  './art/scene-05.webp',
] as const;

export function getPropDelayStyle(index: number) {
  return { animationDelay: `${(index % PROP_DELAY_CYCLE) * PROP_DELAY_STEP_SEC}s` };
}

function resolveCatOriginFromEvent(event: MouseEvent): { xPct: number; yPct: number } {
  const target = event.currentTarget as HTMLElement | null;

  if (target && window.innerWidth > 0 && window.innerHeight > 0) {
    const rect = target.getBoundingClientRect();
    const rawX = ((rect.left + rect.width * CENTER_FACTOR) / window.innerWidth) * 100;
    const rawY = ((rect.top + rect.height * CENTER_FACTOR) / window.innerHeight) * 100;

    return {
      xPct: Math.max(CAT_ORIGIN_MIN_X, Math.min(CAT_ORIGIN_MAX_X, rawX)),
      yPct: Math.max(CAT_ORIGIN_MIN_Y, Math.min(CAT_ORIGIN_MAX_Y, rawY)),
    };
  }

  return CAT_ORIGIN_FALLBACK;
}

function dispatchStreetPropClick(
  prop: StreetStickerProp,
  openStation: (stationId: StationId) => void,
  openEasterEgg: (spot: EasterEggSpot) => void,
  openPanel: (panel: 'postcard') => void,
) {
  if (prop.action.kind === 'station') {
    openStation(prop.action.stationId);

    return;
  }
  if (prop.action.kind === 'easter-egg') {
    const { eggId } = prop.action;
    const spot = EASTER_EGGS.find((item) => item.id === eggId);

    if (spot) {
      openEasterEgg(spot);
    }

    return;
  }
  if (prop.action.kind === 'postcard') {
    openPanel('postcard');
  }
}

/**
 * 集中協調大稻埕街景漫遊（橫向長卷、2.5D 街廓、行動故事流）的站點開啟、街角小物點擊與視角切換事件。
 */
export function useStreetWalkActions() {
  const { state, isAllCompleted } = useWalkState();
  const {
    openStation,
    openEasterEgg,
    openCatModal,
    openPanel,
    toggleSunsetMode,
    setStreetViewMode,
  } = useWalkAction();
  const { playPaperTap } = useSoundEngine();
  const { copy } = useI18n();

  const pierCtaLabel = computed(() =>
    isAllCompleted.value ? copy.value.streetWalk.claimFinalPostcard : copy.value.pierTagSub,
  );
  const isStreetControlBarVisible = computed(
    () => !state.isMenuOpen && !state.activeStation && !state.isCatModalOpen,
  );

  function handleOpenStation(stationId: StationId) {
    playPaperTap();
    openStation(stationId);
  }

  function handleClickStreetProp(prop: StreetStickerProp) {
    playPaperTap();
    dispatchStreetPropClick(prop, openStation, openEasterEgg, openPanel);
  }

  function handleOpenStreetCat(event: MouseEvent) {
    playPaperTap();
    openCatModal(resolveCatOriginFromEvent(event));
  }

  function handleOpenHeritageSpot(spot: EasterEggSpot) {
    playPaperTap();
    if (spot.id === 'sleeping-cat') {
      openCatModal(MOBILE_CAT_ORIGIN);

      return;
    }
    openEasterEgg(spot);
  }

  function handleOpenPierFinale() {
    playPaperTap();
    openPanel('postcard');
  }

  function handleToggleDusk() {
    playPaperTap();
    toggleSunsetMode();
  }

  function handleSwitchToCorridor() {
    playPaperTap();
    setStreetViewMode('corridor');
  }

  function handleSwitchToPanorama() {
    playPaperTap();
    setStreetViewMode('panorama');
  }

  return {
    pierCtaLabel,
    isStreetControlBarVisible,
    getPropDelayStyle,
    handleOpenStation,
    handleClickStreetProp,
    handleOpenStreetCat,
    handleOpenHeritageSpot,
    handleOpenPierFinale,
    handleToggleDusk,
    handleSwitchToCorridor,
    handleSwitchToPanorama,
  };
}
