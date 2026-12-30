import { MAP_LANDMARKS } from '@/core/data/heritageData';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import {
  resolveLandmarkButtonClass,
  resolveLandmarkStickerClass,
  resolveLandmarkStickerFilter,
} from './walkingMapHelpers';
import { useWalkingMapState } from './useWalkingMapState';

const LANDMARK_STATION_DELAY_MS = 620;

export function preloadLandmarkImages(): void {
  MAP_LANDMARKS.forEach((spot) => {
    const preloadImg = new Image();

    preloadImg.src = spot.image;
  });
}

export function getLandmarkButtonClass(spotId: string): string {
  const { isCloseupOpen, hoveredLandmarkId, selectedLandmarkId } = useWalkingMapState();

  return resolveLandmarkButtonClass(
    spotId,
    isCloseupOpen.value,
    hoveredLandmarkId.value,
    selectedLandmarkId.value,
  );
}

export function getLandmarkStickerClass(spotId: string): string {
  const { hoveredLandmarkId, selectedLandmarkId } = useWalkingMapState();

  return resolveLandmarkStickerClass(spotId, hoveredLandmarkId.value, selectedLandmarkId.value);
}

export function getLandmarkStickerFilter(spotId: string): string {
  const { hoveredLandmarkId } = useWalkingMapState();

  return resolveLandmarkStickerFilter(spotId, hoveredLandmarkId.value);
}

function reopenCloseupNextFrame(): void {
  const { isCloseupOpen } = useWalkingMapState();

  isCloseupOpen.value = false;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      isCloseupOpen.value = true;
    });
  });
}

function hoverLandmark(id: string, syncSelection = true): void {
  const { hoveredLandmarkId, selectedLandmarkId } = useWalkingMapState();

  hoveredLandmarkId.value = id;
  if (syncSelection) {
    selectedLandmarkId.value = id;
  }
}

function clearHoveredLandmark(): void {
  const { hoveredLandmarkId } = useWalkingMapState();

  hoveredLandmarkId.value = null;
}

function createCloseupActions(playPaperTap: () => void, playCeramicChime: () => void) {
  const {
    selectedLandmarkId,
    hoveredLandmarkId,
    isCloseupOpen,
    portalOrigin,
    selectedIndex,
    activeLandmark,
  } = useWalkingMapState();

  function enterBuildingCloseup(id: string): void {
    const target = MAP_LANDMARKS.find((item) => item.id === id);

    if (!target) {
      return;
    }
    playCeramicChime();
    selectedLandmarkId.value = id;
    hoveredLandmarkId.value = null;
    portalOrigin.value = { x: target.xPercent, y: target.yPercent };
    if (isCloseupOpen.value) {
      reopenCloseupNextFrame();

      return;
    }
    isCloseupOpen.value = true;
  }

  function returnToMap(): void {
    playPaperTap();
    portalOrigin.value = {
      x: activeLandmark.value.xPercent,
      y: activeLandmark.value.yPercent,
    };
    isCloseupOpen.value = false;
  }

  function stepLandmark(delta: number): void {
    const nextIndex = (selectedIndex.value + delta + MAP_LANDMARKS.length) % MAP_LANDMARKS.length;
    const nextSpot = MAP_LANDMARKS[nextIndex] ?? MAP_LANDMARKS[0];

    if (isCloseupOpen.value) {
      enterBuildingCloseup(nextSpot.id);

      return;
    }
    playPaperTap();
    selectedLandmarkId.value = nextSpot.id;
  }

  return {
    enterBuildingCloseup,
    returnToMap,
    stepLandmark,
  };
}

/**
 * 協調半日散步地圖建築選取、原點綻放特寫與跳轉至老街互動站點之所有行為。
 */
export function useWalkingMapAction() {
  const { state } = useWalkState();
  const { isCloseupOpen, activeLandmark } = useWalkingMapState();
  const { closePanel, requestScrollToRatio, openStation } = useWalkAction();
  const { playPaperTap, playCeramicChime } = useSoundEngine();
  const closeupActions = createCloseupActions(playPaperTap, playCeramicChime);

  function jumpToActiveLandmarkOnStreet(): void {
    playPaperTap();
    const ratio = activeLandmark.value.streetScrollRatio ?? 0;
    const linkedStation = activeLandmark.value.linkedStationId;

    isCloseupOpen.value = false;
    requestScrollToRatio(ratio);
    if (linkedStation) {
      window.setTimeout(() => {
        openStation(linkedStation);
      }, LANDMARK_STATION_DELAY_MS);
    }
  }

  function backToStreetFromMap(): void {
    playPaperTap();
    isCloseupOpen.value = false;
    closePanel();
  }

  function tryHandleWalkingMapEscape(): boolean {
    if (state.activePanel === 'map' && isCloseupOpen.value) {
      closeupActions.returnToMap();

      return true;
    }
    if (state.activePanel === 'map') {
      closePanel();

      return true;
    }

    return false;
  }

  return {
    ...closeupActions,
    hoverLandmark,
    clearHoveredLandmark,
    jumpToActiveLandmarkOnStreet,
    backToStreetFromMap,
    tryHandleWalkingMapEscape,
  };
}
