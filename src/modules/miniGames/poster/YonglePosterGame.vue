<script setup lang="ts">
import { computed, ref } from 'vue';
import { Hand, RotateCcw, Sparkles } from 'lucide-vue-next';
import { MESSAGES } from '@/core/i18n/messages';
import type { Locale } from '@/core/data/types';
import { useYonglePosterGame } from './useYonglePosterGame';

const props = defineProps<{
  locale: Locale;
  isInitiallyCompleted: boolean;
}>();

const emit = defineEmits<{
  completed: [];
}>();

const canvasHostRef = ref<HTMLElement | null>(null);
const posterCopy = computed(() => MESSAGES[props.locale].posterGame);

const { isCompleted, statusPrompt, handleResetPuzzle } = useYonglePosterGame({
  canvasHostRef,
  getLocale: () => props.locale,
  isInitiallyCompleted: props.isInitiallyCompleted,
  onCompleted: () => emit('completed'),
});
</script>

<template>
  <div class="space-y-3">
    <!-- 頂部進度與重玩按鈕 -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 font-hand text-base sm:text-lg font-bold text-ink">
        <Sparkles v-if="isCompleted" class="w-4 h-4 text-brick shrink-0" />
        <Hand v-else class="w-4 h-4 text-brick shrink-0" />
        <span :class="isCompleted ? 'text-brick' : 'text-ink'">
          {{ statusPrompt }}
        </span>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-papertag border-2 border-ink font-hand text-xs sm:text-sm font-bold text-ink shadow-[2px_2px_0_rgba(30,28,26,0.2)] hover:bg-papertag-hover transition-colors"
        @click="handleResetPuzzle"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>{{ posterCopy.shuffleBtn }}</span>
      </button>
    </div>

    <!-- PixiJS 8 WebGL 16:9 軟木拼貼板舞台（真實紙張抬升陰影＋磁吸金粉粒子！） -->
    <div
      class="relative w-full aspect-[16/9] rounded-md border-[2.5px] border-ink overflow-hidden select-none bg-[#B68F5D] shadow-[3px_4px_0_rgba(30,28,26,0.16)]"
    >
      <div ref="canvasHostRef" class="w-full h-full" />

      <!-- 拼完後的復古紅泥紀念章 -->
      <Transition name="fade">
        <div
          v-if="isCompleted"
          class="pointer-events-none absolute top-3.5 right-3.5 z-20 px-3 py-1.5 rounded border-2 border-brick bg-[#FCFBF7] text-brick font-hand text-xs sm:text-sm font-bold -rotate-3 shadow-[2px_3px_0_rgba(30,28,26,0.2)]"
        >
          {{ posterCopy.restoredSeal }}
        </div>
      </Transition>
    </div>
  </div>
</template>
