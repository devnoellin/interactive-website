import type { Ref } from 'vue';
import Lenis from 'lenis';
import {
  STREET_3D_BUILDINGS,
  STREET_3D_CONFIG,
  type StreetBuildingSpec,
  type StreetSidewalkPropSpec,
} from '@/core/data/corridorLayout';
import type { useWalkState } from '@/modules/streetWalk/useWalkState';
import {
  createDihuaStreetScene,
  type DihuaStreetOverlayFrame,
  type DihuaStreetSceneController,
  type OverlayAnchor,
} from './dihuaStreetScene';
import type { StationId } from '@/core/data/types';

export type FlyMode = 'idle' | 'zooming-in' | 'held' | 'zooming-out';
export type FlyAction =
  | { kind: 'station'; stationId: StationId }
  | { kind: 'cat' }
  | { kind: 'postcard' };

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraRuntime {
  lenisInstance: Lenis | null;
  streetScene: DihuaStreetSceneController | null;
  rafId: number;
  scrollRatio: number;
  pointerNormX: number;
  pointerNormY: number;
  smoothPointerX: number;
  smoothPointerY: number;
  smoothVpRatioX: number;
  hasEmittedLoaded: boolean;
  cam: Vec3;
  flyMode: FlyMode;
  flyStartTime: number;
  flyDuration: number;
  flyFrom: Vec3;
  flyTo: Vec3;
  pendingAction: FlyAction | null;
  hasTriggeredPending: boolean;
  zoomOutDelayTimer: number;
}

export interface CorridorCameraOptions {
  scrollOuterRef: Ref<HTMLElement | null>;
  canvasHostRef: Ref<HTMLElement | null>;
  progressFillRef: Ref<HTMLElement | null>;
  hintBannerRef: Ref<HTMLElement | null>;
  endwallLabelRef: Ref<HTMLElement | null>;
  onSceneLoaded: () => void;
}

const EASE_OUT_EXPO_DECAY = -9;
const EASE_OUT_CUBIC_EXPONENT = 3;
const VANISHING_POINT_CENTER_X = 0.5;
const VANISHING_POINT_INITIAL_DRAWER_X = 0.65;
const VANISHING_POINT_DRAWER_OPEN_X = 0.655;
const CAMERA_SMOOTH_LERP_FACTOR = 0.08;
const POINTER_PARALLAX_X_PX = 42;
const POINTER_PARALLAX_Y_PX = 18;
const OVERLAY_MIN_VISIBLE_OPACITY = 0.02;
const OVERLAY_TRANSFORM_DECIMALS = 3;
const FLY_TRIGGER_PROGRESS_THRESHOLD = 0.96;
const INITIAL_FLY_DURATION_MS = 620;
const DEFAULT_FLY_DURATION_MS = 640;
const BUILDING_FLY_DURATION_MS = 650;
const BUILDING_DOOR_STOP_OFFSET_Z = 260;
const CAT_PROP_OFFSET_Y = 8;
const CAT_PROP_STOP_OFFSET_Z = 210;
const CAT_FLY_DURATION_MS = 460;
const ENDWALL_STOP_OFFSET_Z = 320;
const SCROLL_TO_RATIO_DURATION_SEC = 1.05;
const PROGRESS_BAR_MIN_WIDTH_PCT = 5;
const HINT_BANNER_FADE_RATE = 14;
const DRAWER_AUTO_DISMISS_SCROLL_RATIO = 0.035;
const DESKTOP_MIN_VIEWPORT_WIDTH_PX = 768;
const ZOOM_OUT_FLY_DURATION_MS = 460;
const ZOOM_OUT_DELAY_MS = 120;
const CORRIDOR_LENIS_LERP = 0.085;
const CORRIDOR_LENIS_WHEEL_MULTIPLIER = 0.92;

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, EASE_OUT_EXPO_DECAY * t);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, EASE_OUT_CUBIC_EXPONENT);
}

