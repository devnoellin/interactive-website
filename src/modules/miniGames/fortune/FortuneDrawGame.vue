<script setup lang="ts">
import { computed, ref } from 'vue';
import { Hand, RotateCcw, Sparkles, Stamp } from 'lucide-vue-next';
import { MESSAGES } from '@/core/i18n/messages';
import { useI18n } from '@/core/i18n/useI18n';
import type { Locale } from '@/core/data/types';
import { useFortuneGame } from './useFortuneGame';

const props = defineProps<{
  locale: Locale;
  isInitiallyCompleted: boolean;
}>();

const emit = defineEmits<{
  completed: [];
}>();

const canvasHostRef = ref<HTMLElement | null>(null);
const lanternCopy = computed(() => MESSAGES[props.locale].lanternGame);
const { isZhLocale } = useI18n();

const {
  phase,
  shakeProgress,
  currentSlip,
  headerPrompt,
  aspectItems,
  showDragHint,
  handleTapShakeButton,
  handleDrawButton,
  handleResetFortune,
} = useFortuneGame({
  canvasHostRef,
  getLocale: () => props.locale,
  getIsInitiallyCompleted: () => props.isInitiallyCompleted,
  onCompleted: () => emit('completed'),
});
</script>

<template>
  <div class="space-y-3.5">
    <!-- 頂部引導列＋快捷搖筒／再求一支籤按鈕 -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 font-hand text-base sm:text-lg font-bold text-ink">
        <Sparkles v-if="phase === 'revealed'" class="w-4 h-4 text-brick shrink-0" />
        <Hand v-else class="w-4 h-4 text-brick shrink-0" />
        <span :class="phase === 'revealed' ? 'text-brick' : 'text-ink'">{{ headerPrompt }}</span>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="phase === 'shaking'"
          type="button"
          class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-brick text-[#FCFBF7] border-2 border-ink font-hand text-xs sm:text-sm font-bold shadow-[2px_2px_0_rgba(30,28,26,0.24)] hover:bg-brick-dark transition-colors cursor-pointer"
          @click="handleTapShakeButton"
        >
          <Hand class="w-3.5 h-3.5" />
          <span>{{ lanternCopy.shakeBtn }}</span>
        </button>
        <button
          v-else-if="phase === 'stick-ready'"
          type="button"
          class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-brick text-[#FCFBF7] border-2 border-ink font-hand text-xs sm:text-sm font-bold shadow-[2px_2px_0_rgba(30,28,26,0.24)] hover:bg-brick-dark transition-colors cursor-pointer animate-pulse"
          @click="handleDrawButton"
        >
          <Sparkles class="w-3.5 h-3.5" />
          <span>{{ lanternCopy.pullBtn }}</span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-papertag border-2 border-ink font-hand text-xs sm:text-sm font-bold text-ink shadow-[2px_2px_0_rgba(30,28,26,0.2)] hover:bg-papertag-hover transition-colors cursor-pointer"
          @click="handleResetFortune"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          <span>{{ lanternCopy.drawAgainBtn }}</span>
        </button>
      </div>
    </div>

    <!-- PixiJS 8 WebGL 16:9 台北霞海城隍廟案桌搖籤舞台（三明治雙層竹籤筒＋13 支獨立物理跳動竹籤） -->
    <div
      class="relative w-full aspect-[16/9] rounded-md border-[2.5px] border-ink overflow-hidden select-none bg-[#2C1E16] shadow-[3px_4px_0_rgba(30,28,26,0.18)]"
    >
      <img
        src="/art/temple-fortune-stage.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        class="pointer-events-none absolute inset-0 w-full h-full object-cover"
        draggable="false"
      />
      <div ref="canvasHostRef" class="relative z-10 w-full h-full" />

      <!-- 搖晃進度小膠囊（搖晃階段顯示） -->
      <Transition name="fade">
        <div
          v-if="phase === 'shaking'"
          class="pointer-events-none absolute top-3.5 right-3.5 z-20 flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCF8EE]/95 border-2 border-ink/75 shadow-sm"
        >
          <span class="font-hand text-xs font-bold text-[#5C4430]">
            {{ lanternCopy.shakingBadge }}
          </span>
          <span class="w-16 h-1.5 rounded-full bg-[#D8C8B0] overflow-hidden">
            <span
              class="block h-full bg-brick rounded-full transition-[width] duration-100"
              :style="{ width: `${shakeProgress}%` }"
            />
          </span>
          <span class="font-sans text-[11px] font-bold text-brick tabular-nums">
            {{ shakeProgress }}%
          </span>
        </div>
      </Transition>

      <!-- 尚未搖晃時的輕操作提示 -->
      <Transition name="fade">
        <div
          v-if="showDragHint"
          class="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#FCF8EE]/95 border-2 border-ink/75 font-hand text-xs sm:text-sm font-bold text-ink shadow-sm whitespace-nowrap"
        >
          {{ lanternCopy.dragHint }}
        </div>
      </Transition>

      <!-- 竹籤浮出時的點擊抽籤氣泡（外層置中容器與內層 animate-bounce 分離，確保正置中不偏移） -->
      <Transition name="fade">
        <div
          v-if="phase === 'stick-ready'"
          class="pointer-events-none absolute top-[11%] inset-x-0 z-30 flex justify-center"
        >
          <button
            type="button"
            class="pointer-events-auto paper-tag-card px-4 py-1.5 font-hand text-sm font-bold text-brick inline-flex items-center gap-1.5 animate-bounce cursor-pointer whitespace-nowrap"
            @click="handleDrawButton"
          >
            <Sparkles class="w-4 h-4 shrink-0" />
            <span>{{ lanternCopy.pullBubble }}</span>
          </button>
        </div>
      </Transition>

      <!-- 展開：復古紅字直排《台北霞海城隍廟・靈籤》宣紙詩籤卡 -->
      <Transition name="card-pop">
        <div
          v-if="phase === 'revealed'"
          class="absolute inset-0 z-30 bg-[#1B120D]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
        >
          <div
            class="relative w-full max-w-[596px] rounded-[6px] bg-[#FDF6E8] border-2 border-[#A63D2B] p-1.5 shadow-[0_14px_34px_rgba(16,10,6,0.5)]"
          >
            <!-- 傳統雙線朱紅木刻版框 -->
            <div class="relative rounded-[4px] border border-[#A63D2B]/70 px-4 sm:px-6 py-4 sm:py-5">
              <!-- 四角小雕花轉角點綴 -->
              <span class="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-2 border-l-2 border-[#A63D2B]/75" />
              <span class="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-2 border-r-2 border-[#A63D2B]/75" />
              <span class="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b-2 border-l-2 border-[#A63D2B]/75" />
              <span class="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-2 border-r-2 border-[#A63D2B]/75" />

              <!-- 繁體中文：正統直排右至左復古朱紅詩籤 -->
              <div
                v-if="isZhLocale"
                class="flex flex-row-reverse items-stretch justify-between gap-4 sm:gap-6 min-h-[218px]"
              >
                <!-- 最右欄：廟號＋籤號＋上上籤橢圓朱印 -->
                <div class="flex flex-col items-center justify-between pl-3 sm:pl-4 border-l border-[#A63D2B]/40 shrink-0">
                  <span
                    class="font-hand text-xs font-bold tracking-[0.26em] text-[#8E3222]"
                    style="writing-mode: vertical-rl"
                  >
                    {{ lanternCopy.templeTitleZh }}
                  </span>
                  <span
                    class="my-2 px-1.5 py-2.5 rounded-full bg-[#A63D2B] text-[#FDF6E8] font-hand text-sm font-bold tracking-[0.2em] shadow-sm"
                    style="writing-mode: vertical-rl"
                  >
                    {{ currentSlip.grade['zh-TW'] }}
                  </span>
                  <span
                    class="font-hand text-base font-bold tracking-[0.22em] text-[#3B2316]"
                    style="writing-mode: vertical-rl"
                  >
                    {{ currentSlip.zhNumberTitle }}
                  </span>
                </div>

                <!-- 中央四直欄：七言絕句大稻埕詩籤（右至左排開） -->
                <div class="flex-1 flex flex-row-reverse items-center justify-center gap-2.5 sm:gap-5 px-1">
                  <p
                    v-for="(line, lIdx) in currentSlip.poemLinesZh"
                    :key="`${currentSlip.id}-line-${lIdx}`"
                    class="font-editorial text-lg sm:text-[21px] font-bold tracking-[0.28em] text-[#A63D2B] leading-none py-2 px-1.5 sm:px-2 border-r border-dashed border-[#A63D2B]/25 last:border-r-0"
                    style="writing-mode: vertical-rl"
                  >
                    {{ line }}
                  </p>
                </div>

                <!-- 最左欄：霞海解曰＋朱紅方印 -->
                <div class="flex flex-col items-center justify-between pr-3 sm:pr-4 border-r border-[#A63D2B]/35 max-w-[148px] sm:max-w-[168px] shrink-0">
                  <div class="text-left space-y-1.5">
                    <span class="inline-block px-2 py-0.5 rounded-[3px] bg-[#A63D2B]/10 text-[#A63D2B] font-hand text-[11px] font-bold tracking-[0.12em] whitespace-nowrap">
                      {{ lanternCopy.guidancePrefixZh }}{{ currentSlip.theme['zh-TW'] }}
                    </span>
                    <p class="font-editorial text-xs leading-[1.75] text-[#453122]">
                      {{ currentSlip.guidance['zh-TW'] }}
                    </p>
                  </div>

                  <!-- 復古紅泥方印 -->
                  <div class="self-end mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-[3px] border-2 border-[#A63D2B] text-[#A63D2B] -rotate-3 bg-[#A63D2B]/[0.06]">
                    <Stamp class="w-3 h-3" />
                    <span class="font-hand text-[11px] font-bold tracking-[0.14em]">{{ lanternCopy.sealTextZh }}</span>
                  </div>
                </div>
              </div>

              <!-- English Edition: Editorial Temple Fortune Slip -->
              <div v-else class="space-y-3 text-center py-1">
                <div class="flex items-center justify-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-[#A63D2B] text-[#FDF6E8] font-sans text-[11px] font-bold tracking-[0.16em] uppercase">
                    {{ currentSlip.grade['en-US'] }}
                  </span>
                  <span class="font-sans text-xs font-bold tracking-[0.18em] text-[#8E3222] uppercase">
                    {{ currentSlip.enNumberTitle }} · {{ currentSlip.theme['en-US'] }}
                  </span>
                </div>
                <p class="font-editorial text-base sm:text-lg italic leading-relaxed text-[#A63D2B] max-w-md mx-auto">
                  “{{ currentSlip.poemEn }}”
                </p>
                <p class="font-editorial text-xs sm:text-sm leading-relaxed text-[#453122] max-w-md mx-auto">
                  {{ currentSlip.guidance['en-US'] }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- 抽中靈籤後的四運解籤箋紙（與藥方、茶韻箋紙風格一致） -->
    <div
      v-if="phase === 'revealed'"
      class="relative rounded-[6px] bg-[#FAF4E8] border border-[#8E7354]/45 p-1.5 shadow-[0_2px_10px_rgba(46,32,18,0.06)]"
    >
      <div
        class="rounded-[4px] border border-dashed border-[#A68966]/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
      >
        <div class="flex items-center gap-2.5 shrink-0 sm:pr-3.5 sm:border-r sm:border-dotted sm:border-[#8E7354]/45">
          <span
            class="inline-flex items-center justify-center px-1.5 py-1 rounded-[3px] border border-brick/75 bg-brick/10 font-hand text-[11px] font-bold tracking-[0.18em] text-brick"
          >
            {{ lanternCopy.slipBadge }}
          </span>
          <div class="flex flex-col leading-tight">
            <span class="font-hand text-xs font-bold tracking-[0.12em] text-[#5B4530]">
              {{ currentSlip.zhNumberTitle }}
            </span>
            <span class="font-sans text-[10px] tracking-[0.16em] text-brick uppercase mt-0.5">
              {{ currentSlip.grade[locale] }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
          <div
            v-for="item in aspectItems"
            :key="item.key"
            class="px-2.5 py-1.5 rounded-[4px] bg-[#FCFBF7] border border-[#B9A386]/65 flex flex-col"
          >
            <span class="font-hand text-[11px] font-bold tracking-[0.14em] text-brick">
              {{ item.label }}
            </span>
            <span class="font-editorial text-xs text-[#3D2E22] mt-0.5">
              {{ item.value }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
