import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useSoundEngine } from '@/core/audio/useSoundEngine';
import type { DrawerPanelId, Locale } from '@/core/data/types';
import { useHeritageDirectoryAction } from '@/modules/heritage/directory/useHeritageDirectoryAction';
import { useHeritageSpotAction } from '@/modules/heritage/spotDetail/useHeritageSpotAction';
import { useStampChecklistAction } from '@/modules/stampChecklist/useStampChecklistAction';
import { useWalkingMapAction } from '@/modules/walkingMap/useWalkingMapAction';

const PRELOADER_DISMISS_DELAY_MS = 420;
const PRELOADER_FALLBACK_TIMEOUT_MS = 1500;
const PLAQUE_DELAY_BASE_MS = 110;
const PLAQUE_DELAY_STEP_MS = 75;

export interface MenuPlaqueItem {
  id: 'street' | DrawerPanelId;
  volumeLabel: string;
  englishCode: string;
  sealChar: string;
  accentHex: string;
  title: string;
  sub: string;
  sticker: string;
  stringHeightClass: string;
  restTiltClass: string;
}

export function useAppPreloader() {
  const isPreloaderVisible = ref(true);

  function dismissPreloader() {
    window.setTimeout(() => {
      isPreloaderVisible.value = false;
    }, PRELOADER_DISMISS_DELAY_MS);
  }

  onMounted(() => {
    // 保底機制：確保任何網路狀況下 1.5 秒內都能順利進場
    window.setTimeout(() => {
      isPreloaderVisible.value = false;
    }, PRELOADER_FALLBACK_TIMEOUT_MS);
  });

  return {
    isPreloaderVisible,
    dismissPreloader,
  };
}

function closeTopmostWalkDialog(): void {
  const { state } = useWalkState();
  const { closeStation, toggleMenu, closePanel } = useWalkAction();
  const { tryHandleDirectoryEscape } = useHeritageDirectoryAction();
  const { tryHandleSpotEscape } = useHeritageSpotAction();
  const { tryHandleWalkingMapEscape } = useWalkingMapAction();
  const { tryHandleChecklistEscape } = useStampChecklistAction();

  if (tryHandleDirectoryEscape()) {
    return;
  }
  if (tryHandleSpotEscape()) {
    return;
  }
  if (state.isCatModalOpen) {
    return;
  }
  if (state.activeStation) {
    closeStation();

    return;
  }
  if (state.isMenuOpen) {
    toggleMenu();

    return;
  }
  if (tryHandleWalkingMapEscape()) {
    return;
  }
  if (state.activePanel !== 'none') {
    closePanel();

    return;
  }
  tryHandleChecklistEscape();
}

export function useGlobalDialogEscape(): void {
  function handleEscapeKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      closeTopmostWalkDialog();
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleEscapeKeydown);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleEscapeKeydown);
  });
}

export function useNavigationMenu() {
  const { returnToStreet, openPanel } = useWalkAction();
  const { playPaperTap } = useSoundEngine();
  const { copy } = useI18n();

  const plaques = computed<MenuPlaqueItem[]>(() => [
    {
      id: 'street',
      volumeLabel: copy.value.menuVolumes.street,
      englishCode: 'DIHUA ST.',
      sealChar: copy.value.menuSeals.street,
      accentHex: '#A64632',
      title: copy.value.menuTags.streetTitle,
      sub: copy.value.menuTags.streetSub,
      sticker: './art/sticker-street.webp',
      stringHeightClass: 'h-20 sm:h-48',
      restTiltClass: '-rotate-[1.6deg]',
    },
    {
      id: 'directory',
      volumeLabel: copy.value.menuVolumes.directory,
      englishCode: 'HERITAGE',
      sealChar: copy.value.menuSeals.directory,
      accentHex: '#3E6B52',
      title: copy.value.menuTags.shopsTitle,
      sub: copy.value.menuTags.shopsSub,
      sticker: './art/sticker-shops.webp',
      stringHeightClass: 'h-12 sm:h-28',
      restTiltClass: 'rotate-[1.4deg]',
    },
    {
      id: 'map',
      volumeLabel: copy.value.menuVolumes.map,
      englishCode: 'WALK MAP',
      sealChar: copy.value.menuSeals.map,
      accentHex: '#8C6239',
      title: copy.value.menuTags.mapTitle,
      sub: copy.value.menuTags.mapSub,
      sticker: './art/sticker-map.webp',
      stringHeightClass: 'h-16 sm:h-40',
      restTiltClass: '-rotate-[1.2deg]',
    },
    {
      id: 'postcard',
      volumeLabel: copy.value.menuVolumes.postcard,
      englishCode: 'POSTCARD',
      sealChar: copy.value.menuSeals.postcard,
      accentHex: '#A64632',
      title: copy.value.menuTags.postcardTitle,
      sub: copy.value.menuTags.postcardSub,
      sticker: './art/sticker-postcard.webp',
      stringHeightClass: 'h-14 sm:h-28',
      restTiltClass: 'rotate-[1.6deg]',
    },
  ]);

  function getPlaqueDelayStyle(index: number) {
    return { animationDelay: `${PLAQUE_DELAY_BASE_MS + index * PLAQUE_DELAY_STEP_MS}ms` };
  }

  function handleSelectPlaque(plaqueId: MenuPlaqueItem['id']) {
    playPaperTap();
    if (plaqueId === 'street') {
      returnToStreet();

      return;
    }
    openPanel(plaqueId);
  }

  return {
    plaques,
    getPlaqueDelayStyle,
    handleSelectPlaque,
  };
}

