import { computed } from 'vue';
import { STATIONS } from '@/core/data/stationsData';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useSoundEngine } from '@/core/audio/useSoundEngine';

/**
 * 管理大稻埕 4 大站點互動彈窗的當前站點詮釋資料、完成狀態與回呼動作。
 */
export function useStationModal() {
  const { state } = useWalkState();
  const { isStationCompleted, markStationCompleted, closeStation, openPanel } = useWalkAction();
  const { playPaperTap } = useSoundEngine();

  const activeStationMeta = computed(
    () => STATIONS.find((item) => item.id === state.activeStation) ?? null,
  );

  const isCurrentDone = computed(() =>
    activeStationMeta.value ? isStationCompleted(activeStationMeta.value.id) : false,
  );

  function handleHerbalCompleted() {
    markStationCompleted('herbal');
  }

  function handlePosterCompleted() {
    markStationCompleted('poster');
  }

  function handleTeaCompleted() {
    markStationCompleted('tea');
  }

  function handleFortuneCompleted() {
    markStationCompleted('lantern');
  }

  function handleLeave() {
    playPaperTap();
    closeStation();
  }

  function handleGoPostcard() {
    playPaperTap();
    openPanel('postcard');
  }

  return {
    activeStationMeta,
    isCurrentDone,
    handleHerbalCompleted,
    handlePosterCompleted,
    handleTeaCompleted,
    handleFortuneCompleted,
    handleLeave,
    handleGoPostcard,
  };
}
