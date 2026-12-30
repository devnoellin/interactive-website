<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Hand, Sparkles, X } from 'lucide-vue-next';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useStreetCatAction } from './useStreetCatAction';
import { useStreetCatState } from './useStreetCatState';

const { state } = useWalkState();
const { copy } = useI18n();
const canvasHostRef = ref<HTMLElement | null>(null);

const { activeMood, reactionNonce, isCanvasReady, currentReaction, portalOriginStyle } =
  useStreetCatState();
const { mountScene, unmountScene, handleClose, handleAfterLeave } =
  useStreetCatAction(canvasHostRef);

onMounted(() => {
  mountScene();
});

onBeforeUnmount(() => {
  unmountScene();
});
</script>

<template>
  <Transition name="cat-portal" @after-leave="handleAfterLeave">
    <div
      v-if="state.isCatModalOpen"
      data-lenis-prevent
      :style="portalOriginStyle"
      class="cat-portal-overlay fixed inset-0 z-[72] overflow-y-auto overscroll-contain flex flex-col items-center justify-center p-4 md:p-6 bg-[#1E1C1A]/50"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.catModal.dialogAriaLabel"
      @click.self="handleClose"
    >
      <div class="cat-stage-card relative w-full max-w-[560px] flex flex-col items-center">
        <!-- 雙層手作手帳牛皮底板 -->
        <div
          class="pointer-events-none absolute inset-0 rounded-[8px] border-2 border-ink/85 kraft-surface -rotate-[1.1deg] translate-y-1.5 shadow-[0_24px_56px_rgba(30,28,26,0.36)]"
        />

        <!-- 頂部半透明米色和紙膠帶 -->
        <div
          class="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 w-28 h-6 masking-tape border border-ink/15 -rotate-1"
        />

        <!-- 主體純粹拍立得相框卡（PixiJS 8 60fps 絲滑貼紙阿橘，直接摸貓隨機換動作！） -->
        <div
          class="relative z-10 w-full rounded-[6px] border-[2.5px] border-ink bg-[#FCFBF7] shadow-[5px_6px_0_rgba(30,28,26,0.22)] p-3.5 sm:p-4"
        >
          <div class="flex items-center justify-between gap-2 mb-3">
            <span
              class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-papertag border border-ink/75 font-hand text-xs font-bold text-ink"
            >
              <Sparkles class="w-3 h-3 text-brick" />
              {{ copy.catModal.badgeTitle }}
            </span>

            <button
              type="button"
              class="w-7 h-7 rounded-full border border-ink/35 bg-[#F4EFE2] hover:bg-papertag flex items-center justify-center text-ink transition-colors"
              :aria-label="copy.leaveStation"
              @click="handleClose"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- PixiJS 8 WebGL 4:3 店貓互動舞台（底層預放靜態暖門階與阿橘首幀，WebGL 畫布就緒瞬間無縫接管，多次開關零閃白！） -->
          <div
            class="relative aspect-[4/3] w-full rounded-[4px] border-2 border-ink overflow-hidden select-none group shadow-[2px_3px_0_rgba(30,28,26,0.14)] bg-[#EBE2D0]"
            :aria-label="copy.catModal.canvasAriaLabel"
          >
            <!-- 零閃爍靜態底圖替身（與 WebGL 真實迪化街門階 1:1 對齊，就緒即無縫移除） -->
            <div
              v-if="!isCanvasReady"
              class="pointer-events-none absolute inset-0"
            >
              <img
                src="/art/cat-doorstep-stage.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover"
                draggable="false"
              />
            </div>

            <div
              ref="canvasHostRef"
              class="relative z-10 w-full h-full"
              :class="isCanvasReady ? 'opacity-100' : 'opacity-0'"
            />

            <!-- 貓咪頭上圓弧手繪對話框（純粹貓咪台詞＋無縫尖尾指向阿橘，拿掉所有突兀愛心與貼紙特效） -->
            <div
              class="pointer-events-none absolute top-4 inset-x-4 z-20 flex justify-center"
            >
              <div
                :key="`bubble-${activeMood}-${reactionNonce}`"
                class="cat-bubble-pop relative px-5 py-2 rounded-full bg-[#FCFBF7]/95 border-[2px] border-ink shadow-[3px_4px_0_rgba(30,28,26,0.18)]"
              >
                <span class="font-hand text-sm sm:text-base font-bold text-ink leading-snug whitespace-nowrap">
                  {{ currentReaction.bubble[state.locale] }}
                </span>

                <!-- 與氣泡無縫銜接的手繪尖尖對話尾巴，直接指向下方的阿橘 -->
                <svg
                  viewBox="0 0 28 18"
                  class="absolute -bottom-[14px] left-1/2 -translate-x-1/2 w-7 h-[16px] overflow-visible"
                >
                  <path
                    d="M 4 0 Q 12 8, 13 15 Q 19 8, 24 0"
                    fill="#FCFBF7"
                    stroke="#1E1C1A"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <rect x="3" y="-3" width="22" height="5" fill="#FCFBF7" />
                </svg>
              </div>
            </div>

            <!-- 右下角輕提示 -->
            <div
              class="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink/75 text-[#FCFBF7] font-hand text-xs backdrop-blur-[1px]"
            >
              <Hand class="w-3.5 h-3.5 text-[#F7E6CB]" />
              <span>{{ copy.catModal.petHint }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部大稻埕宣紙雙框返回鍵 -->
      <button
        type="button"
        class="paper-tag-card mt-4 px-7 py-2 font-hand text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer"
        @click="handleClose"
      >
        <X class="w-3.5 h-3.5 opacity-70" />
        <span>{{ copy.leaveStation }}</span>
      </button>
    </div>
  </Transition>
</template>