function lerpVec3(from: Vec3, to: Vec3, eased: number): Vec3 {
  return {
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased,
    z: from.z + (to.z - from.z) * eased,
  };
}

export function createInitialRuntime(isChecklistOpen: boolean): CameraRuntime {
  return {
    lenisInstance: null,
    streetScene: null,
    rafId: 0,
    scrollRatio: 0,
    pointerNormX: 0,
    pointerNormY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    smoothVpRatioX: isChecklistOpen ? VANISHING_POINT_INITIAL_DRAWER_X : VANISHING_POINT_CENTER_X,
    hasEmittedLoaded: false,
    cam: { x: 0, y: 0, z: 0 },
    flyMode: 'idle',
    flyStartTime: 0,
    flyDuration: INITIAL_FLY_DURATION_MS,
    flyFrom: { x: 0, y: 0, z: 0 },
    flyTo: { x: 0, y: 0, z: 0 },
    pendingAction: null,
    hasTriggeredPending: false,
    zoomOutDelayTimer: 0,
  };
}

export function applyOverlayAnchor(
  el: HTMLElement | undefined | null,
  anchor: OverlayAnchor | undefined,
  canClick: boolean,
) {
  if (!el || !anchor) {
    return;
  }
  if (!anchor.isVisible || anchor.opacity <= OVERLAY_MIN_VISIBLE_OPACITY) {
    el.style.visibility = 'hidden';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';

    return;
  }
  el.style.visibility = 'visible';
  el.style.transform = `translate3d(${anchor.screenX.toFixed(1)}px, ${anchor.screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${anchor.scale.toFixed(OVERLAY_TRANSFORM_DECIMALS)})`;
  el.style.opacity = anchor.opacity.toFixed(OVERLAY_TRANSFORM_DECIMALS);
  el.style.zIndex = String(anchor.zIndex);
  el.style.pointerEvents = canClick ? 'auto' : 'none';
  el.dataset.hovered = anchor.isHovered ? 'true' : 'false';
}

export function stepCameraPose(
  runtime: CameraRuntime,
  now: number,
  isChecklistOpen: boolean,
  onTriggerPending: (action: FlyAction) => void,
) {
  const targetVpRatioX =
    isChecklistOpen && runtime.flyMode === 'idle'
      ? VANISHING_POINT_DRAWER_OPEN_X
      : VANISHING_POINT_CENTER_X;

  runtime.smoothVpRatioX += (targetVpRatioX - runtime.smoothVpRatioX) * CAMERA_SMOOTH_LERP_FACTOR;
  runtime.smoothPointerX += (runtime.pointerNormX - runtime.smoothPointerX) * CAMERA_SMOOTH_LERP_FACTOR;
  runtime.smoothPointerY += (runtime.pointerNormY - runtime.smoothPointerY) * CAMERA_SMOOTH_LERP_FACTOR;

  const idleCam: Vec3 = {
    x: runtime.smoothPointerX * POINTER_PARALLAX_X_PX,
    y: runtime.smoothPointerY * POINTER_PARALLAX_Y_PX,
    z: runtime.scrollRatio * STREET_3D_CONFIG.maxCameraZ,
  };

  if (runtime.flyMode === 'idle') {
    runtime.cam = idleCam;

    return;
  }
  const rawT = Math.min(1, (now - runtime.flyStartTime) / runtime.flyDuration);

  if (runtime.flyMode === 'zooming-in') {
    runtime.cam = lerpVec3(runtime.flyFrom, runtime.flyTo, easeOutExpo(rawT));
    if (rawT >= FLY_TRIGGER_PROGRESS_THRESHOLD && !runtime.hasTriggeredPending && runtime.pendingAction) {
      runtime.hasTriggeredPending = true;
      onTriggerPending(runtime.pendingAction);
    }
    if (rawT >= 1) {
      runtime.flyMode = 'held';
    }

    return;
  }
  if (runtime.flyMode === 'zooming-out') {
    runtime.cam = lerpVec3(runtime.flyFrom, idleCam, easeOutCubic(rawT));
    if (rawT >= 1) {
      runtime.flyMode = 'idle';
      runtime.pendingAction = null;
      runtime.lenisInstance?.start();
    }
  }
}

