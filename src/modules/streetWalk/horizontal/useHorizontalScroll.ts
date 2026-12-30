import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import Lenis from 'lenis';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';

export interface HorizontalScrollRefs {
  scrollOuterRef: Ref<HTMLElement | null>;
  stageTrackRef: Ref<HTMLElement | null>;
  progressFillRef: Ref<HTMLElement | null>;
}

interface HorizontalRuntime {
  zoomTransitionTimer: number;
  currentTranslateX: number;
  maxTranslateX: number;
  lenisInstance: Lenis | null;
  rafId: number;
}

const CAT_MODAL_ZOOM_SCALE = 1.14;
const STATION_ZOOM_SCALE = 1.05;
const VIEWPORT_CENTER_RATIO = 0.5;
const HORIZONTAL_LENIS_LERP = 0.085;
const HORIZONTAL_LENIS_WHEEL_MULTIPLIER = 0.95;
const PROGRESS_BAR_MIN_WIDTH_PCT = 5;
const DRAWER_AUTO_DISMISS_SCROLL_RATIO = 0.035;
const SCROLL_TO_RATIO_DURATION_SEC = 1.05;
const ZOOM_TRANSITION_CLEANUP_DELAY_MS = 520;

function applyHorizontalTrackTransform(
  trackEl: HTMLElement | null,
  translateX: number,
  isCatModalOpen: boolean,
  hasActiveStation: boolean,
  catZoomOrigin: { xPct: number; yPct: number },
) {
  if (!trackEl) {
    return;
  }
  let zoomScale = 1;

  if (isCatModalOpen) {
    zoomScale = CAT_MODAL_ZOOM_SCALE;
  } else if (hasActiveStation) {
    zoomScale = STATION_ZOOM_SCALE;
  }
  const originX = isCatModalOpen
    ? translateX + (window.innerWidth * catZoomOrigin.xPct) / 100
    : translateX + window.innerWidth * VIEWPORT_CENTER_RATIO;
  const originY = isCatModalOpen ? `${catZoomOrigin.yPct}vh` : '50vh';

  trackEl.style.transformOrigin = `${originX}px ${originY}`;
  trackEl.style.transform = `translate3d(${-translateX}px, 0, 0) scale(${zoomScale})`;
}

function createHorizontalLenis(onScroll: () => void): Lenis {
  const lenis = new Lenis({
    lerp: HORIZONTAL_LENIS_LERP,
    smoothWheel: true,
    wheelMultiplier: HORIZONTAL_LENIS_WHEEL_MULTIPLIER,
    allowNestedScroll: true,
    prevent: (node) => Boolean(node.closest('[data-lenis-prevent], [role="dialog"]')),
  });

  lenis.on('scroll', onScroll);

  return lenis;
}

function syncHorizontalScroll(
  runtime: HorizontalRuntime,
  refs: HorizontalScrollRefs,
  state: ReturnType<typeof useWalkState>['state'],
  updateScrollProgress: (progress: number) => void,
) {
  const outerEl = refs.scrollOuterRef.value;

  if (!outerEl) {
    return;
  }
  const scrollableHeight = outerEl.offsetHeight - window.innerHeight;

  if (scrollableHeight <= 0) {
    return;
  }
  const scrollTop = runtime.lenisInstance ? runtime.lenisInstance.animatedScroll : window.scrollY;
  const progress = Math.max(0, Math.min(1, scrollTop / scrollableHeight));

  runtime.currentTranslateX = progress * runtime.maxTranslateX;
  applyHorizontalTrackTransform(
    refs.stageTrackRef.value,
    runtime.currentTranslateX,
    state.isCatModalOpen,
    Boolean(state.activeStation),
    state.catZoomOrigin,
  );
  if (refs.progressFillRef.value) {
    refs.progressFillRef.value.style.width = `${Math.max(PROGRESS_BAR_MIN_WIDTH_PCT, progress * 100)}%`;
  }
  if (
    progress > DRAWER_AUTO_DISMISS_SCROLL_RATIO &&
    state.isChecklistOpen &&
    !state.hasDismissedInitialDrawer
  ) {
    updateScrollProgress(progress);
  }
}

