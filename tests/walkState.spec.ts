import { describe, expect, it } from 'vitest';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';

describe('composables/useWalkState 導覽切換', () => {
  it('開啟老店圖鑑或散步地圖後，從目錄點選逛老街應同步關閉面板與選單', () => {
    const { state } = useWalkState();
    const { openPanel, toggleMenu, returnToStreet } = useWalkAction();

    openPanel('directory');
    expect(state.activePanel).toBe('directory');
    expect(state.isMenuOpen).toBe(false);

    toggleMenu();
    expect(state.isMenuOpen).toBe(true);
    expect(state.activePanel).toBe('directory');

    returnToStreet();
    expect(state.isMenuOpen).toBe(false);
    expect(state.activePanel).toBe('none');

    openPanel('map');
    toggleMenu();
    returnToStreet();
    expect(state.isMenuOpen).toBe(false);
    expect(state.activePanel).toBe('none');
  });
});
