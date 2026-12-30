<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import { ArrowRight, Stamp, X } from 'lucide-vue-next';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useStationModal } from './useStationModal';

const HerbalPackingGame = defineAsyncComponent(
  () => import('@/modules/miniGames/herbal/HerbalPackingGame.vue'),
);
const YonglePosterGame = defineAsyncComponent(
  () => import('@/modules/miniGames/poster/YonglePosterGame.vue'),
);
const TeaBrewingGame = defineAsyncComponent(
  () => import('@/modules/miniGames/tea/TeaBrewingGame.vue'),
);
const FortuneDrawGame = defineAsyncComponent(
  () => import('@/modules/miniGames/fortune/FortuneDrawGame.vue'),
);

const { state, isAllCompleted } = useWalkState();
const { copy } = useI18n();
const {
  activeStationMeta,
  isCurrentDone,
  handleHerbalCompleted,
  handlePosterCompleted,
  handleTeaCompleted,
  handleFortuneCompleted,
  handleLeave,
  handleGoPostcard,
} = useStationModal();
</script>

<template>
  <Transition name="card-pop">
    <div
      v-if="activeStationMeta"
      data-lenis-prevent
      class="fixed inset-0 z-[70] flex flex-col items-center justify-center p-4 sm:p-6 bg-[#1E1C1A]/50"
      role="dialog"
      aria-modal="true"
      :aria-label="activeStationMeta.storyTitle[state.locale]"
      @click.self="handleLeave"
    >
      <div
        data-lenis-prevent
        class="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-lg border-[3px] border-ink bg-wall-base shadow-paper-tag-lg"
      >
        <!-- 上半部：對應站點高質感插畫近景＋互動回饋疊層（4 站統一精巧標頭高度，讓互動舞台一屏完整呈現） -->
        <div
          class="relative w-full h-24 sm:h-28 overflow-hidden border-b-[2.5px] border-ink"
        >
          <img
            :src="activeStationMeta.sceneImage"
            :alt="activeStationMeta.storyTitle[state.locale]"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover object-center scale-105 transition-all duration-700"
            :class="activeStationMeta.id === 'lantern' && isCurrentDone ? 'brightness-95 sepia-[.18]' : ''"
          />
          <div
            v-if="activeStationMeta.id === 'lantern' && isCurrentDone"
            class="lantern-glow absolute inset-0 pointer-events-none"
            style="
              background: radial-gradient(circle at 26% 42%, rgba(244, 173, 66, 0.56) 0%, rgba(196, 86, 52, 0.22) 42%, transparent 72%);
            "
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/55 via-transparent to-transparent" />

          <div class="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
            <div>
              <span
                class="inline-block px-2.5 py-0.5 rounded bg-papertag border border-ink font-sans text-xs font-bold text-ink mb-1"
              >
                STATION {{ activeStationMeta.orderNumber }} · {{ activeStationMeta.storyEra }}
              </span>
              <h3 class="font-hand text-2xl sm:text-3xl font-bold text-[#FCFBF7] drop-shadow">
                {{ activeStationMeta.storyTitle[state.locale] }}
              </h3>
            </div>
            <span
              v-if="isCurrentDone"
              class="shrink-0 px-3 py-1 rounded border-2 border-[#FCFBF7] bg-brick text-[#FCFBF7] font-hand text-sm -rotate-3 shadow"
            >
              {{ activeStationMeta.stampLabel[state.locale] }} ✓
            </span>
          </div>
        </div>

        <!-- 中段：4 大站點專屬微互動區 -->
        <div class="p-5 sm:p-7 space-y-5 dadaocheng-wall-bg">
          <!-- ===== STATION 01: 百子櫃木桌散落藥材拖曳包藥小遊戲 ===== -->
          <div v-if="activeStationMeta.id === 'herbal'">
            <HerbalPackingGame
              :locale="state.locale"
              :is-initially-completed="isCurrentDone"
              @completed="handleHerbalCompleted"
            />
          </div>

          <!-- ===== STATION 02: 永樂座海報真實拖曳拼貼小遊戲 ===== -->
          <div v-else-if="activeStationMeta.id === 'poster'">
            <YonglePosterGame
              :locale="state.locale"
              :is-initially-completed="isCurrentDone"
              @completed="handlePosterCompleted"
            />
          </div>

          <!-- ===== STATION 03: 百年茶行白邊貼紙倒茶小遊戲 ===== -->
          <div v-else-if="activeStationMeta.id === 'tea'">
            <TeaBrewingGame
              :locale="state.locale"
              :is-initially-completed="isCurrentDone"
              @completed="handleTeaCompleted"
            />
          </div>

          <!-- ===== STATION 04: 台北霞海城隍廟搖籤筒求靈籤小遊戲 ===== -->
          <div v-else-if="activeStationMeta.id === 'lantern'">
            <FortuneDrawGame
              :locale="state.locale"
              :is-initially-completed="isCurrentDone"
              @completed="handleFortuneCompleted"
            />
          </div>

          <!-- 大稻埕地方誌・手札典故卡（雙欄書卷版式＋和紙膠帶＋朱紅商號印記） -->
          <article
            class="relative rounded-[8px] bg-[#FCF8EE] border border-[#8E7456]/45 shadow-[0_6px_18px_rgba(38,26,14,0.08)] overflow-hidden"
          >
            <!-- 右上角半透明和紙膠帶點綴 -->
            <div
              class="masking-tape pointer-events-none absolute -top-2 right-7 w-16 h-5 rotate-[10deg] opacity-80"
            />
            <!-- 左側磚紅細裝飾條 -->
            <div class="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-brick/80 via-ochre/65 to-brick/45" />

            <div class="p-4 sm:p-5 pl-5 sm:pl-6 flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
              <!-- 左欄：年代紀年＋朱紅印章名牌 -->
              <div
                class="flex sm:flex-col items-center sm:items-start justify-between w-full sm:w-36 shrink-0 gap-2 pb-3 sm:pb-0 sm:pr-4 border-b sm:border-b-0 sm:border-r border-dotted border-[#8E7456]/45"
              >
                <div>
                  <span class="block font-sans text-[10px] font-semibold tracking-[0.22em] text-brick/85 uppercase">
                    ARCHIVAL NOTE
                  </span>
                  <span class="block font-hand text-base font-bold tracking-[0.12em] text-[#3B2B1E] mt-0.5">
                    {{ `${copy.stationModal.entryPrefix}${activeStationMeta.orderNumber.replace('.', '')}` }}
                  </span>
                  <span class="block font-sans text-[11px] tracking-[0.14em] text-[#846D55] mt-1 tabular-nums">
                    {{ activeStationMeta.storyEra }}
                  </span>
                </div>

                <!-- 復古朱紅小方印 -->
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-[3px] border border-brick/75 bg-brick/[0.07] font-hand text-xs font-bold tracking-[0.16em] text-brick -rotate-2"
                >
                  {{ activeStationMeta.stampLabel[state.locale] }}
                </span>
              </div>

              <!-- 右欄：大稻埕書卷內文排版 -->
              <div class="flex-1 min-w-0">
                <p
                  class="font-editorial text-[14.5px] sm:text-[15.5px] leading-[1.95] tracking-[0.04em] text-[#2F251D] text-justify"
                >
                  {{ activeStationMeta.storyBody[state.locale] }}
                </p>
                <div class="mt-3 pt-2.5 border-t border-[#D8C9B2]/60 flex items-center justify-between text-[11px] text-[#8B745B]">
                  <span class="font-hand tracking-[0.14em]">
                    {{ copy.stationModal.chronicleFooter }}
                  </span>
                  <span class="font-sans tracking-[0.2em] uppercase opacity-80">1851 — TODAY</span>
                </div>
              </div>
            </div>
          </article>

          <!-- 全數完成：復古大稻埕郵票集章邀請券（虛線郵票框＋四枚完走小圓印＋立體火漆感按鈕） -->
          <div
            v-if="isAllCompleted"
            class="relative rounded-[10px] p-1.5 shadow-[0_6px_18px_rgba(68,38,20,0.12)] border border-[#B27E52]/65 overflow-hidden"
            style="background: linear-gradient(135deg, #FAF0DD 0%, #F2DFBF 55%, #EBD2AA 100%)"
          >
            <!-- 左／右復古車票半圓撕口 -->
            <span
              class="pointer-events-none absolute top-1/2 -left-2 -translate-y-1/2 w-4 h-4 rounded-full bg-wall-base border-r border-[#B27E52]/60"
            />
            <span
              class="pointer-events-none absolute top-1/2 -right-2 -translate-y-1/2 w-4 h-4 rounded-full bg-wall-base border-l border-[#B27E52]/60"
            />

            <div
              class="rounded-[7px] border border-dashed border-brick/45 px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div class="flex items-start gap-3.5 min-w-0">
                <!-- 左側集章完成圓形郵戳徽章 -->
                <div
                  class="hidden sm:flex w-12 h-12 rounded-full border-2 border-dashed border-brick/75 bg-[#FCF8EE]/80 flex-col items-center justify-center shrink-0 -rotate-6 text-brick shadow-inner"
                >
                  <Stamp class="w-4 h-4" />
                  <span class="font-sans text-[9px] font-bold tracking-[0.14em] leading-none mt-0.5">4 / 4</span>
                </div>

                <div class="space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      class="inline-flex items-center px-2 py-0.5 rounded-full bg-brick/15 text-brick font-sans text-[10px] font-bold tracking-[0.18em] uppercase"
                    >
                      {{ copy.stationModal.allStampedBadge }}
                    </span>
                    <span class="font-hand text-xs text-[#7A573B] tracking-[0.1em]">
                      {{ copy.stationModal.fourSealsRow }}
                    </span>
                  </div>
                  <p class="font-hand text-base sm:text-[17px] font-bold tracking-[0.05em] text-[#3A2316] leading-snug">
                    {{ copy.stationUi.allDoneBanner }}
                  </p>
                </div>
              </div>

              <button
                type="button"
                class="group shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-brick text-[#FCFBF7] border border-[#5B2214] shadow-[0_3px_0_#6B2919,0_6px_12px_rgba(92,34,20,0.22)] hover:bg-brick-dark hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                @click="handleGoPostcard"
              >
                <span class="font-hand text-sm sm:text-[15px] font-bold tracking-[0.1em] whitespace-nowrap">
                  {{ copy.stationUi.openPostcardCta }}
                </span>
                <ArrowRight class="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部大稻埕宣紙雙框返回鍵 -->
      <button
        type="button"
        class="paper-tag-card mt-4 px-7 py-2 font-hand text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer"
        @click="handleLeave"
      >
        <X class="w-3.5 h-3.5 opacity-70" />
        <span>{{ copy.leaveStation }}</span>
      </button>
    </div>
  </Transition>
</template>