function scrollHorizontalToRatio(
  outerEl: HTMLElement | null,
  lenis: Lenis | null,
  ratio: number,
) {
  if (!outerEl) {
    return;
  }
  const scrollableHeight = outerEl.offsetHeight - window.innerHeight;
  const targetY = Math.max(0, Math.min(scrollableHeight, ratio * scrollableHeight));

  if (lenis) {
    lenis.scrollTo(targetY, { duration: SCROLL_TO_RATIO_DURATION_SEC });
  } else {
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }
}

function bindHorizontalWatchers(
  runtime: HorizontalRuntime,
  refs: HorizontalScrollRefs,
  state: ReturnType<typeof useWalkState>['state'],
  isZoomTransitionActive: Ref<boolean>,
  isOverlayLocked: () => boolean,
  clearRequestedScroll: () => void,
) {
  watch(
    () => [state.activeStation, state.isCatModalOpen],
    ([activeStation, isCatOpen]) => {
      window.clearTimeout(runtime.zoomTransitionTimer);
      isZoomTransitionActive.value = true;
      applyHorizontalTrackTransform(
        refs.stageTrackRef.value,
        runtime.currentTranslateX,
        state.isCatModalOpen,
        Boolean(state.activeStation),
        state.catZoomOrigin,
      );
      if (!activeStation && !isCatOpen) {
        runtime.zoomTransitionTimer = window.setTimeout(() => {
          isZoomTransitionActive.value = false;
        }, ZOOM_TRANSITION_CLEANUP_DELAY_MS);
      }
    },
  );
  watch(
    () => state.requestedScrollRatio,
    (ratio) => {
      if (ratio !== null) {
        scrollHorizontalToRatio(refs.scrollOuterRef.value, runtime.lenisInstance, ratio);
        clearRequestedScroll();
      }
    },
  );
  watch(isOverlayLocked, (isLocked) => {
    if (isLocked) {
      runtime.lenisInstance?.stop();
    } else {
      runtime.lenisInstance?.start();
    }
  });
}

/**
 * 協調桌機版橫向長卷的 Lenis 平滑捲動、進度條同步、站點平滑定位與彈窗聚焦縮放轉場。
 */
export function useHorizontalScroll(refs: HorizontalScrollRefs) {
  const { state } = useWalkState();
  const { updateScrollProgress, clearRequestedScroll } = useWalkAction();
  const isZoomTransitionActive = ref(false);
  const runtime: HorizontalRuntime = {
    zoomTransitionTimer: 0,
    currentTranslateX: 0,
    maxTranslateX: 0,
    lenisInstance: null,
    rafId: 0,
  };

  const isOverlayLocked = () =>
    Boolean(
      state.activeStation ||
        state.activeEasterEgg ||
        state.isCatModalOpen ||
        state.isMenuOpen ||
        state.activePanel !== 'none',
    );

  const syncScroll = () => syncHorizontalScroll(runtime, refs, state, updateScrollProgress);

  const computeHorizontalMetrics = () => {
    if (!refs.stageTrackRef.value || !refs.scrollOuterRef.value) {
      return;
    }
    runtime.maxTranslateX = Math.max(0, refs.stageTrackRef.value.scrollWidth - window.innerWidth);
    syncScroll();
  };

  const handleWheelHorizontalSupport = (event: WheelEvent) => {
    if (!isOverlayLocked() && Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 2) {
      window.scrollBy({ top: event.deltaX });
    }
  };

  bindHorizontalWatchers(runtime, refs, state, isZoomTransitionActive, isOverlayLocked, clearRequestedScroll);

  onMounted(() => {
    runtime.lenisInstance = createHorizontalLenis(syncScroll);
    const tick = (time: number) => {
      runtime.lenisInstance?.raf(time);
      runtime.rafId = window.requestAnimationFrame(tick);
    };

    runtime.rafId = window.requestAnimationFrame(tick);
    computeHorizontalMetrics();
    window.addEventListener('resize', computeHorizontalMetrics);
    window.addEventListener('wheel', handleWheelHorizontalSupport, { passive: true });
  });

  onBeforeUnmount(() => {
    window.clearTimeout(runtime.zoomTransitionTimer);
    window.cancelAnimationFrame(runtime.rafId);
    runtime.lenisInstance?.destroy();
    window.removeEventListener('resize', computeHorizontalMetrics);
    window.removeEventListener('wheel', handleWheelHorizontalSupport);
  });

  return { isZoomTransitionActive };
}
