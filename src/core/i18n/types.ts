import type { StationId } from '@/core/data/types';

export interface UiCopy {
  brandTitle: string;
  brandNameZh: string;
  brandTaglineZh: string;
  navAriaLabel: string;
  localeSwitchAriaLabel: string;
  localeZhLabel: string;
  localeEnLabel: string;
  menuDialogAriaLabel: string;
  menuBrandPrefix: string;
  backToStreet: string;
  completedAriaLabel: string;
  defaultTagSeal: string;
  defaultDoneLabel: string;
  unlockedLabel: string;
  prevLabel: string;
  nextLabel: string;
  wharfOrderCode: string;
  wharfSeal: string;
  stationSeals: Record<StationId, string>;
  menuVolumes: {
    street: string;
    directory: string;
    map: string;
    postcard: string;
  };
  menuSeals: {
    street: string;
    directory: string;
    map: string;
    postcard: string;
  };
  preloaderLine: string;
  preloaderSub: string;
  menuLabel: string;
  closeLabel: string;
  soundOn: string;
  soundOff: string;
  checklistTitle: string;
  checklistCta: string;
  checklistHint: string;
  checklistDoneBadge: string;
  checklistProgress: string;
  leaveStation: string;
  pierTagTitle: string;
  pierTagSub: string;
  sunsetModeOn: string;
  sunsetModeOff: string;
  easterEggBadge: string;
  clickToExplore: string;
  scrollTipDesktop: string;
  menuTags: {
    streetTitle: string;
    streetSub: string;
    shopsTitle: string;
    shopsSub: string;
    mapTitle: string;
    mapSub: string;
    postcardTitle: string;
    postcardSub: string;
  };
  checklist: {
    ariaLabel: string;
    folioBadge: string;
    stampedUnit: string;
    resetProgress: string;
    floatingSeal: string;
    floatingTitle: string;
    stationPlaces: Record<StationId, string>;
  };
  directory: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    categories: {
      all: string;
      tea: string;
      fabric: string;
      herbal: string;
      architecture: string;
    };
  };
  map: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    interactiveHint: string;
    mrtLabel: string;
    mrtInfo: string;
    mrtChip: string;
    bestTimeLabel: string;
    bestTimeInfo: string;
    timeChip: string;
    mapImageAlt: string;
    backToMap: string;
    prevBuildingAria: string;
    nextBuildingAria: string;
    visitOnStreet: string;
  };
  postcard: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    chooseArt: string;
    yourNote: string;
    notePlaceholder: string;
    stampsUnlocked: string;
    downloadBtn: string;
    downloadedToast: string;
    canvasTitle: string;
    defaultStamp: string;
    artLabels: {
      pier: string;
      dihua: string;
      tea: string;
      temple: string;
    };
  };
  catModal: {
    dialogAriaLabel: string;
    badgeTitle: string;
    canvasAriaLabel: string;
    petHint: string;
  };
  streetWalk: {
    claimFinalPostcard: string;
    corridorHint: string;
    stationJumpAria: string;
    stationProgressAria: string;
    switchToPanorama: string;
    switchToCorridor: string;
    wallStartAlt: string;
    catAria: string;
    catAlt: string;
    catHoverTip: string;
    teapotAria: string;
    teapotAlt: string;
    teapotHoverTip: string;
    templeTableAlt: string;
    fortuneTubeAria: string;
    fortuneTubeAlt: string;
    fortuneTubeHoverTip: string;
    mobileHeroAlt: string;
    mobileScrollLead: string;
    mobileWharfAlt: string;
  };
  stationModal: {
    entryPrefix: string;
    chronicleFooter: string;
    allStampedBadge: string;
    fourSealsRow: string;
  };
  stationUi: {
    herbalPickPrompt: string;
    herbalPackBtn: string;
    herbalPackedTitle: string;
    posterPickPrompt: string;
    posterPlacedTitle: string;
    teaPickPrompt: string;
    teaBrewBtn: string;
    teaBrewedTitle: string;
    allDoneBanner: string;
    openPostcardCta: string;
  };
  herbalGame: {
    stepPacked: string;
    stepReadyToWrap: string;
    stepPickTemplate: string;
    repackBtn: string;
    wrapBtn: string;
    blendPrefix: string;
    blendSeparator: string;
    packedSeal: string;
    rxBadge: string;
    rxTitle: string;
  };
  posterGame: {
    stepDone: string;
    stepProgressTemplate: string;
    shuffleBtn: string;
    restoredSeal: string;
  };
  teaGame: {
    stepFullTemplate: string;
    stepPickTin: string;
    stepPouringTemplate: string;
    stepHoldTeapotTemplate: string;
    resetBtn: string;
    pickTinBubble: string;
    pickedTag: string;
    holdTeapotBubble: string;
    brewedSealPrefix: string;
    notesBadge: string;
    tinLabels: {
      baozhong: string;
      oolong: string;
      'oriental-beauty': string;
    };
  };
  lanternGame: {
    promptRevealedTemplate: string;
    promptStickReady: string;
    promptShaking: string;
    shakeBtn: string;
    pullBtn: string;
    drawAgainBtn: string;
    shakingBadge: string;
    dragHint: string;
    pullBubble: string;
    templeTitleZh: string;
    guidancePrefixZh: string;
    sealTextZh: string;
    slipBadge: string;
    aspects: {
      love: string;
      peace: string;
      career: string;
      wealth: string;
    };
  };
}
