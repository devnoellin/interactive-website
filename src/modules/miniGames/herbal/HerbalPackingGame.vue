<script setup lang="ts">
import { computed, ref } from 'vue';
import { Hand, PackageCheck, RotateCcw, Sparkles } from 'lucide-vue-next';
import { MESSAGES } from '@/core/i18n/messages';
import type { Locale } from '@/core/data/types';
import { REQUIRED_HERB_COUNT, useHerbalGame } from './useHerbalGame';

const props = defineProps<{
  locale: Locale;
  isInitiallyCompleted: boolean;
}>();

const emit = defineEmits<{
  completed: [];
}>();

const canvasHostRef = ref<HTMLElement | null>(null);
const herbalCopy = computed(() => MESSAGES[props.locale].herbalGame);

const {
  placedHerbIds,
  placedHerbs,
  hoveredHerb,
  isPacked,
  canWrapNow,
  stepHint,
  blendSummary,
  handleWrapPaper,
  handleResetHerbs,
} = useHerbalGame({
  canvasHostRef,
  getLocale: () => props.locale,
  isInitiallyCompleted: props.isInitiallyCompleted,
  onCompleted: () => emit('completed'),
});
</script>

<template>
  <div class="space-y-3">
    <!-- 頂部步驟引導＋重新抓藥按鈕 -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 font-hand text-base sm:text-lg font-bold text-ink">
        <Sparkles v-if="isPacked" class="w-4 h-4 text-brick shrink-0" />
        <Hand v-else class="w-4 h-4 text-brick shrink-0" />
        <span :class="isPacked ? 'text-brick' : 'text-ink'">{{ stepHint }}</span>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-papertag border-2 border-ink font-hand text-xs sm:text-sm font-bold text-ink shadow-[2px_2px_0_rgba(30,28,26,0.2)] hover:bg-papertag-hover transition-colors"
        @click="handleResetHerbs"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>{{ herbalCopy.repackBtn }}</span>
      </button>
    </div>

    <!-- PixiJS 8 WebGL 16:9 百年中藥行抓藥木桌互動舞台（無白邊自然落桌＋物理拖曳＋牛皮紙折包） -->
    <div
      class="relative w-full aspect-[16/9] rounded-md border-[2.5px] border-ink overflow-hidden select-none bg-[#7A5130] shadow-[3px_4px_0_rgba(30,28,26,0.16)]"
    >
      <img
        src="/art/herbal-counter-stage.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        class="pointer-events-none absolute inset-0 w-full h-full object-cover"
        draggable="false"
      />
      <div ref="canvasHostRef" class="relative z-10 w-full h-full" />

      <!-- 左上角 Hover 藥材品名與功效標籤（乾淨不擋木桌畫面） -->
      <Transition name="fade">
        <div
          v-if="hoveredHerb && !isPacked"
          class="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCFBF7] border-2 border-ink/75 font-hand text-xs font-bold text-ink shadow-sm"
        >
          <span
            class="w-2.5 h-2.5 rounded-full border border-ink/60"
            :style="{ backgroundColor: hoveredHerb.color }"
          />
          <span>{{ hoveredHerb.name[locale] }} · {{ hoveredHerb.benefit[locale] }}</span>
        </div>
      </Transition>

      <!-- 集滿 3 味藥材時浮現打包按鈕 -->
      <Transition name="fade">
        <button
          v-if="canWrapNow"
          type="button"
          class="paper-tag-card absolute bottom-4 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-4 py-1.5 font-hand text-sm font-bold text-ink inline-flex items-center gap-1.5 animate-bounce cursor-pointer"
          @click="handleWrapPaper"
        >
          <PackageCheck class="w-4 h-4 text-brick shrink-0" />
          <span>{{ herbalCopy.wrapBtn }}</span>
        </button>
      </Transition>

      <!-- 打包完成專屬茶帖名牌 -->
      <Transition name="fade">
        <div
          v-if="isPacked"
          class="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-[#FCFBF7] border-2 border-brick font-hand text-xs sm:text-sm font-bold text-brick shadow-sm whitespace-nowrap"
        >
          {{ blendSummary }}
        </div>
      </Transition>

      <!-- 右上角已放藥材計數器／完成紅印 -->
      <div
        v-if="!isPacked"
        class="pointer-events-none absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCFBF7] border-2 border-ink/75 shadow-[2px_2px_0_rgba(30,28,26,0.22)]"
      >
        <span
          v-for="slotNum in REQUIRED_HERB_COUNT"
          :key="`herb-slot-${slotNum}`"
          class="w-2.5 h-2.5 rounded-full border border-ink/60 transition-colors"
          :class="placedHerbIds.length >= slotNum ? 'bg-brick border-brick' : 'bg-transparent'"
        />
        <span class="font-hand text-xs font-bold text-ink ml-0.5 tabular-nums">
          {{ placedHerbIds.length }} / {{ REQUIRED_HERB_COUNT }}
        </span>
      </div>
      <div
        v-else
        class="pointer-events-none absolute top-3.5 right-3.5 z-20 px-3 py-1.5 rounded border-2 border-brick bg-[#FCFBF7] text-brick font-hand text-xs sm:text-sm font-bold -rotate-2 shadow-[2px_3px_0_rgba(30,28,26,0.2)]"
      >
        {{ herbalCopy.packedSeal }}
      </div>
    </div>

    <!-- 百年中藥行復古藥方箋紙（雙線印框＋朱紅小印＋獨立藥材名籤） -->
    <div
      v-if="placedHerbs.length > 0"
      class="relative rounded-[6px] bg-[#FAF4E8] border border-[#8E7354]/45 p-1.5 shadow-[0_2px_10px_rgba(46,32,18,0.06)]"
    >
      <div
        class="rounded-[4px] border border-dashed border-[#A68966]/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
      >
        <!-- 左側朱紅豎排藥方小印 -->
        <div class="flex items-center gap-2.5 shrink-0 sm:pr-3.5 sm:border-r sm:border-dotted sm:border-[#8E7354]/45">
          <span
            class="inline-flex items-center justify-center px-1.5 py-1 rounded-[3px] border border-brick/75 bg-brick/10 font-hand text-[11px] font-bold tracking-[0.18em] text-brick leading-tight"
          >
            {{ herbalCopy.rxBadge }}
          </span>
          <div class="flex flex-col leading-tight">
            <span class="font-hand text-xs font-bold tracking-[0.12em] text-[#5B4530]">
              {{ herbalCopy.rxTitle }}
            </span>
            <span class="font-sans text-[10px] tracking-[0.16em] text-[#8E765B] uppercase mt-0.5">
              {{ placedHerbs.length }} / {{ REQUIRED_HERB_COUNT }} HERBS
            </span>
          </div>
        </div>

        <!-- 右側獨立藥櫃小名籤（取代括號純文字） -->
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <div
            v-for="herb in placedHerbs"
            :key="herb.id"
            class="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-[#FCFBF7] border border-[#B9A386]/65 shadow-[0_1px_2px_rgba(42,30,18,0.06)]"
          >
            <span
              class="w-2.5 h-2.5 rounded-full ring-2 ring-[#FAF4E8] shrink-0"
              :style="{ backgroundColor: herb.color }"
            />
            <span class="font-hand text-sm font-bold tracking-[0.06em] text-ink">
              {{ herb.name[locale] }}
            </span>
            <span class="text-[#C2AE93] text-xs">|</span>
            <span class="font-editorial text-xs tracking-[0.04em] text-[#6E5944]">
              {{ herb.benefit[locale] }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
