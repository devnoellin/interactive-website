<script setup lang="ts">
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';
import { EASTER_EGGS } from '@/core/data/heritageData';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useHeritageSpotAction } from './useHeritageSpotAction';
import { useHeritageSpotState } from './useHeritageSpotState';

const { state } = useWalkState();
const { copy } = useI18n();
const { activeIndex, photoZoomStyle } = useHeritageSpotState();
const { handleStep, handleClose } = useHeritageSpotAction();
</script>

<template>
  <Transition name="card-pop">
    <div
      v-if="state.activeEasterEgg"
      data-lenis-prevent
      class="fixed inset-0 z-[72] overflow-y-auto overscroll-contain flex flex-col items-center justify-center p-5 sm:p-6 bg-[#1E1C1A]/40 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      :aria-label="state.activeEasterEgg.title[state.locale]"
      @click.self="handleClose"
    >
      <!-- 疊紙採集手札卡（拿掉多層黑粗框套娃，改為自然微傾的雙層手賬明信片＋紙相角） -->
      <div class="relative w-full max-w-[440px] my-2">
        <!-- 底層微微傾斜探出的牛皮紙襯卡 -->
        <div
          class="pointer-events-none absolute inset-0 kraft-surface rounded-[3px] -rotate-[2.4deg] translate-y-1 shadow-[0_14px_30px_rgba(30,28,26,0.28)] border border-ink/35"
        />

        <!-- 斜角紙膠帶（左上與右下不對稱手作感） -->
        <span
          class="masking-tape pointer-events-none absolute -top-3.5 left-7 w-20 h-6 -rotate-[16deg] z-30"
        />
        <span
          class="masking-tape pointer-events-none absolute -bottom-3 right-8 w-16 h-5 -rotate-[12deg] z-30"
        />

        <!-- 上層主採集明信片（溫潤宣紙白，柔細邊框＋自然折角） -->
        <article
          class="relative z-20 rounded-[3px] bg-[#FCF9F1] border border-ink/60 shadow-[0_12px_28px_rgba(30,28,26,0.22)] overflow-hidden"
        >
          <!-- 右上角極簡關閉鈕 -->
          <button
            type="button"
            class="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-[#FCF9F1]/90 border border-ink/25 text-ink/75 hover:text-ink hover:bg-papertag transition-colors flex items-center justify-center"
            :aria-label="copy.closeLabel"
            @click="handleClose"
          >
            <X class="w-4 h-4" />
          </button>

          <!-- 頂部：真正特寫聚焦該彩蛋（貓咪／山牆／鐵花窗／老花磚）的相片裱框＋四個復古紙相角 -->
          <div class="p-4 sm:p-5 pb-0">
            <div class="relative p-1.5 bg-[#F2EBDC] border border-[#D8CEBC] rounded-[2px]">
              <!-- 四角牛皮紙相角（Photo Corners） -->
              <span
                class="pointer-events-none absolute top-0 left-0 w-4 h-4 bg-kraft-dark/80 z-20"
                style="clip-path: polygon(0 0, 100% 0, 0 100%)"
              />
              <span
                class="pointer-events-none absolute top-0 right-0 w-4 h-4 bg-kraft-dark/80 z-20"
                style="clip-path: polygon(0 0, 100% 0, 100% 100%)"
              />
              <span
                class="pointer-events-none absolute bottom-0 left-0 w-4 h-4 bg-kraft-dark/80 z-20"
                style="clip-path: polygon(0 0, 0 100%, 100% 100%)"
              />
              <span
                class="pointer-events-none absolute bottom-0 right-0 w-4 h-4 bg-kraft-dark/80 z-20"
                style="clip-path: polygon(100% 0, 100% 100%, 0 100%)"
              />

              <div class="relative aspect-[16/10] w-full overflow-hidden rounded-[1px] bg-wall-base">
                <img
                  :src="state.activeEasterEgg.sceneImage"
                  :alt="state.activeEasterEgg.title[state.locale]"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover transition-transform duration-500 ease-out"
                  :style="photoZoomStyle"
                />
                <!-- 柔和復古暖色邊緣暈影 -->
                <div
                  class="pointer-events-none absolute inset-0"
                  style="box-shadow: inset 0 0 24px rgba(62, 44, 24, 0.16)"
                />
              </div>
            </div>
          </div>

          <!-- 內文區：紅泥採集印章＋手札筆記本點狀底線排版 -->
          <div class="px-5 sm:px-6 pt-4 pb-5 space-y-3">
            <!-- 編號紅章與年代 -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span
                  class="inline-flex items-center px-2 py-0.5 border border-brick/80 text-brick font-hand text-[11px] font-bold tracking-wider -rotate-1 bg-brick/[0.05]"
                >
                  {{ copy.easterEggBadge }} · {{ state.activeEasterEgg.collectNo }}
                </span>
              </div>
              <span class="font-editorial italic text-xs text-ink-soft tracking-wide">
                {{ state.activeEasterEgg.era }}
              </span>
            </div>

            <!-- 標題與紅磚引言條 -->
            <div class="space-y-1.5">
              <h3 class="font-hand text-2xl sm:text-[26px] font-bold text-ink leading-snug">
                {{ state.activeEasterEgg.title[state.locale] }}
              </h3>
              <p class="pl-2.5 border-l-2 border-brick/70 font-hand text-sm text-brick leading-snug">
                {{ state.activeEasterEgg.summary[state.locale] }}
              </p>
            </div>

            <!-- 筆記本柔淡橫線故事區 -->
            <div
              class="pt-2.5 border-t border-dashed border-ink/20 font-editorial text-sm leading-[1.85] text-ink/85"
              style="
                background-image: repeating-linear-gradient(
                  to bottom,
                  transparent 0px,
                  transparent 25px,
                  rgba(120, 102, 82, 0.12) 25px,
                  rgba(120, 102, 82, 0.12) 26px
                );
              "
            >
              {{ state.activeEasterEgg.detail[state.locale] }}
            </div>

            <!-- 底部翻頁控制列（可連續翻閱 5 張大稻埕彩蛋採集卡） -->
            <div class="pt-3 flex items-center justify-between border-t border-ink/10">
              <span class="font-sans text-xs text-ink-soft tabular-nums">
                {{ activeIndex + 1 }} / {{ EASTER_EGGS.length }}
              </span>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded border border-ink/30 bg-[#F6EFE0] hover:bg-papertag text-ink font-hand text-xs font-bold inline-flex items-center gap-0.5 transition-colors"
                  @click="handleStep(-1)"
                >
                  <ChevronLeft class="w-3.5 h-3.5" />
                  <span>{{ copy.prevLabel }}</span>
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded border border-ink/30 bg-[#F6EFE0] hover:bg-papertag text-ink font-hand text-xs font-bold inline-flex items-center gap-0.5 transition-colors"
                  @click="handleStep(1)"
                >
                  <span>{{ copy.nextLabel }}</span>
                  <ChevronRight class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- 底部大稻埕宣紙雙框返回鍵 -->
      <button
        type="button"
        class="paper-tag-card mt-5 px-7 py-2 font-hand text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer"
        @click="handleClose"
      >
        <X class="w-3.5 h-3.5 opacity-70" />
        <span>{{ copy.leaveStation }}</span>
      </button>
    </div>
  </Transition>
</template>
