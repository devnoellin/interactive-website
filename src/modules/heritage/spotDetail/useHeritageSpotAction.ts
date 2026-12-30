import { EASTER_EGGS } from '@/core/data/heritageData';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useHeritageSpotState } from './useHeritageSpotState';

/**
 * 協調街角文化亮點彈窗的翻頁瀏覽與關閉動作。
 */
export function useHeritageSpotAction() {
  const { state } = useWalkState();
  const { activeIndex } = useHeritageSpotState();
  const { openEasterEgg, closeEasterEgg } = useWalkAction();
  const { playPaperTap } = useSoundEngine();

  function handleStep(delta: number): void {
    playPaperTap();
    const nextIdx = (activeIndex.value + delta + EASTER_EGGS.length) % EASTER_EGGS.length;
    const nextSpot = EASTER_EGGS[nextIdx];

    if (nextSpot) {
      openEasterEgg(nextSpot);
    }
  }

  function handleClose(): void {
    playPaperTap();
    closeEasterEgg();
  }

  function tryHandleSpotEscape(): boolean {
    if (state.activeEasterEgg) {
      closeEasterEgg();

      return true;
    }

    return false;
  }

  return {
    handleStep,
    handleClose,
    tryHandleSpotEscape,
  };
}
