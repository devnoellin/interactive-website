import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import {
  createFortuneTubeScene,
  type FortuneTubeController,
  type FortuneTubePhase,
} from './fortuneTubeScene';
import { XIAHAI_FORTUNE_SLIPS, type XiahaiFortuneSlip } from '@/core/data/templeFortunesData';
import { MESSAGES } from '@/core/i18n/messages';
import { useI18n } from '@/core/i18n/useI18n';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import type { Locale } from '@/core/data/types';

export const SHAKE_HINT_HIDE_PROGRESS = 12;

export interface FortuneGameOptions {
  canvasHostRef: Ref<HTMLElement | null>;
  getLocale: () => Locale;
  getIsInitiallyCompleted: () => boolean;
  onCompleted: () => void;
}

function formatFortunePrompt(
  locale: Locale,
  phase: FortuneTubePhase,
  slip: XiahaiFortuneSlip,
  tField: (zhText: string, enText: string, targetLocale?: Locale) => string,
): string {
  const lanternCopy = MESSAGES[locale].lanternGame;

  if (phase === 'revealed') {
    const numberTitle = tField(slip.zhNumberTitle, slip.enNumberTitle, locale);

    return lanternCopy.promptRevealedTemplate
      .replace('{numberTitle}', numberTitle)
      .replace('{grade}', slip.grade[locale]);
  }
  if (phase === 'stick-ready' || phase === 'drawing') {
    return lanternCopy.promptStickReady;
  }

  return lanternCopy.promptShaking;
}

function buildFortuneAspectItems(locale: Locale, slip: XiahaiFortuneSlip) {
  const aspectsCopy = MESSAGES[locale].lanternGame.aspects;

  return [
    { key: 'love', label: aspectsCopy.love, value: slip.aspects.love[locale] },
    { key: 'peace', label: aspectsCopy.peace, value: slip.aspects.peace[locale] },
    { key: 'career', label: aspectsCopy.career, value: slip.aspects.career[locale] },
    { key: 'wealth', label: aspectsCopy.wealth, value: slip.aspects.wealth[locale] },
  ];
}

function resolveFortuneSlip(index: number): XiahaiFortuneSlip {
  return XIAHAI_FORTUNE_SLIPS[index % XIAHAI_FORTUNE_SLIPS.length] ?? XIAHAI_FORTUNE_SLIPS[0];
}

export function useFortuneGame(options: FortuneGameOptions) {
  const { playPaperTap, playCeramicChime, playBambooRattle } = useSoundEngine();
  const { tField } = useI18n();

  const phase = ref<FortuneTubePhase>(options.getIsInitiallyCompleted() ? 'revealed' : 'shaking');
  const shakeProgress = ref<number>(options.getIsInitiallyCompleted() ? 100 : 0);
  const currentSlipIndex = ref<number>(0);

  let pixiController: FortuneTubeController | null = null;

  const currentSlip = computed<XiahaiFortuneSlip>(() => resolveFortuneSlip(currentSlipIndex.value));
  const headerPrompt = computed(() =>
    formatFortunePrompt(options.getLocale(), phase.value, currentSlip.value, tField),
  );
  const aspectItems = computed(() =>
    buildFortuneAspectItems(options.getLocale(), currentSlip.value),
  );
  const showDragHint = computed(
    () => phase.value === 'shaking' && shakeProgress.value < SHAKE_HINT_HIDE_PROGRESS,
  );

  function handleTapShakeButton() {
    playPaperTap();
    pixiController?.triggerTapShake();
  }

  function handleDrawButton() {
    playPaperTap();
    pixiController?.pullReadyStick();
  }

  function handleResetFortune() {
    playPaperTap();
    const randomOffset = 1 + Math.floor(Math.random() * (XIAHAI_FORTUNE_SLIPS.length - 1));

    currentSlipIndex.value = (currentSlipIndex.value + randomOffset) % XIAHAI_FORTUNE_SLIPS.length;
    phase.value = 'shaking';
    shakeProgress.value = 0;
    pixiController?.reset();
  }

  onMounted(() => {
    if (!options.canvasHostRef.value) {
      return;
    }
    pixiController = createFortuneTubeScene(
      options.canvasHostRef.value,
      options.getIsInitiallyCompleted(),
      {
        onPhaseChange: (nextPhase) => {
          phase.value = nextPhase;
        },
        onProgressChange: (pct) => {
          shakeProgress.value = pct;
        },
        onRattle: () => playBambooRattle(),
        onStickReady: () => playCeramicChime(),
        onStickDrawn: () => {
          playCeramicChime();
          options.onCompleted();
        },
      },
    );
  });

  watch(options.getIsInitiallyCompleted, (isDone) => {
    if (isDone && phase.value === 'shaking' && shakeProgress.value === 0) {
      phase.value = 'revealed';
      shakeProgress.value = 100;
    }
  });

  onBeforeUnmount(() => {
    pixiController?.destroy();
    pixiController = null;
  });

  return {
    phase,
    shakeProgress,
    currentSlip,
    headerPrompt,
    aspectItems,
    showDragHint,
    handleTapShakeButton,
    handleDrawButton,
    handleResetFortune,
  };
}