function resolveHeaderBgClass(isMenuOpen: boolean, activePanel: DrawerPanelId): string {
  if (isMenuOpen) {
    return 'bg-transparent';
  }
  if (activePanel !== 'none') {
    return 'bg-wall-base/95 border-b border-ink/15 backdrop-blur-sm pb-3 sm:pb-4';
  }

  return 'bg-wall-base/95 md:bg-transparent border-b border-ink/15 md:border-transparent backdrop-blur-sm md:backdrop-blur-none';
}

function resolveBrandPillClass(isOutdoorStreet: boolean, isDuskOutdoorSky: boolean): string {
  if (!isOutdoorStreet) {
    return '';
  }
  if (isDuskOutdoorSky) {
    return 'px-3.5 py-1.5 rounded-full bg-[#241A18]/45 border border-[#FAF5EB]/20 backdrop-blur-md shadow-[0_6px_18px_rgba(20,12,8,0.22)]';
  }

  return 'px-3.5 py-1.5 rounded-full bg-[#FAF5EB]/95 border border-[#CBB89D]/80 ring-1 ring-inset ring-white/75 backdrop-blur-md shadow-[0_6px_18px_rgba(45,32,20,0.08)]';
}

function resolveNavCapsuleClass(isRightNavLight: boolean): string {
  if (isRightNavLight) {
    return 'text-[#FAF5EB] bg-[#241A18]/45 border border-[#FAF5EB]/25 ring-1 ring-inset ring-white/10 backdrop-blur-md shadow-[0_6px_20px_rgba(16,10,8,0.26)]';
  }

  return 'text-[#2C2017] bg-[#FAF5EB]/95 border border-[#CBB89D]/80 ring-1 ring-inset ring-white/80 backdrop-blur-md shadow-[0_6px_20px_rgba(45,32,20,0.09)]';
}

function resolveLocaleButtonClass(isActive: boolean, isRightNavLight: boolean): string {
  if (isActive && isRightNavLight) {
    return 'bg-[#FAF5EB] text-[#2C2017] font-semibold shadow-xs';
  }
  if (isActive) {
    return 'bg-[#FAF5EB] text-[#8E352A] font-semibold shadow-[0_1px_3px_rgba(45,32,20,0.12)]';
  }
  if (isRightNavLight) {
    return 'text-[#FAF5EB]/70 hover:text-[#FAF5EB]';
  }

  return 'text-[#6A5A49] hover:text-[#2C2017]';
}

export function useTopNavBar() {
  const { state } = useWalkState();
  const { setLocale, toggleMenu, toggleSound, requestScrollToRatio } = useWalkAction();
  const { playPaperTap } = useSoundEngine();

  const isDuskOutdoorSky = computed(
    () => state.streetViewMode === 'corridor' && state.isSunsetMode && state.activePanel === 'none',
  );
  const isLeftBrandLight = computed(
    () =>
      state.isMenuOpen ||
      (state.isChecklistOpen && state.activePanel === 'none') ||
      isDuskOutdoorSky.value,
  );
  const isRightNavLight = computed(() => state.isMenuOpen || isDuskOutdoorSky.value);

  const headerBgClass = computed(() => resolveHeaderBgClass(state.isMenuOpen, state.activePanel));

  const brandPillClass = computed(() => {
    const isOutdoorStreet =
      state.streetViewMode === 'corridor' &&
      !state.isMenuOpen &&
      !state.isChecklistOpen &&
      state.activePanel === 'none';

    return resolveBrandPillClass(isOutdoorStreet, isDuskOutdoorSky.value);
  });

  const navCapsuleClass = computed(() => resolveNavCapsuleClass(isRightNavLight.value));

  const dividerClass = computed(() =>
    isRightNavLight.value ? 'bg-[#FAF5EB]/25' : 'bg-[#CBB89D]/70',
  );

  function handleBrandClick() {
    playPaperTap();
    if (state.isMenuOpen) {
      toggleMenu();
    }
    requestScrollToRatio(0);
  }

  function handleMenuClick() {
    playPaperTap();
    toggleMenu();
  }

  function handleSelectLocale(locale: Locale) {
    if (state.locale === locale) {
      return;
    }
    playPaperTap();
    setLocale(locale);
  }

  function getLocaleButtonClass(locale: Locale): string {
    return resolveLocaleButtonClass(state.locale === locale, isRightNavLight.value);
  }

  function handleSoundClick() {
    toggleSound();
  }

  return {
    isLeftBrandLight,
    isRightNavLight,
    headerBgClass,
    brandPillClass,
    navCapsuleClass,
    dividerClass,
    handleBrandClick,
    handleMenuClick,
    handleSelectLocale,
    getLocaleButtonClass,
    handleSoundClick,
  };
}
