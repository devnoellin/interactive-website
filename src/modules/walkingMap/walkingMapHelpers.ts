/**
 * 計算散步地圖建築熱區按鈕的狀態樣式類別。
 */
export function resolveLandmarkButtonClass(
  spotId: string,
  isCloseupOpen: boolean,
  hoveredLandmarkId: string | null,
  selectedLandmarkId: string,
): string {
  if (isCloseupOpen) {
    return 'pointer-events-none';
  }
  if (hoveredLandmarkId === spotId) {
    return 'z-30 -translate-y-1.5 scale-[1.06]';
  }
  if (selectedLandmarkId === spotId) {
    return 'z-20 -translate-y-0.5 scale-[1.02]';
  }

  return 'z-10';
}

/**
 * 計算散步地圖建築貼紙的透明度類別。
 */
export function resolveLandmarkStickerClass(
  spotId: string,
  hoveredLandmarkId: string | null,
  selectedLandmarkId: string,
): string {
  if (hoveredLandmarkId === spotId) {
    return 'opacity-100';
  }
  if (selectedLandmarkId === spotId) {
    return 'opacity-90';
  }

  return 'opacity-0 group-hover:opacity-100';
}

/**
 * 計算散步地圖建築貼紙的懸停陰影濾鏡。
 */
export function resolveLandmarkStickerFilter(
  spotId: string,
  hoveredLandmarkId: string | null,
): string {
  if (hoveredLandmarkId === spotId) {
    return 'drop-shadow(0px 7px 9px rgba(30, 28, 26, 0.3)) drop-shadow(0px 1px 1px rgba(30, 28, 26, 0.25))';
  }

  return 'drop-shadow(0px 3px 4px rgba(30, 28, 26, 0.2))';
}
