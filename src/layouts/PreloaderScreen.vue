<script setup lang="ts">
import DadaochengLogo from './DadaochengLogo.vue';
import { useI18n } from '@/core/i18n/useI18n';

defineProps<{
  isVisible: boolean;
}>();

const { copy } = useI18n();
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isVisible"
      class="fixed inset-0 z-[80] preloader-parchment-surface flex flex-col items-center justify-center px-6 text-center select-none"
      role="status"
      aria-live="polite"
    >
      <div class="paper-grain-overlay fixed inset-0" />
      <!-- 典藏畫冊內框線（低飽和核桃棕細線，呼應全站宣紙書籤質感） -->
      <div
        class="pointer-events-none fixed inset-4 sm:inset-7 rounded-sm border border-[#7A5E46]/20"
        aria-hidden="true"
      >
        <div class="absolute inset-1.5 rounded-sm border border-[#A94B35]/15" />
      </div>

      <div class="relative flex flex-col items-center gap-6 max-w-xl">
        <DadaochengLogo :is-light="false" />

        <!-- 手繪紫砂壺與緩緩升起的包種茶熱氣 -->
        <div class="relative w-32 h-28 flex items-end justify-center pt-5">
          <!-- 緩慢飄升茶氣 -->
          <svg
            viewBox="0 0 80 42"
            class="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-20 h-11 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 24 38 Q 19 26 25 16 T 23 2"
              fill="none"
              stroke="#9C7A56"
              stroke-width="1.6"
              stroke-linecap="round"
              class="steam-wisp"
              style="animation-delay: 0s"
            />
            <path
              d="M 40 36 Q 45 24 39 14 T 42 0"
              fill="none"
              stroke="#A94B35"
              stroke-width="1.5"
              stroke-linecap="round"
              class="steam-wisp"
              style="animation-delay: 0.75s"
            />
            <path
              d="M 55 38 Q 50 27 56 17 T 54 4"
              fill="none"
              stroke="#9C7A56"
              stroke-width="1.4"
              stroke-linecap="round"
              class="steam-wisp"
              style="animation-delay: 1.45s"
            />
          </svg>

          <!-- 茶壺底座柔影 -->
          <div
            class="absolute bottom-1 left-1/2 -translate-x-1/2 w-24 h-3.5 rounded-full bg-[#4A3525]/15 blur-[3px]"
            aria-hidden="true"
          />

          <img
            src="/art/tea-pot-hq.webp"
            alt="Formosa Clay Teapot"
            decoding="async"
            class="relative w-28 h-20 object-contain drop-shadow-[0_4px_6px_rgba(43,31,22,0.16)] preloader-teapot-breathe"
          />
        </div>

        <div class="flex flex-col items-center gap-3">
          <p class="font-hand text-xl sm:text-2xl text-[#2B1F16] tracking-wide leading-relaxed sm:whitespace-nowrap">
            {{ copy.preloaderLine }}
          </p>

          <!-- 細緻朱紅宣紙進度微光條 -->
          <div
            class="relative w-44 h-[2px] rounded-full bg-[#3C2D20]/15 overflow-hidden"
            aria-hidden="true"
          >
            <div class="preloader-glide-bar absolute inset-y-0 w-1/2 rounded-full bg-[#A94B35]/80" />
          </div>

          <p class="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A5E46]/90">
            {{ copy.preloaderSub }}
          </p>
        </div>
      </div>
    </div>
  </Transition>
</template>