export function createFlyHandlers(runtime: CameraRuntime, playPaperTap: () => void) {
  function startFlyZoom(target: Vec3, action: FlyAction, duration = DEFAULT_FLY_DURATION_MS) {
    if (runtime.flyMode !== 'idle') {
      return;
    }
    window.clearTimeout(runtime.zoomOutDelayTimer);
    playPaperTap();
    runtime.lenisInstance?.stop();
    runtime.flyFrom = { ...runtime.cam };
    runtime.flyTo = target;
    runtime.flyStartTime = performance.now();
    runtime.flyDuration = duration;
    runtime.pendingAction = action;
    runtime.hasTriggeredPending = false;
    runtime.flyMode = 'zooming-in';
  }

  function handleClickBuilding(bldg: StreetBuildingSpec) {
    if (!bldg.stationId) {
      return;
    }
    startFlyZoom(
      {
        x: bldg.worldX + bldg.doorOffsetX,
        y: bldg.worldY + bldg.doorOffsetY,
        z: bldg.worldZ - BUILDING_DOOR_STOP_OFFSET_Z,
      },
      { kind: 'station', stationId: bldg.stationId },
      BUILDING_FLY_DURATION_MS,
    );
  }

  function handleClickProp(prop: StreetSidewalkPropSpec) {
    if (prop.actionKind === 'cat') {
      startFlyZoom(
        {
          x: prop.worldX,
          y: prop.worldY - CAT_PROP_OFFSET_Y,
          z: prop.worldZ - CAT_PROP_STOP_OFFSET_Z,
        },
        { kind: 'cat' },
        CAT_FLY_DURATION_MS,
      );

      return;
    }
    if (prop.actionKind === 'station' && prop.stationId) {
      const targetBldg = STREET_3D_BUILDINGS.find((b) => b.stationId === prop.stationId);

      if (targetBldg) {
        handleClickBuilding(targetBldg);

        return;
      }
    }
    playPaperTap();
  }

  function handleClickEndwall() {
    startFlyZoom(
      { x: 0, y: STREET_3D_CONFIG.endwallWorldY, z: STREET_3D_CONFIG.endwallWorldZ - ENDWALL_STOP_OFFSET_Z },
      { kind: 'postcard' },
      DEFAULT_FLY_DURATION_MS,
    );
  }

  return { handleClickBuilding, handleClickProp, handleClickEndwall };
}

export function scrollOuterToRatio(
  scrollOuterEl: HTMLElement | null,
  lenisInstance: Lenis | null,
  ratio: number,
) {
  if (!scrollOuterEl) {
    return;
  }
  const scrollableHeight = scrollOuterEl.offsetHeight - window.innerHeight;
  const targetY = Math.max(0, Math.min(scrollableHeight, ratio * scrollableHeight));

  if (lenisInstance) {
    lenisInstance.scrollTo(targetY, { duration: SCROLL_TO_RATIO_DURATION_SEC });
  } else {
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }
}

export function syncCorridorScroll(
  runtime: CameraRuntime,
  options: CorridorCameraOptions,
  state: ReturnType<typeof useWalkState>['state'],
  updateScrollProgress: (progress: number) => void,
) {
  const outerEl = options.scrollOuterRef.value;

  if (!outerEl) {
    return;
  }
  const scrollableHeight = outerEl.offsetHeight - window.innerHeight;

  if (scrollableHeight <= 0) {
    return;
  }
  const scrollTop = runtime.lenisInstance ? runtime.lenisInstance.animatedScroll : window.scrollY;

  runtime.scrollRatio = Math.max(0, Math.min(1, scrollTop / scrollableHeight));
  if (options.progressFillRef.value) {
    options.progressFillRef.value.style.width = `${Math.max(PROGRESS_BAR_MIN_WIDTH_PCT, runtime.scrollRatio * 100)}%`;
  }
  if (options.hintBannerRef.value) {
    options.hintBannerRef.value.style.opacity = Math.max(
      0,
      1 - runtime.scrollRatio * HINT_BANNER_FADE_RATE,
    ).toFixed(2);
  }
  if (
    runtime.scrollRatio > DRAWER_AUTO_DISMISS_SCROLL_RATIO &&
    state.isChecklistOpen &&
    !state.hasDismissedInitialDrawer
  ) {
    updateScrollProgress(runtime.scrollRatio);
  }
}

