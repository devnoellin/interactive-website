<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import PreloaderScreen from '@/layouts/PreloaderScreen.vue';
import TopNavBar from '@/layouts/TopNavBar.vue';
import StampChecklistDrawer from '@/modules/stampChecklist/StampChecklistDrawer.vue';
import StreetCorridorStage from '@/modules/streetWalk/corridor/StreetCorridorStage.vue';
import MobileStoryStream from '@/modules/streetWalk/mobileStream/MobileStoryStream.vue';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useAppPreloader, useGlobalDialogEscape } from '@/layouts/useLayoutShell';

const HorizontalStreetStage = defineAsyncComponent(
  () => import('@/modules/streetWalk/horizontal/HorizontalStreetStage.vue'),
);
const StationInteractionModal = defineAsyncComponent(
  () => import('@/modules/miniGames/station/StationInteractionModal.vue'),
);
const HeritageSpotModal = defineAsyncComponent(
  () => import('@/modules/heritage/spotDetail/HeritageSpotModal.vue'),
);
const StreetCatModal = defineAsyncComponent(
  () => import('@/modules/streetCat/StreetCatModal.vue'),
);
const NavigationMenuOverlay = defineAsyncComponent(
  () => import('@/layouts/NavigationMenuOverlay.vue'),
);
const HeritageDirectoryDrawer = defineAsyncComponent(
  () => import('@/modules/heritage/directory/HeritageDirectoryDrawer.vue'),
);
const WalkingMapDrawer = defineAsyncComponent(
  () => import('@/modules/walkingMap/WalkingMapDrawer.vue'),
);
const PostcardStudioModal = defineAsyncComponent(
  () => import('@/modules/postcard/PostcardStudioModal.vue'),
);

const { state } = useWalkState();
const { isPreloaderVisible, dismissPreloader } = useAppPreloader();

useGlobalDialogEscape();
</script>

<template>
  <div class="relative min-h-screen bg-wall-base text-ink">
    <PreloaderScreen :is-visible="isPreloaderVisible" />
    <TopNavBar />

    <!-- 左側進場集章手札抽屜（桌機開場預設開啟；行動版點擊右下迷你清單可開啟） -->
    <StampChecklistDrawer />

    <!-- 桌機版老街漫步舞台：預設 2.5D 縱深紅磚騎樓（可一鍵切換橫向長卷） -->
    <StreetCorridorStage
      v-if="state.streetViewMode === 'corridor'"
      @scene-loaded="dismissPreloader"
    />
    <HorizontalStreetStage v-else @scene-loaded="dismissPreloader" />

    <!-- 行動版垂直繪本卡片流 -->
    <MobileStoryStream @scene-loaded="dismissPreloader" />

    <!-- 4 大互動站點特寫舞台、街角文化亮點卡與動畫店貓阿橘 -->
    <StationInteractionModal />
    <HeritageSpotModal />
    <StreetCatModal />

    <!-- 滿版淡水河藍懸掛吊牌《目錄》與 3 大子功能面板 -->
    <NavigationMenuOverlay />
    <HeritageDirectoryDrawer />
    <WalkingMapDrawer />
    <PostcardStudioModal />
  </div>
</template>
