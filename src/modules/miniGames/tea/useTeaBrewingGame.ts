import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { TEA_VARIETIES } from '@/core/data/stationsData';
import { MESSAGES } from '@/core/i18n/messages';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { createTeaBrewingScene, type TeaBrewingController } from './teaBrewingScene';
import type { Locale, TeaVariety } from '@/core/data/types';

const DEFAULT_TEA_ID = 'baozhong';
const DEFAULT_LIQUOR_COLOR = '#D9B65B';
const TEA_TIN_LEFT_MAP: Record<string, string> = {
  baozhong: '16%',
  oolong: '27.3%',
  'oriental-beauty': '38.7%',
};

export interface TeaBrewingGameOptions {
  canvasHostRef: Ref<HTMLElement | null>;
  getLocale: () => Locale;
  getIsInitiallyCompleted: () => boolean;
  onCompleted: () => void;
}

function formatTeaStepHint(
  locale: Locale,
  selectedTea: TeaVariety | null,
  isCupFull: boolean,
  isPouring: boolean,
  fillPercent: number,
): string {
  const teaCopy = MESSAGES[locale].teaGame;

  if (isCupFull && selectedTea) {
    return teaCopy.stepFullTemplate.replace('{teaName}', selectedTea.name[locale]);
  }
  if (!selectedTea) {
    return teaCopy.stepPickTin;
  }
  if (isPouring) {
    return teaCopy.stepPouringTemplate
      .replace('{teaName}', selectedTea.name[locale])
      .replace('{percent}', String(Math.round(fillPercent)));
  }

  return teaCopy.stepHoldTeapotTemplate.replace('{teaName}', selectedTea.name[locale]);
}

function mountTeaController(
  hostEl: HTMLElement,
  initialLocale: Locale,
  selectedTeaId: Ref<string | null>,
  hoveredTeaId: Ref<string | null>,
  isPouring: Ref<boolean>,
  fillPercent: Ref<number>,
  initialColor: string,
  playPaperTap: () => void,
  playCeramicChime: () => void,
  onCompleted: () => void,
): TeaBrewingController {
  const controller = createTeaBrewingScene(
    hostEl,
    initialLocale,
    selectedTeaId.value,
    fillPercent.value,
    initialColor,
    {
      onSelectTea: (teaId) => {
        playPaperTap();
        selectedTeaId.value = teaId;
        fillPercent.value = 0;
        isPouring.value = false;
        const matched = TEA_VARIETIES.find((item) => item.id === teaId);

        controller.setSelectedTea(teaId, matched?.liquorColor ?? DEFAULT_LIQUOR_COLOR);
      },
      onHoverTea: (teaId) => {
        hoveredTeaId.value = teaId;
      },
      onPourChange: (pouring, pct) => {
        isPouring.value = pouring;
        fillPercent.value = pct;
      },
      onComplete: () => {
        playCeramicChime();
        onCompleted();
      },
    },
  );

  return controller;
}

function bindTeaGameLifecycle(
  options: TeaBrewingGameOptions,
  selectedTeaId: Ref<string | null>,
  hoveredTeaId: Ref<string | null>,
  isPouring: Ref<boolean>,
  fillPercent: Ref<number>,
  selectedTea: Ref<TeaVariety | null>,
  playPaperTap: () => void,
  playCeramicChime: () => void,
  setController: (ctrl: TeaBrewingController | null) => void,
  getController: () => TeaBrewingController | null,
) {
  onMounted(() => {
    if (!options.canvasHostRef.value) {
      return;
    }
    setController(
      mountTeaController(
        options.canvasHostRef.value,
        options.getLocale(),
        selectedTeaId,
        hoveredTeaId,
        isPouring,
        fillPercent,
        selectedTea.value?.liquorColor ?? DEFAULT_LIQUOR_COLOR,
        playPaperTap,
        playCeramicChime,
        options.onCompleted,
      ),
    );
  });

  watch(options.getLocale, (nextLocale) => {
    getController()?.setLocale(nextLocale);
  });

  watch(options.getIsInitiallyCompleted, (isDone) => {
    if (isDone && fillPercent.value < 100 && !selectedTeaId.value) {
      selectedTeaId.value = DEFAULT_TEA_ID;
      fillPercent.value = 100;
      getController()?.setSelectedTea(DEFAULT_TEA_ID, TEA_VARIETIES[0].liquorColor);
      getController()?.setFillPercent(100);
    }
  });

  onBeforeUnmount(() => {
    getController()?.destroy();
    setController(null);
  });
}

export function useTeaBrewingGame(options: TeaBrewingGameOptions) {
  const { playPaperTap, playCeramicChime } = useSoundEngine();

  const selectedTeaId = ref<string | null>(
    options.getIsInitiallyCompleted() ? DEFAULT_TEA_ID : null,
  );
  const hoveredTeaId = ref<string | null>(null);
  const isPouring = ref(false);
  const fillPercent = ref(options.getIsInitiallyCompleted() ? 100 : 0);
  let pixiController: TeaBrewingController | null = null;

  const selectedTea = computed(
    () => TEA_VARIETIES.find((item) => item.id === selectedTeaId.value) ?? null,
  );
  const activeBadgeTea = computed(
    () => TEA_VARIETIES.find((item) => item.id === (hoveredTeaId.value ?? selectedTeaId.value)) ?? null,
  );
  const isCupFull = computed(() => fillPercent.value >= 100);
  const canPourTea = computed(
    () => Boolean(selectedTea.value) && !isPouring.value && !isCupFull.value,
  );
  const selectedTinLeftPct = computed(
    () => (selectedTeaId.value ? TEA_TIN_LEFT_MAP[selectedTeaId.value] : undefined) ?? '27.3%',
  );
  const stepHint = computed(() =>
    formatTeaStepHint(options.getLocale(), selectedTea.value, isCupFull.value, isPouring.value, fillPercent.value),
  );

  function handleResetTea() {
    playPaperTap();
    selectedTeaId.value = null;
    isPouring.value = false;
    fillPercent.value = 0;
    pixiController?.reset();
  }

  bindTeaGameLifecycle(
    options,
    selectedTeaId,
    hoveredTeaId,
    isPouring,
    fillPercent,
    selectedTea,
    playPaperTap,
    playCeramicChime,
    (ctrl) => {
      pixiController = ctrl;
    },
    () => pixiController,
  );

  return {
    selectedTea,
    activeBadgeTea,
    isPouring,
    fillPercent,
    isCupFull,
    canPourTea,
    selectedTinLeftPct,
    stepHint,
    handleResetTea,
  };
}
