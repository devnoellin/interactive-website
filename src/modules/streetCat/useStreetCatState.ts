import { computed, ref } from 'vue';
import { CAT_REACTIONS, type CatMoodId } from '@/core/data/catReactionsData';
import { useWalkState } from '@/modules/streetWalk/useWalkState';

const activeMood = ref<CatMoodId>('sleep');
const reactionNonce = ref(0);
const isCanvasReady = ref(false);

const { state: walkState } = useWalkState();

const currentReaction = computed(
  () => CAT_REACTIONS.find((item) => item.id === activeMood.value) ?? CAT_REACTIONS[0],
);

const portalOriginStyle = computed(() => ({
  '--cat-origin-x': `${walkState.catZoomOrigin.xPct}%`,
  '--cat-origin-y': `${walkState.catZoomOrigin.yPct}%`,
}));

export function useStreetCatState() {
  return {
    activeMood,
    reactionNonce,
    isCanvasReady,
    currentReaction,
    portalOriginStyle,
  };
}
