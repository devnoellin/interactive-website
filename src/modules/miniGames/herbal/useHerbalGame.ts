import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import { HERB_INGREDIENTS } from '@/core/data/stationsData';
import { MESSAGES } from '@/core/i18n/messages';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { createHerbalPackingScene, type HerbalPackingController } from './herbalPackingScene';
import type { Locale } from '@/core/data/types';

export const REQUIRED_HERB_COUNT = 3;
const DEFAULT_COMPLETED_HERBS = ['jujube', 'chrysanthemum', 'goji'];

export interface HerbalGameOptions {
  canvasHostRef: Ref<HTMLElement | null>;
  getLocale: () => Locale;
  isInitiallyCompleted: boolean;
  onCompleted: () => void;
}

function buildHerbalStepHint(locale: Locale, isPacked: boolean, placedCount: number): string {
  const herbalCopy = MESSAGES[locale].herbalGame;

  if (isPacked) {
    return herbalCopy.stepPacked;
  }
  if (placedCount >= REQUIRED_HERB_COUNT) {
    return herbalCopy.stepReadyToWrap;
  }
  const remaining = REQUIRED_HERB_COUNT - placedCount;

  return herbalCopy.stepPickTemplate.replace('{remaining}', String(remaining));
}

function mountHerbalController(
  hostEl: HTMLElement,
  placedHerbIds: Ref<string[]>,
  hoveredHerbId: Ref<string | null>,
  isPacked: Ref<boolean>,
  playPaperTap: () => void,
  playCeramicChime: () => void,
  onCompleted: () => void,
): HerbalPackingController {
  return createHerbalPackingScene(hostEl, placedHerbIds.value, isPacked.value, {
    onPlacedChange: (nextIds) => {
      playPaperTap();
      placedHerbIds.value = nextIds;
    },
    onHoverHerb: (herbId) => {
      hoveredHerbId.value = herbId;
    },
    onPacked: () => {
      isPacked.value = true;
      playCeramicChime();
      onCompleted();
    },
  });
}

export function useHerbalGame(options: HerbalGameOptions) {
  const { playPaperTap, playCeramicChime } = useSoundEngine();

  const placedHerbIds = ref<string[]>(
    options.isInitiallyCompleted ? [...DEFAULT_COMPLETED_HERBS] : [],
  );
  const hoveredHerbId = ref<string | null>(null);
  const isPacked = ref(options.isInitiallyCompleted);
  let pixiController: HerbalPackingController | null = null;

  const placedHerbs = computed(() =>
    placedHerbIds.value
      .map((id) => HERB_INGREDIENTS.find((item) => item.id === id))
      .filter((item): item is (typeof HERB_INGREDIENTS)[number] => Boolean(item)),
  );
  const hoveredHerb = computed(
    () => HERB_INGREDIENTS.find((item) => item.id === hoveredHerbId.value) ?? null,
  );
  const canWrapNow = computed(
    () => placedHerbIds.value.length >= REQUIRED_HERB_COUNT && !isPacked.value,
  );
  const stepHint = computed(() =>
    buildHerbalStepHint(options.getLocale(), isPacked.value, placedHerbIds.value.length),
  );
  const blendSummary = computed(() => {
    const locale = options.getLocale();
    const herbalCopy = MESSAGES[locale].herbalGame;
    const names = placedHerbs.value.map((herb) => herb.name[locale]).join(herbalCopy.blendSeparator);

    return `${herbalCopy.blendPrefix}${names}`;
  });

  function handleWrapPaper() {
    if (!canWrapNow.value) {
      return;
    }
    playPaperTap();
    pixiController?.wrapNow();
  }

  function handleResetHerbs() {
    playPaperTap();
    isPacked.value = false;
    placedHerbIds.value = [];
    pixiController?.reset();
  }

  onMounted(() => {
    if (!options.canvasHostRef.value) {
      return;
    }
    pixiController = mountHerbalController(
      options.canvasHostRef.value,
      placedHerbIds,
      hoveredHerbId,
      isPacked,
      playPaperTap,
      playCeramicChime,
      options.onCompleted,
    );
  });

  onBeforeUnmount(() => {
    pixiController?.destroy();
    pixiController = null;
  });

  return {
    placedHerbIds,
    placedHerbs,
    hoveredHerb,
    isPacked,
    canWrapNow,
    stepHint,
    blendSummary,
    handleWrapPaper,
    handleResetHerbs,
  };
}