export function renderCorridorFrame(
  runtime: CameraRuntime,
  now: number,
  state: ReturnType<typeof useWalkState>['state'],
  isOverlayOpen: boolean,
  executeFlyAction: (action: FlyAction) => void,
) {
  if (window.innerWidth < DESKTOP_MIN_VIEWPORT_WIDTH_PX) {
    return;
  }
  stepCameraPose(runtime, now, state.isChecklistOpen, executeFlyAction);
  runtime.streetScene?.renderCamera(
    {
      camX: runtime.cam.x,
      camY: runtime.cam.y,
      camZ: runtime.cam.z,
      vpRatioX: runtime.smoothVpRatioX,
      isSunsetMode: state.isSunsetMode,
      canInteract: runtime.flyMode === 'idle' && !isOverlayOpen,
    },
    now,
  );
}

export function handleOverlayLockChange(
  runtime: CameraRuntime,
  isLocked: boolean,
  getIsOverlayOpen: () => boolean,
) {
  window.clearTimeout(runtime.zoomOutDelayTimer);
  if (isLocked) {
    runtime.lenisInstance?.stop();

    return;
  }
  if (runtime.flyMode === 'held' || runtime.flyMode === 'zooming-in') {
    runtime.zoomOutDelayTimer = window.setTimeout(() => {
      if (getIsOverlayOpen()) {
        return;
      }
      runtime.flyFrom = { ...runtime.cam };
      runtime.flyStartTime = performance.now();
      runtime.flyDuration = ZOOM_OUT_FLY_DURATION_MS;
      runtime.flyMode = 'zooming-out';
    }, ZOOM_OUT_DELAY_MS);

    return;
  }
  runtime.lenisInstance?.start();
}

export function mountCorridorRuntime(
  runtime: CameraRuntime,
  options: CorridorCameraOptions,
  handlers: ReturnType<typeof createFlyHandlers>,
  onOverlayFrame: (frame: DihuaStreetOverlayFrame) => void,
  syncScroll: () => void,
  renderFrame: (now: number) => void,
) {
  if (options.canvasHostRef.value) {
    runtime.streetScene = createDihuaStreetScene({
      container: options.canvasHostRef.value,
      onReady: () => {
        if (!runtime.hasEmittedLoaded) {
          runtime.hasEmittedLoaded = true;
          options.onSceneLoaded();
        }
      },
      onClickBuilding: handlers.handleClickBuilding,
      onClickProp: handlers.handleClickProp,
      onClickEndwall: handlers.handleClickEndwall,
      onOverlayFrame,
    });
  }
  runtime.lenisInstance = new Lenis({
    lerp: CORRIDOR_LENIS_LERP,
    smoothWheel: true,
    wheelMultiplier: CORRIDOR_LENIS_WHEEL_MULTIPLIER,
    allowNestedScroll: true,
    prevent: (node) => Boolean(node.closest('[data-lenis-prevent], [role="dialog"]')),
  });
  runtime.lenisInstance.on('scroll', syncScroll);
  const tick = (now: number) => {
    runtime.lenisInstance?.raf(now);
    renderFrame(now);
    runtime.rafId = window.requestAnimationFrame(tick);
  };

  runtime.rafId = window.requestAnimationFrame(tick);
  syncScroll();
}
