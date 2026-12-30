import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import { MESSAGES } from '@/core/i18n/messages';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { createYonglePosterScene, type YonglePosterController } from './yonglePosterScene';
import type { Locale } from '@/core/data/types';

export const TOTAL_POSTER_PIECES = 6;

export interface YonglePosterGameOptions {
  canvasHostRef: Ref<HTMLElement | null>;
  getLocale: () => Locale;
  isInitiallyCompleted: boolean;
  onCompleted: () => void;
}

export function useYonglePosterGame(options: YonglePosterGameOptions) {
  const { playPaperTap, playCeramicChime } = useSoundEngine();

  const snappedCount = ref(options.isInitiallyCompleted ? TOTAL_POSTER_PIECES : 0);
  const isCompleted = computed(() => snappedCount.value >= TOTAL_POSTER_PIECES);

  let pixiController: YonglePosterController | null = null;

  const statusPrompt = computed(() => {
    const posterCopy = MESSAGES[options.getLocale()].posterGame;

    if (isCompleted.value) {
      return posterCopy.stepDone;
    }

    return posterCopy.stepProgressTemplate
      .replace('{count}', String(snappedCount.value))
      .replace(/\{total\}/g, String(TOTAL_POSTER_PIECES));
  });

  function handleResetPuzzle() {
    playPaperTap();
    snappedCount.value = 0;
    pixiController?.reset();
  }

  onMounted(() => {
    if (!options.canvasHostRef.value) {
      return;
    }
    pixiController = createYonglePosterScene(
      options.canvasHostRef.value,
      options.isInitiallyCompleted,
      {
        onProgress(count) {
          playPaperTap();
          snappedCount.value = count;
        },
        onComplete() {
          playCeramicChime();
          options.onCompleted();
        },
      },
    );
  });

  onBeforeUnmount(() => {
    pixiController?.destroy();
    pixiController = null;
  });

  return {
    snappedCount,
    isCompleted,
    statusPrompt,
    handleResetPuzzle,
  };
}
