<script setup lang="ts">
import { ref } from 'vue';
import { Check, Compass, GalleryHorizontal, MoonStar, Sun } from 'lucide-vue-next';
import { STATIONS } from '@/core/data/stationsData';
import { STREET_3D_PROPS } from '@/core/data/corridorLayout';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { INTERACTIVE_CORRIDOR_BUILDINGS, useCorridorCamera } from './useCorridorCamera';
import { useStreetWalkActions } from '../useStreetWalkActions';

const emit = defineEmits<{
  sceneLoaded: [];
}>();

const { state, isAllCompleted } = useWalkState();
const { isStationCompleted } = useWalkAction();
const { copy } = useI18n();
const { pierCtaLabel, handleSwitchToPanorama, handleToggleDusk } = useStreetWalkActions();

const scrollOuterRef = ref<HTMLElement | null>(null);
const canvasHostRef = ref<HTMLElement | null>(null);
const progressFillRef = ref<HTMLElement | null>(null);
const hintBannerRef = ref<HTMLElement | null>(null);
const endwallLabelRef = ref<HTMLElement | null>(null);

const {
  isOverlayOpen,
  setBuildingLabelRef,
  setPropTooltipRef,
  handleClickBuilding,
  handleClickEndwall,
  handleJumpToStation,
  handleJumpToPier,
  setExternalHover,
} = useCorridorCamera({
  scrollOuterRef,
  canvasHostRef,
  progressFillRef,
  hintBannerRef,
  endwallLabelRef,
  onSceneLoaded: () => emit('sceneLoaded'),
});
</script>

