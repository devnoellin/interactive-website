import { useSoundEngine } from '@/core/audio/useSoundEngine';
import type { HeritageShopItem, ShopCategory } from '@/core/data/types';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useHeritageDirectoryState } from './useHeritageDirectoryState';

/**
 * 協調老店圖鑑分類篩選、放大採集手札檢視與返回老街動作。
 */
export function useHeritageDirectoryAction() {
  const { activeCategory, inspectedShop } = useHeritageDirectoryState();
  const { closePanel } = useWalkAction();
  const { playPaperTap } = useSoundEngine();

  function selectCategory(category: ShopCategory): void {
    playPaperTap();
    activeCategory.value = category;
  }

  function inspectShop(shop: HeritageShopItem): void {
    playPaperTap();
    inspectedShop.value = shop;
  }

  function closeInspectedShop(): void {
    inspectedShop.value = null;
  }

  function backToStreetFromDirectory(): void {
    playPaperTap();
    inspectedShop.value = null;
    closePanel();
  }

  function tryHandleDirectoryEscape(): boolean {
    if (inspectedShop.value) {
      closeInspectedShop();

      return true;
    }

    return false;
  }

  return {
    selectCategory,
    inspectShop,
    closeInspectedShop,
    backToStreetFromDirectory,
    tryHandleDirectoryEscape,
  };
}
