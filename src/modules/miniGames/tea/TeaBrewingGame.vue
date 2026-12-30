<script setup lang="ts">
import { computed, ref } from 'vue';
import { Hand, RotateCcw, Sparkles } from 'lucide-vue-next';
import { MESSAGES } from '@/core/i18n/messages';
import type { Locale } from '@/core/data/types';
import { useTeaBrewingGame } from './useTeaBrewingGame';

const props = defineProps<{
  locale: Locale;
  isInitiallyCompleted: boolean;
}>();

const emit = defineEmits<{
  completed: [];
}>();

const canvasHostRef = ref<HTMLElement | null>(null);
const teaCopy = computed(() => MESSAGES[props.locale].teaGame);

const {
  selectedTea,
  activeBadgeTea,
  isPouring,
  fillPercent,
  isCupFull,
  canPourTea,
  selectedTinLeftPct,
  stepHint,
  handleResetTea,
} = useTeaBrewingGame({
  canvasHostRef,
  getLocale: () => props.locale,
  getIsInitiallyCompleted: () => props.isInitiallyCompleted,
  onCompleted: () => emit('completed'),
});
</script>

<template>
  <div class="space-y-3">
    <!-- 頂部步驟引導與換茶按鈕 -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 font-hand text-base sm:text-lg font-bold text-ink">
        <Sparkles v-if="isCupFull" class="w-4 h-4 text-brick shrink-0" />
        <Hand v-else class="w-4 h-4 text-brick shrink-0" />
        <span :class="isCupFull ? 'text-tea' : 'text-ink'">{{ stepHint }}</span>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-papertag border-2 border-ink font-hand text-xs sm:text-sm font-bold text-ink shadow-[2px_2px_0_rgba(30,28,26,0.2)] hover:bg-papertag-hover transition-colors"
        @click="handleResetTea"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>{{ teaCopy.resetBtn }}</span>
      </button>
    </div>

    <!-- PixiJS 8 WebGL 16:9 百年茶行互動舞台（獨立高解析無白邊茶具＋三層白瓷杯真液體遮罩＋柔霧熱氣粒子） -->
    <div
      class="relative w-full aspect-[16/9] rounded-md border-[2.5px] border-ink overflow-hidden select-none bg-wall-base shadow-[3px_4px_0_rgba(30,28,26,0.14)]"
    >
      <img
        src="/art/tea-table-stage.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        class="pointer-events-none absolute inset-0 w-full h-full object-cover"
        draggable="false"
      />
      <div ref="canvasHostRef" class="relative z-10 w-full h-full" />

      <!-- 左上角當前焦點茶名標籤（不擋茶罐本身） -->
      <Transition name="fade">
        <div
          v-if="activeBadgeTea"
          class="pointer-events-none absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-[#FCFBF7]/95 border border-ink/45 font-hand text-xs font-bold text-ink shadow-sm"
        >
          {{ activeBadgeTea.name[locale] }} · {{ activeBadgeTea.aromaNotes[locale] }}
        </div>
      </Transition>

      <!-- 步驟 1：尚未選茶罐時，以手作米黃對話便籤＋無縫尖尾指向三款茶罐（取代生硬線條箭頭） -->
      <Transition name="fade">
        <div
          v-if="!selectedTea && !isCupFull"
          class="pointer-events-none absolute left-[27.3%] -translate-x-1/2 top-[34%] z-20 flex flex-col items-center"
        >
          <div class="animate-bounce">
            <div
              class="relative px-4 py-1.5 rounded-full bg-[#FCF6E8] border-2 border-ink shadow-[2px_3px_0_rgba(30,28,26,0.22)]"
            >
              <span class="font-hand text-xs sm:text-sm font-bold text-ink whitespace-nowrap">
                {{ teaCopy.pickTinBubble }}
              </span>
              <svg
                viewBox="0 0 22 13"
                class="absolute -bottom-[11px] left-1/2 -translate-x-1/2 w-[22px] h-[13px] overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 3 0 Q 9 6, 11 11 Q 13 6, 19 0"
                  fill="#FCF6E8"
                  stroke="#1E1C1A"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <rect x="2" y="-3" width="18" height="4.5" fill="#FCF6E8" />
              </svg>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 已選中茶罐的復古朱紅小圓點名籤（無縫尖尾直指茶蓋，取代醜線箭頭） -->
      <Transition name="fade">
        <div
          v-if="selectedTea && !isCupFull"
          class="pointer-events-none absolute -translate-x-1/2 top-[43%] z-20 transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :style="{ left: selectedTinLeftPct }"
        >
          <div
            class="relative px-2.5 py-0.5 rounded-full bg-brick text-[#FCF8EE] border-[1.8px] border-[#3B1E14] shadow-[1.5px_2px_0_rgba(30,24,18,0.26)]"
          >
            <span class="font-hand text-[11px] font-bold tracking-[0.12em] whitespace-nowrap">
              {{ teaCopy.pickedTag }}
            </span>
            <svg
              viewBox="0 0 16 10"
              class="absolute -bottom-[8px] left-1/2 -translate-x-1/2 w-4 h-2.5 overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M 2 0 L 8 8.5 L 14 0"
                fill="#B85D43"
                stroke="#3B1E14"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
              <rect x="2" y="-2.5" width="12" height="3.5" fill="#B85D43" />
            </svg>
          </div>
        </div>
      </Transition>

      <!-- 步驟 2：右側按住紫砂壺倒茶手作尖尾對話氣泡 -->
      <Transition name="fade">
        <div
          v-if="canPourTea"
          class="pointer-events-none absolute right-[15%] top-[38%] z-20 flex flex-col items-center"
        >
          <div class="animate-bounce">
            <div
              class="relative px-4 py-1.5 rounded-full bg-[#FCF6E8] border-2 border-ink shadow-[2px_3px_0_rgba(30,28,26,0.22)]"
            >
              <span class="font-hand text-xs sm:text-sm font-bold text-ink whitespace-nowrap">
                {{ teaCopy.holdTeapotBubble }}
              </span>
              <svg
                viewBox="0 0 22 13"
                class="absolute -bottom-[11px] left-1/2 -translate-x-1/2 w-[22px] h-[13px] overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 3 0 Q 9 6, 11 11 Q 13 6, 19 0"
                  fill="#FCF6E8"
                  stroke="#1E1C1A"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <rect x="2" y="-3" width="18" height="4.5" fill="#FCF6E8" />
              </svg>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 右上角注茶進度／完成紅泥小印章 -->
      <Transition name="fade">
        <div
          v-if="isCupFull && selectedTea"
          class="pointer-events-none absolute top-3.5 right-3.5 z-20 px-3 py-1.5 rounded border-2 border-brick bg-[#FCFBF7]/95 text-brick font-hand text-xs sm:text-sm font-bold -rotate-2 shadow-[2px_3px_0_rgba(30,28,26,0.18)]"
        >
          {{ teaCopy.brewedSealPrefix }}{{ selectedTea.name[locale] }}
        </div>
        <div
          v-else-if="isPouring || fillPercent > 0"
          class="pointer-events-none absolute top-3.5 right-3.5 z-20 flex items-center gap-2 px-3 py-1 rounded-full border-2 border-ink/70 bg-[#FCFBF7] shadow-sm"
        >
          <span class="w-14 h-1.5 rounded-full bg-ink/15 overflow-hidden">
            <span
              class="block h-full rounded-full transition-[width] duration-75"
              :style="{
                width: `${fillPercent}%`,
                backgroundColor: selectedTea?.liquorColor ?? '#B85D43',
              }"
            />
          </span>
          <span class="font-hand text-xs font-bold text-ink tabular-nums">
            {{ Math.round(fillPercent) }}%
          </span>
        </div>
      </Transition>
    </div>

    <!-- 百年老茶行復古品茶札記卡（雙線印框＋茶韻印章＋歷史註記） -->
    <div
      v-if="selectedTea"
      class="relative rounded-[6px] bg-[#FAF4E8] border border-[#8E7354]/45 p-1.5 shadow-[0_2px_10px_rgba(46,32,18,0.06)]"
    >
      <div
        class="rounded-[4px] border border-dashed border-[#A68966]/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div class="flex items-center gap-3 shrink-0">
          <span
            class="inline-flex items-center justify-center px-1.5 py-1 rounded-[3px] border border-tea/75 bg-tea/10 font-hand text-[11px] font-bold tracking-[0.18em] text-tea"
          >
            {{ teaCopy.notesBadge }}
          </span>
          <div class="flex flex-col">
            <span class="font-hand text-sm sm:text-base font-bold tracking-[0.08em] text-tea">
              {{ selectedTea.name[locale] }}
            </span>
            <span class="font-editorial text-xs tracking-[0.05em] text-[#6B5642] mt-0.5">
              {{ selectedTea.aromaNotes[locale] }}
            </span>
          </div>
        </div>
        <p
          class="font-editorial text-xs sm:text-[13px] leading-relaxed text-[#5E4C3B] sm:pl-4 sm:border-l sm:border-dotted sm:border-[#8E7354]/45 sm:max-w-[54%]"
        >
          {{ selectedTea.historySnippet[locale] }}
        </p>
      </div>
    </div>
  </div>
</template>
