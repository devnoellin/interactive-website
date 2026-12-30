import { computed } from 'vue';
import { useWalkState } from '@/modules/streetWalk/useWalkState';

const { state: walkState } = useWalkState();

const isFloatingChecklistButtonVisible = computed(
  () => !walkState.isChecklistOpen && !walkState.isMenuOpen && !walkState.activeStation,
);

export function useStampChecklistState() {
  return {
    isFloatingChecklistButtonVisible,
  };
}
