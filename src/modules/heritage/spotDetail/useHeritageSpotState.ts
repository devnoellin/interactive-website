import { computed } from 'vue';
import { EASTER_EGGS } from '@/core/data/heritageData';
import { useWalkState } from '@/modules/streetWalk/useWalkState';

const { state: walkState } = useWalkState();

const activeIndex = computed(() => {
  if (!walkState.activeEasterEgg) {
    return 0;
  }

  return Math.max(
    0,
    EASTER_EGGS.findIndex((item) => item.id === walkState.activeEasterEgg?.id),
  );
});

const photoZoomStyle = computed(() => {
  const spot = walkState.activeEasterEgg;

  if (!spot) {
    return {};
  }

  return {
    transformOrigin: spot.focusOrigin,
    transform: `scale(${spot.focusScale})`,
  };
});

export function useHeritageSpotState() {
  return {
    activeIndex,
    photoZoomStyle,
  };
}