<template>
  <!-- 桌機版 2.5D 戶外迪化街老建築漫步舞台（單一 PixiJS 8 WebGL 引擎，捲動與進退店零切塊閃爍） -->
  <div ref="scrollOuterRef" class="hidden md:block relative w-full h-[660vh]">
    <div class="sticky top-0 h-screen w-full overflow-hidden select-none bg-[#F4EFE2]">
      <!-- 1. 單一 PixiJS 8 WebGL 2.5D 老街畫布（天空、遠山、老城剪影、石板路、8 棟紅磚街屋、燈籠串、5 街角小物與 PIER 5） -->
      <div ref="canvasHostRef" class="absolute inset-0 w-full h-full z-[2]" />

      <!-- 2. 輕量化店門立牌與懸停字卡層（僅極小文字膠囊，零巨型縮放圖片與 CSS 濾鏡） -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden z-[6]">
        <button
          v-for="bldg in INTERACTIVE_CORRIDOR_BUILDINGS"
          :key="bldg.id"
          :ref="(el) => setBuildingLabelRef(bldg.id, el)"
          type="button"
          class="street-sign-pill absolute top-0 left-0 flex flex-col items-center gap-1 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick"
          style="visibility: hidden; opacity: 0"
          :aria-label="bldg.title ? bldg.title[state.locale] : undefined"
          @mouseenter="setExternalHover(bldg.id)"
          @mouseleave="setExternalHover(null)"
          @click="handleClickBuilding(bldg)"
        >
          <span
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCFBF7]/95 border-2 border-[#2A2018] shadow-[3px_3px_0_rgba(30,24,18,0.28)] whitespace-nowrap transition-transform duration-200"
          >
            <span class="font-sans text-[11px] font-bold text-brick tracking-wider">
              NO.{{ bldg.orderCode }}
            </span>
            <span class="font-hand text-base font-bold text-ink">
              {{ bldg.title ? bldg.title[state.locale] : '' }}
            </span>
            <span
              v-if="bldg.stationId && isStationCompleted(bldg.stationId)"
              class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-brick text-[#FCFBF7]"
            >
              <Check class="w-2.5 h-2.5 stroke-[3]" />
            </span>
          </span>
          <span
            class="street-sign-cta px-3 py-0.5 rounded-full bg-brick text-[#FCFBF7] font-hand text-xs font-bold shadow whitespace-nowrap transition-all duration-200"
          >
            {{ bldg.ctaLabel ? bldg.ctaLabel[state.locale] : '' }}
          </span>
        </button>

        <!-- 騎樓小物件懸停氣泡提示（純裝飾盆栽僅微光搖曳不跳字） -->
        <div
          v-for="prop in STREET_3D_PROPS"
          :key="prop.id"
          :ref="(el) => setPropTooltipRef(prop.id, el)"
          class="pointer-events-none absolute top-0 left-0 whitespace-nowrap px-3 py-1 rounded-full bg-[#FCFBF7]/95 border border-ink/55 font-hand text-xs font-bold text-ink shadow-sm"
          :class="prop.actionKind === 'none' ? 'hidden' : ''"
          style="visibility: hidden; opacity: 0"
        >
          {{ prop.tooltip[state.locale] }}
        </div>

        <!-- 街道盡頭 PIER 5 門檻宣紙名牌（收於拱門最下方石階，不遮擋淡水河夕陽與帆船） -->
        <button
          ref="endwallLabelRef"
          type="button"
          class="street-sign-pill absolute top-0 left-0 flex flex-col items-center gap-1 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick"
          style="visibility: hidden; opacity: 0"
          :aria-label="copy.pierTagTitle"
          @mouseenter="setExternalHover('pier5-endwall')"
          @mouseleave="setExternalHover(null)"
          @click="handleClickEndwall"
        >
          <span
            class="inline-flex items-center gap-2 px-4 py-1.5 rounded-[4px] bg-[#FCF8EE]/95 border-[1.5px] border-[#3C2D20]/85 shadow-[0_8px_18px_-6px_rgba(36,24,14,0.32),2px_3px_0_rgba(58,43,31,0.18)] whitespace-nowrap transition-transform duration-200"
          >
            <span
              class="inline-flex items-center justify-center w-[19px] h-[19px] rounded-[2px] border border-[#A9422E] bg-[#A9422E] text-[#FCF8EE] text-[11px] font-hand font-bold leading-none shrink-0"
            >
              {{ copy.wharfSeal }}
            </span>
            <span class="font-hand text-[17px] font-bold text-[#2B1F16] tracking-[0.02em]">
              {{ copy.pierTagTitle }}
            </span>
          </span>
          <span
            class="street-sign-cta px-3 py-0.5 rounded-full bg-brick text-[#FCFBF7] font-hand text-xs font-bold shadow whitespace-nowrap transition-all duration-200"
          >
            {{ pierCtaLabel }}
          </span>
        </button>
      </div>

      <!-- 初始漫步引導膠囊 -->
      <div
        v-if="!state.isChecklistOpen && !isOverlayOpen"
        ref="hintBannerRef"
        class="pointer-events-none fixed bottom-20 left-1/2 -translate-x-1/2 z-[40] flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FCFBF7]/95 border border-ink/30 shadow-sm transition-opacity duration-300"
      >
        <Compass class="w-3.5 h-3.5 text-brick" />
        <span class="font-hand text-sm text-ink">
          {{ copy.streetWalk.corridorHint }}
        </span>
      </div>

      <!-- 底部控制膠囊 -->
      <div
        class="fixed bottom-5 -translate-x-1/2 z-[45] flex items-center gap-2.5 transition-all duration-300"
        :class="[
          state.isChecklistOpen ? 'left-[72%]' : 'left-1/2',
          isOverlayOpen ? 'opacity-0 pointer-events-none' : 'opacity-100',
        ]"
      >
        <div
          class="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#FCFBF7]/95 border border-ink/30 shadow-sm"
        >
          <div class="w-32 h-1.5 rounded-full bg-ink/15 overflow-hidden">
            <div ref="progressFillRef" class="h-full bg-ink/75 rounded-full" style="width: 5%" />
          </div>
          <div class="flex items-center gap-1.5" :aria-label="copy.streetWalk.stationJumpAria">
            <button
              v-for="station in STATIONS"
              :key="station.id"
              type="button"
              class="w-2.5 h-2.5 rounded-full border border-ink/60 transition-transform hover:scale-125 cursor-pointer"
              :class="isStationCompleted(station.id) ? 'bg-brick border-brick' : 'bg-transparent hover:bg-ochre/40'"
              :title="station.checklistTitle[state.locale]"
              @click="handleJumpToStation(station.id)"
            />
            <button
              type="button"
              class="w-2.5 h-2.5 rounded-full border border-brick/80 transition-transform hover:scale-125 cursor-pointer"
              :class="isAllCompleted ? 'bg-brick border-brick' : 'bg-brick/20 hover:bg-brick/50'"
              :title="copy.pierTagTitle"
              :aria-label="copy.pierTagTitle"
              @click="handleJumpToPier"
            />
          </div>
        </div>

        <button
          type="button"
          class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-papertag/95 border border-ink/65 text-xs font-hand text-ink shadow-[2px_2px_0_rgba(30,28,26,0.16)] hover:bg-papertag-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
          @click="handleToggleDusk"
        >
          <MoonStar v-if="state.isSunsetMode" class="w-3.5 h-3.5 text-brick shrink-0" />
          <Sun v-else class="w-3.5 h-3.5 text-ochre shrink-0" />
          <span>{{ state.isSunsetMode ? copy.sunsetModeOn : copy.sunsetModeOff }}</span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCFBF7]/95 border border-ink/65 text-xs font-hand text-ink shadow-[2px_2px_0_rgba(30,28,26,0.16)] hover:bg-papertag transition-colors cursor-pointer whitespace-nowrap shrink-0"
          @click="handleSwitchToPanorama"
        >
          <GalleryHorizontal class="w-3.5 h-3.5 text-brick shrink-0" />
          <span>{{ copy.streetWalk.switchToPanorama }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.street-sign-pill .street-sign-cta {
  opacity: 0;
  transform: translateY(4px);
}
.street-sign-pill[data-hovered='true'] .street-sign-cta,
.street-sign-pill:hover .street-sign-cta {
  opacity: 1;
  transform: translateY(0);
}
.street-sign-pill[data-hovered='true'] > span:first-child,
.street-sign-pill:hover > span:first-child {
  transform: translateY(-4px);
}
</style>
