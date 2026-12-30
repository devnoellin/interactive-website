import { nextTick, watch, type Ref } from 'vue';
import type { CatMoodId } from '@/core/data/catReactionsData';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { createStreetCatScene, type StreetCatController } from './streetCatScene';
import { useStreetCatState } from './useStreetCatState';

function createCatController(
  hostEl: HTMLElement,
  moodRef: Ref<CatMoodId>,
  nonceRef: Ref<number>,
  readyRef: Ref<boolean>,
  playCatReaction: (mood: CatMoodId) => void,
): StreetCatController {
  return createStreetCatScene(hostEl, moodRef.value, {
    onReady: () => {
      readyRef.value = true;
    },
    onPetTap: (nextMood) => {
      moodRef.value = nextMood;
      nonceRef.value += 1;
      playCatReaction(nextMood);
    },
    onMoodAutoChange: (nextMood) => {
      moodRef.value = nextMood;
      nonceRef.value += 1;
    },
  });
}

/**
 * 協調店貓互動彈窗的 PixiJS 畫布掛載銷毀、鍵盤 Esc 監聽與開啟重置流程。
 */
export function useStreetCatAction(canvasHostRef: Ref<HTMLElement | null>) {
  const { state: walkState } = useWalkState();
  const { closeCatModal } = useWalkAction();
  const { activeMood, reactionNonce, isCanvasReady } = useStreetCatState();
  const { playPaperTap, playCatReaction } = useSoundEngine();
  let pixiController: StreetCatController | null = null;

  function destroyCatCanvas(): void {
    pixiController?.destroy();
    pixiController = null;
    isCanvasReady.value = false;
  }

  function mountCatCanvas(): void {
    destroyCatCanvas();
    if (!canvasHostRef.value) {
      return;
    }
    pixiController = createCatController(
      canvasHostRef.value,
      activeMood,
      reactionNonce,
      isCanvasReady,
      playCatReaction,
    );
  }

  function handleClose(): void {
    playPaperTap();
    closeCatModal();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (walkState.isCatModalOpen && event.key === 'Escape') {
      handleClose();
    }
  }

  watch(
    () => walkState.isCatModalOpen,
    async (isOpen) => {
      if (!isOpen) {
        return;
      }
      activeMood.value = 'sleep';
      reactionNonce.value += 1;
      playCatReaction('sleep');
      await nextTick();
      mountCatCanvas();
    },
  );

  function mountScene(): void {
    window.addEventListener('keydown', handleKeydown);
  }

  function unmountScene(): void {
    destroyCatCanvas();
    window.removeEventListener('keydown', handleKeydown);
  }

  return {
    mountCatCanvas,
    mountScene,
    unmountScene,
    handleClose,
    handleAfterLeave: destroyCatCanvas,
  };
}
