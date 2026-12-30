import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import type { StationId } from '@/core/data/types';

const STATION_OPEN_DELAY_MS = 460;
const WALK_START_MIN_PROGRESS = 0.08;
const WALK_START_TARGET_RATIO = 0.16;

/**
 * 協調散步集章手札抽屜開關、任務導覽跳轉與進度重設行為。
 */
export function useStampChecklistAction() {
  const { state } = useWalkState();
  const { setChecklistOpen, requestScrollToRatio, openStation, resetWalkProgress } =
    useWalkAction();
  const { playPaperTap } = useSoundEngine();

  function selectChecklistTask(stationId: StationId, scrollRatio: number): void {
    playPaperTap();
    setChecklistOpen(false);
    requestScrollToRatio(scrollRatio);
    window.setTimeout(() => {
      openStation(stationId);
    }, STATION_OPEN_DELAY_MS);
  }

  function startStreetWalkFromChecklist(): void {
    playPaperTap();
    setChecklistOpen(false);
    if (state.scrollProgress < WALK_START_MIN_PROGRESS) {
      requestScrollToRatio(WALK_START_TARGET_RATIO);
    }
  }

  function toggleChecklistDrawer(): void {
    playPaperTap();
    setChecklistOpen(!state.isChecklistOpen);
  }

  function closeChecklistDrawer(): void {
    setChecklistOpen(false);
  }

  function resetChecklistProgress(): void {
    playPaperTap();
    resetWalkProgress();
  }

  function tryHandleChecklistEscape(): boolean {
    if (state.isChecklistOpen) {
      closeChecklistDrawer();

      return true;
    }

    return false;
  }

  return {
    selectChecklistTask,
    startStreetWalkFromChecklist,
    toggleChecklistDrawer,
    closeChecklistDrawer,
    resetChecklistProgress,
    tryHandleChecklistEscape,
  };
}
