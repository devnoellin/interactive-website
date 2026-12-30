import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
import { STREET_3D_BUILDINGS, STREET_3D_CONFIG, STREET_3D_PROPS } from '@/core/data/corridorLayout';
import type { DihuaStreetOverlayFrame } from './dihuaStreetScene';
import type { StationId } from '@/core/data/types';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import {
  applyOverlayAnchor,
  createFlyHandlers,
  createInitialRuntime,
  handleOverlayLockChange,
  mountCorridorRuntime,
  renderCorridorFrame,
  scrollOuterToRatio,
  syncCorridorScroll,
  type CameraRuntime,
  type CorridorCameraOptions,
  type FlyAction,
} from './corridorCameraHelpers';

export type { CorridorCameraOptions } from './corridorCameraHelpers';

const CAT_MODAL_ORIGIN_X_PCT = 50;
const CAT_MODAL_ORIGIN_Y_PCT = 56;
const VIEWPORT_CENTER_RATIO = 0.5;
const STATION_JUMP_CAMERA_OFFSET_Z = 760;

function dispatchFlyAction(
  action: FlyAction,
  openStation: (id: StationId) => void,
  openCatModal: (origin: { xPct: number; yPct: number }) => void,
  openPanel: (panel: 'postcard') => void,
) {
  if (action.kind === 'station') {
    openStation(action.stationId);

    return;
  }
  if (action.kind === 'cat') {
    openCatModal({ xPct: CAT_MODAL_ORIGIN_X_PCT, yPct: CAT_MODAL_ORIGIN_Y_PCT });

    return;
  }
  openPanel('postcard');
}

export const INTERACTIVE_CORRIDOR_BUILDINGS = STREET_3D_BUILDINGS.filter((b) =>
  Boolean(b.stationId),
);

function createElementMapBinder() {
  const elemMap = new Map<string, HTMLElement>();
  const bindRef = (id: string, el: unknown) => {
    if (el instanceof HTMLElement) {
      elemMap.set(id, el);
    } else {
      elemMap.delete(id);
    }
  };

  return { elemMap, bindRef };
}

function jumpCorridorToStation(
  stationId: StationId,
  scrollOuterEl: HTMLElement | null,
  runtime: CameraRuntime,
  playPaperTap: () => void,
) {
  playPaperTap();
  const targetBldg = STREET_3D_BUILDINGS.find((b) => b.stationId === stationId);

  if (!targetBldg) {
    return;
  }
  const ratio = Math.max(
    0,
    Math.min(1, (targetBldg.worldZ - STATION_JUMP_CAMERA_OFFSET_Z) / STREET_3D_CONFIG.maxCameraZ),
  );

  scrollOuterToRatio(scrollOuterEl, runtime.lenisInstance, ratio);
}

function applyAllOverlayAnchors(
  options: CorridorCameraOptions,
  buildingLabelElems: Map<string, HTMLElement>,
  propTooltipElems: Map<string, HTMLElement>,
  frame: DihuaStreetOverlayFrame,
  canClick: boolean,
) {
  for (const bldg of INTERACTIVE_CORRIDOR_BUILDINGS) {
    applyOverlayAnchor(buildingLabelElems.get(bldg.id), frame.buildings[bldg.id], canClick);
  }
  for (const prop of STREET_3D_PROPS) {
    applyOverlayAnchor(propTooltipElems.get(prop.id), frame.props[prop.id], false);
  }
  applyOverlayAnchor(options.endwallLabelRef.value, frame.endwall, canClick);
}

function updatePointerNorm(runtime: CameraRuntime, event: MouseEvent) {
  if (window.innerWidth > 0 && window.innerHeight > 0) {
    runtime.pointerNormX = (event.clientX / window.innerWidth - VIEWPORT_CENTER_RATIO) * 2;
    runtime.pointerNormY = (event.clientY / window.innerHeight - VIEWPORT_CENTER_RATIO) * 2;
  }
}

/**
 * 協調 2.5D 縱深迪化街的 Lenis 滾動深度、滑鼠視差、WebGL 攝影機飛入進店與 DOM 名牌錨點投影。
 */
export function useCorridorCamera(options: CorridorCameraOptions) {
  const { state } = useWalkState();
  const {
    openStation,
    openCatModal,
    openPanel,
    updateScrollProgress,
    clearRequestedScroll,
  } = useWalkAction();
  const { playPaperTap } = useSoundEngine();
  const runtime = createInitialRuntime(state.isChecklistOpen);
  const flyHandlers = createFlyHandlers(runtime, playPaperTap);
  const buildingLabels = createElementMapBinder();
  const propTooltips = createElementMapBinder();

  const isOverlayOpen = computed(() =>
    Boolean(
      state.activeStation ||
        state.activeEasterEgg ||
        state.isCatModalOpen ||
        state.isMenuOpen ||
        state.activePanel !== 'none',
    ),
  );

  const handlePointerMove = (event: MouseEvent) => updatePointerNorm(runtime, event);
  const handleJumpToStation = (stationId: StationId) =>
    jumpCorridorToStation(stationId, options.scrollOuterRef.value, runtime, playPaperTap);

  const handleJumpToPier = () => {
    playPaperTap();
    scrollOuterToRatio(options.scrollOuterRef.value, runtime.lenisInstance, 1);
  };

  watch(() => state.requestedScrollRatio, (ratio) => {
    if (ratio !== null) {
      scrollOuterToRatio(options.scrollOuterRef.value, runtime.lenisInstance, ratio);
      clearRequestedScroll();
    }
  });
  watch(isOverlayOpen, (isLocked) =>
    handleOverlayLockChange(runtime, isLocked, () => isOverlayOpen.value),
  );

  onMounted(() => {
    mountCorridorRuntime(
      runtime,
      options,
      flyHandlers,
      (frame) =>
        applyAllOverlayAnchors(
          options,
          buildingLabels.elemMap,
          propTooltips.elemMap,
          frame,
          runtime.flyMode === 'idle' && !isOverlayOpen.value,
        ),
      () => syncCorridorScroll(runtime, options, state, updateScrollProgress),
      (now) =>
        renderCorridorFrame(runtime, now, state, isOverlayOpen.value, (action) =>
          dispatchFlyAction(action, openStation, openCatModal, openPanel),
        ),
    );
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
  });

  onBeforeUnmount(() => {
    window.clearTimeout(runtime.zoomOutDelayTimer);
    window.cancelAnimationFrame(runtime.rafId);
    runtime.streetScene?.destroy();
    runtime.streetScene = null;
    runtime.lenisInstance?.destroy();
    window.removeEventListener('mousemove', handlePointerMove);
  });

  return {
    isOverlayOpen,
    setBuildingLabelRef: buildingLabels.bindRef,
    setPropTooltipRef: propTooltips.bindRef,
    handleClickBuilding: flyHandlers.handleClickBuilding,
    handleClickEndwall: flyHandlers.handleClickEndwall,
    handleJumpToStation,
    handleJumpToPier,
    setExternalHover: (id: string | null) => runtime.streetScene?.setExternalHover(id),
  };
}
