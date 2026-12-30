<script setup lang="ts">
import { onMounted } from 'vue';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  TrainFront,
  Clock,
  MapPin,
} from 'lucide-vue-next';
import { MAP_LANDMARKS } from '@/core/data/heritageData';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import {
  getLandmarkButtonClass,
  getLandmarkStickerClass,
  getLandmarkStickerFilter,
  preloadLandmarkImages,
  useWalkingMapAction,
} from './useWalkingMapAction';
import { useWalkingMapState } from './useWalkingMapState';

const { state } = useWalkState();
const { copy } = useI18n();
const {
  selectedLandmarkId,
  hoveredLandmarkId,
  isCloseupOpen,
  activeLandmark,
  mapParallaxStyle,
  closeupPortalStyle,
  closeupImageStyle,
} = useWalkingMapState();
const {
  enterBuildingCloseup,
  returnToMap,
  stepLandmark,
  hoverLandmark,
  clearHoveredLandmark,
  jumpToActiveLandmarkOnStreet,
  backToStreetFromMap,
} = useWalkingMapAction();

onMounted(() => {
  preloadLandmarkImages();
});
</script>

<template>
  <Transition name="sheet-rise">
    <div
      v-if="state.activePanel === 'map'"
      data-lenis-prevent
      class="fixed inset-0 z-[58] dadaocheng-wall-bg overflow-y-auto overscroll-contain pt-20 sm:pt-24 pb-16 px-4 sm:px-8"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.map.ariaLabel"
    >
      <div class="paper-grain-overlay fixed inset-0" />

      <div class="relative z-10 max-w-7xl mx-auto space-y-6">
        <!-- 頂部回長卷按鈕與手寫標題 -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="space-y-1.5">
            <button
              type="button"
              class="paper-tag-card inline-flex items-center gap-1.5 px-3.5 py-1.5 font-hand text-sm font-bold text-ink mb-2"
              @click="backToStreetFromMap"
            >
              <ArrowLeft class="w-4 h-4" />
              <span>{{ copy.backToStreet }}</span>
            </button>
            <h1 class="font-hand text-3xl sm:text-4xl font-bold text-ink">
              {{ copy.map.title }}
            </h1>
            <p class="font-hand text-base text-ink-muted">
              {{ copy.map.interactiveHint }}
            </p>
          </div>

          <div class="flex flex-wrap gap-2.5 text-xs font-hand">
            <span class="px-3 py-1.5 rounded bg-papertag border-2 border-ink shadow-[2px_2px_0_rgba(30,28,26,0.18)] inline-flex items-center gap-1.5 text-ink">
              <TrainFront class="w-3.5 h-3.5 text-brick shrink-0" />
              <span>{{ copy.map.mrtChip }}</span>
            </span>
            <span class="px-3 py-1.5 rounded bg-[#FCFBF7] border-2 border-ink shadow-[2px_2px_0_rgba(30,28,26,0.18)] inline-flex items-center gap-1.5 text-ink">
              <Clock class="w-3.5 h-3.5 text-tea shrink-0" />
              <span>{{ copy.map.timeChip }}</span>
            </span>
          </div>
        </div>

        <!-- 主雙欄：左側 16:9 互動地圖與原點視窗轉場 × 右側手寫介紹卡 -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div class="xl:col-span-8 space-y-4">
            <div class="relative kraft-surface p-3 sm:p-4 rounded-md border-[2.5px] border-ink shadow-paper-tag-lg">
              <span class="masking-tape pointer-events-none absolute -top-2.5 left-6 w-16 h-5 -rotate-6 z-20" />
              <span class="masking-tape pointer-events-none absolute -top-2.5 right-6 w-16 h-5 rotate-6 z-20" />

              <!-- 16:9 雙層無縫視差＋圓形原點綻放舞台 -->
              <div class="relative w-full aspect-[16/9] rounded border-2 border-ink overflow-hidden bg-wall-base select-none">
                <!-- 底層：純淨手繪俯瞰地圖＋7 棟獨立白邊貼紙建築 -->
                <div class="relative w-full h-full will-change-transform" :style="mapParallaxStyle">
                  <img
                    src="/art/map-dadaocheng.webp"
                    :alt="copy.map.mapImageAlt"
                    loading="lazy"
                    decoding="async"
                    class="w-full h-full object-cover block pointer-events-none"
                    draggable="false"
                  />

                  <button
                    v-for="spot in MAP_LANDMARKS"
                    :key="spot.id"
                    type="button"
                    class="absolute group rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    :class="getLandmarkButtonClass(spot.id)"
                    :style="{
                      left: `${spot.boxLeftPct}%`,
                      top: `${spot.boxTopPct}%`,
                      width: `${spot.boxWidthPct}%`,
                      height: `${spot.boxHeightPct}%`,
                    }"
                    :aria-label="spot.name[state.locale]"
                    @click="enterBuildingCloseup(spot.id)"
                    @mouseenter="hoverLandmark(spot.id, true)"
                    @mouseleave="clearHoveredLandmark"
                  >
                    <img
                      :src="spot.stickerImage"
                      :alt="spot.name[state.locale]"
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-contain block pointer-events-none transition-all duration-300"
                      :class="getLandmarkStickerClass(spot.id)"
                      :style="{ filter: getLandmarkStickerFilter(spot.id) }"
                      draggable="false"
                    />

                    <span
                      class="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#FCFBF7]/95 border border-ink/30 font-hand text-xs font-bold text-ink shadow-[0_3px_8px_rgba(30,28,26,0.18)] transition-all duration-200"
                      :class="
                        hoveredLandmarkId === spot.id
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-1'
                      "
                    >
                      {{ spot.name[state.locale] }}
                    </span>
                  </button>
                </div>

                <!-- 上層：始終常駐、從所點建築座標原點平滑綻放／收束的 100% 清晰屋內特寫（零白閃、零斷層、零糊感） -->
                <div
                  class="absolute inset-0 z-30 will-change-[clip-path]"
                  :class="isCloseupOpen ? 'pointer-events-auto' : 'pointer-events-none'"
                  :style="closeupPortalStyle"
                >
                  <img
                    :src="activeLandmark.image"
                    :alt="activeLandmark.name[state.locale]"
                    loading="lazy"
                    decoding="async"
                    class="w-full h-full object-cover block will-change-transform"
                    :style="closeupImageStyle"
                    draggable="false"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/60 via-transparent to-[#1E1C1A]/10 pointer-events-none" />

                  <!-- 回地圖按鈕（隨圓形視窗展開後自然浮現） -->
                  <button
                    type="button"
                    class="paper-tag-card absolute top-3.5 left-3.5 z-40 inline-flex items-center gap-1.5 px-3.5 py-1.5 font-hand text-sm font-bold text-ink transition-all duration-300"
                    :class="isCloseupOpen ? 'opacity-100 translate-y-0 delay-200' : 'opacity-0 -translate-y-2'"
                    @click="returnToMap"
                  >
                    <ArrowLeft class="w-4 h-4 text-brick" />
                    <span>{{ copy.map.backToMap }}</span>
                  </button>

                  <!-- 特寫左下角手寫地標牌 -->
                  <div
                    class="absolute bottom-4 left-4 right-4 pointer-events-none transition-all duration-400"
                    :class="isCloseupOpen ? 'opacity-100 translate-y-0 delay-200' : 'opacity-0 translate-y-3'"
                  >
                    <span class="inline-block px-2.5 py-0.5 rounded bg-papertag border border-ink font-hand text-xs font-bold text-brick mb-1">
                      {{ activeLandmark.order }} · {{ activeLandmark.era }}
                    </span>
                    <h3 class="font-hand text-2xl sm:text-3xl font-bold text-[#FCFBF7] drop-shadow">
                      {{ activeLandmark.name[state.locale] }}
                    </h3>
                    <p class="font-hand text-xs sm:text-sm text-[#F7ECDA] drop-shadow mt-0.5">
                      {{ activeLandmark.summary[state.locale] }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 地圖下方 7 站快速點選條 -->
            <div class="flex flex-wrap items-center gap-2">
              <button
                v-for="spot in MAP_LANDMARKS"
                :key="spot.id"
                type="button"
                class="px-3 py-1.5 rounded border-2 font-hand text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5"
                :class="
                  selectedLandmarkId === spot.id
                    ? 'bg-brick text-[#FCFBF7] border-ink shadow-[2px_2px_0_rgba(30,28,26,0.22)]'
                    : 'bg-[#FCFBF7] text-ink border-ink/50 hover:border-ink hover:bg-papertag/60'
                "
                @click="enterBuildingCloseup(spot.id)"
                @mouseenter="hoverLandmark(spot.id, !isCloseupOpen)"
                @mouseleave="clearHoveredLandmark"
              >
                <span class="font-sans text-[11px] opacity-80 tabular-nums">{{ spot.order }}</span>
                <span>{{ spot.name[state.locale] }}</span>
              </button>
            </div>
          </div>

          <!-- 右側（4 欄）：被點擊建築物的折角手寫介紹卡 -->
          <aside class="xl:col-span-4 relative">
            <div class="masking-tape pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 -rotate-2 z-20" />
            <div class="dog-ear-sheet p-5 sm:p-6 space-y-4">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded bg-papertag border border-ink font-hand text-xs font-bold text-brick">
                  STOP {{ activeLandmark.order }} · {{ activeLandmark.categoryTag[state.locale] }}
                </span>
                <span class="font-sans text-xs text-ink-soft font-medium">
                  {{ activeLandmark.era }}
                </span>
              </div>

              <div class="aspect-[4/3] w-full rounded border-2 border-ink overflow-hidden bg-wall-base">
                <img
                  :src="activeLandmark.image"
                  :alt="activeLandmark.name[state.locale]"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover"
                />
              </div>

              <div class="space-y-2">
                <h2 class="font-hand text-2xl font-bold text-ink leading-snug">
                  {{ activeLandmark.name[state.locale] }}
                </h2>
                <p class="font-hand text-sm font-bold text-tea flex items-center gap-1.5">
                  <Compass class="w-4 h-4 shrink-0" />
                  <span>{{ activeLandmark.walkMinutes[state.locale] }}</span>
                </p>
                <p class="font-editorial text-sm leading-relaxed text-ink/90 pt-1">
                  {{ activeLandmark.story[state.locale] }}
                </p>
              </div>

              <div class="p-3 rounded bg-papertag/85 border border-ink/70 flex items-start gap-2">
                <MapPin class="w-4 h-4 text-brick shrink-0 mt-0.5" />
                <p class="font-hand text-xs sm:text-sm text-ink leading-relaxed">
                  {{ activeLandmark.tip[state.locale] }}
                </p>
              </div>

              <div class="pt-2 border-t-2 border-dotted border-ink/25 flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="paper-tag-card p-2 text-ink"
                    :aria-label="copy.map.prevBuildingAria"
                    @click="stepLandmark(-1)"
                  >
                    <ChevronLeft class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    class="paper-tag-card p-2 text-ink"
                    :aria-label="copy.map.nextBuildingAria"
                    @click="stepLandmark(1)"
                  >
                    <ChevronRight class="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  class="paper-tag-card px-4 py-1.5 font-hand text-sm font-bold text-ink"
                  @click="jumpToActiveLandmarkOnStreet"
                >
                  {{ copy.map.visitOnStreet }}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </Transition>
</template>
