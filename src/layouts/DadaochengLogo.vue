<script setup lang="ts">
import { useI18n } from '@/core/i18n/useI18n';

defineProps<{
  isLight?: boolean;
  isCompact?: boolean;
}>();

const { copy } = useI18n();
</script>

<template>
  <span class="inline-flex items-center gap-2.5 sm:gap-3 select-none">
    <!-- 大稻埕專屬紅磚牌樓＋淡水河波紋朱印徽章 -->
    <span
      class="relative flex items-center justify-center shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-3 group-hover:scale-105"
      :class="isCompact ? 'w-8 h-8' : 'w-9 h-9 sm:w-11 sm:h-11'"
    >
      <svg
        viewBox="0 0 48 48"
        class="w-full h-full overflow-visible drop-shadow-[0_1.5px_2px_rgba(30,22,16,0.18)]"
        aria-hidden="true"
      >
        <!-- 朱紅印章外框（迪化街百年商號印記） -->
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="8"
          :fill="isLight ? 'rgba(252, 251, 247, 0.14)' : '#A94B35'"
          :stroke="isLight ? '#FCFBF7' : '#2C2119'"
          stroke-width="2"
        />
        <rect
          x="6.5"
          y="6.5"
          width="35"
          height="35"
          rx="5"
          fill="none"
          :stroke="isLight ? 'rgba(252, 251, 247, 0.72)' : '#F5E7CE'"
          stroke-width="1"
          stroke-dasharray="2.5 1.5"
        />

        <!-- 巴洛克牌樓山牆輪廓與圓拱騎樓 -->
        <path
          d="M 11 23 L 11 19 L 17 19 C 18.5 13.5 29.5 13.5 31 19 L 37 19 L 37 23"
          fill="none"
          :stroke="isLight ? '#FCFBF7' : '#FCF7EC'"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <!-- 山牆中央花飾圓點 -->
        <circle cx="24" cy="17.5" r="1.5" :fill="isLight ? '#FCFBF7' : '#F6D79A'" />
        <!-- 騎樓拱門柱與拱圈 -->
        <path
          d="M 13 33 L 13 23 L 35 23 L 35 33 M 18 33 L 18 28.5 A 6 6 0 0 1 30 28.5 L 30 33"
          fill="none"
          :stroke="isLight ? '#FCFBF7' : '#FCF7EC'"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <!-- 淡水河水岸柔波 -->
        <path
          d="M 11 36.5 Q 17.5 34 24 36.5 T 37 36.5"
          fill="none"
          :stroke="isLight ? '#F5DFB0' : '#F6D79A'"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </span>

    <!-- 書卷感中英雙語大稻埕商號字標 -->
    <span class="flex flex-col items-start leading-none">
      <span class="flex items-baseline gap-1.5">
        <span
          class="font-hand font-bold tracking-[0.16em] transition-colors duration-300"
          :class="[
            isCompact ? 'text-lg sm:text-xl' : 'text-[20px] sm:text-[26px]',
            isLight ? 'text-[#FCFBF7]' : 'text-[#241B14]',
          ]"
        >
          {{ copy.brandNameZh }}
        </span>
        <span
          class="hidden sm:inline-block w-1.5 h-1.5 rounded-full transition-colors duration-300 -translate-y-0.5"
          :class="isLight ? 'bg-[#F5DFB0]' : 'bg-[#A94B35]'"
        />
        <span
          class="hidden sm:inline font-hand text-xs sm:text-sm tracking-[0.14em] transition-colors duration-300"
          :class="isLight ? 'text-[#FCFBF7]/90' : 'text-[#6D5540]'"
        >
          {{ copy.brandTaglineZh }}
        </span>
      </span>

      <span
        class="mt-1 flex items-center gap-1.5 font-sans text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase transition-colors duration-300"
        :class="isLight ? 'text-[#FCFBF7]/85' : 'text-[#7A5E46]'"
      >
        <span>DADAOCHENG</span>
        <span class="opacity-50">·</span>
        <span>1851</span>
      </span>
    </span>
  </span>
</template>
