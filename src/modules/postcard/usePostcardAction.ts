import { MESSAGES } from '@/core/i18n/messages';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { renderPostcardToDataUrl } from './postcardRenderer';
import { usePostcardState, type PostcardArtId } from './usePostcardState';

const DOWNLOAD_TOAST_DURATION_MS = 2600;

/**
 * 協調大稻埕紙藝明信片之插畫選擇、手寫留言更新、關閉面板與圖片合成下載。
 */
export function usePostcardAction() {
  const { state: walkState } = useWalkState();
  const { closePanel } = useWalkAction();
  const { selectedArtId, customMessage, hasDownloaded, selectedArt, unlockedStamps } =
    usePostcardState();
  const { playPaperTap, playCeramicChime } = useSoundEngine();

  function selectArt(artId: PostcardArtId): void {
    playPaperTap();
    selectedArtId.value = artId;
  }

  function handleNoteInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;

    customMessage.value = target?.value ?? '';
  }

  function closePostcardStudio(): void {
    playPaperTap();
    closePanel();
  }

  async function exportPostcard(): Promise<void> {
    playCeramicChime();
    const copy = MESSAGES[walkState.locale];
    const noteText = customMessage.value.trim() || copy.postcard.notePlaceholder;
    const stamps =
      unlockedStamps.value.length > 0
        ? unlockedStamps.value.map((station) => station.stampLabel[walkState.locale])
        : [copy.postcard.defaultStamp];

    const dataUrl = await renderPostcardToDataUrl({
      imageSrc: selectedArt.value.src,
      headline: copy.postcard.canvasTitle,
      noteText,
      stamps,
    });

    if (!dataUrl) {
      return;
    }

    const link = document.createElement('a');

    link.download = `dadaocheng-postcard-${selectedArt.value.id}.png`;
    link.href = dataUrl;
    link.click();

    hasDownloaded.value = true;
    window.setTimeout(() => {
      hasDownloaded.value = false;
    }, DOWNLOAD_TOAST_DURATION_MS);
  }

  return {
    selectArt,
    handleNoteInput,
    closePostcardStudio,
    exportPostcard,
  };
}
