<script setup lang="ts">
import { ArrowLeft, Download, Check } from 'lucide-vue-next';
import { STATIONS } from '@/core/data/stationsData';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { usePostcardAction } from './usePostcardAction';
import { POSTCARD_ART_CHOICES, usePostcardState } from './usePostcardState';

const { state } = useWalkState();
const { copy } = useI18n();
const { selectedArtId, customMessage, hasDownloaded, selectedArt, unlockedStamps } =
  usePostcardState();
const { selectArt, handleNoteInput, closePostcardStudio, exportPostcard } = usePostcardAction();
</script>

<template>
  <Transition name="sheet-rise">
    <!-- 全版紙藝明信片桌案（與散步地圖、老店圖鑑 100% 統一紙藝空間感） -->
    <div
      v-if="state.activePanel === 'postcard'"
      data-lenis-prevent
      class="fixed inset-0 z-[58] dadaocheng-wall-bg overflow-y-auto overscroll-contain pt-20 sm:pt-24 pb-20 px-4 sm:px-8"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.postcard.ariaLabel"
    >
      <div class="paper-grain-overlay fixed inset-0" />

      <div class="relative z-10 max-w-5xl mx-auto space-y-7">
        <header class="space-y-1.5">
          <button
            type="button"
            class="paper-tag-card inline-flex items-center gap-1.5 px-3.5 py-1.5 font-hand text-sm font-bold text-ink mb-2"
            @click="closePostcardStudio"
          >
            <ArrowLeft class="w-4 h-4" />
            <span>{{ copy.backToStreet }}</span>
          </button>
          <h1 class="font-hand text-3xl sm:text-4xl font-bold text-ink">
            {{ copy.postcard.title }}
          </h1>
          <p class="font-hand text-base text-ink-muted">
            {{ copy.postcard.subtitle }}
          </p>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <!-- 左側（7 欄）：牛皮紙桌墊上的即時明信片成品預覽 -->
          <div class="lg:col-span-7 kraft-surface p-4 sm:p-5 rounded-md border-[2.5px] border-ink shadow-paper-tag-lg relative">
            <span class="masking-tape pointer-events-none absolute -top-3 left-10 w-20 h-6 -rotate-3" />
            <div class="rounded border-[2.5px] border-ink bg-[#FBF7ED] p-4 space-y-4">
              <div class="aspect-[16/10] w-full overflow-hidden rounded-[2px] border-2 border-ink bg-wall-base">
                <img
                  :src="selectedArt.src"
                  :alt="copy.postcard.artLabels[selectedArt.id]"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover"
                />
              </div>

              <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                <div class="space-y-1 flex-1">
                  <p class="font-sans text-[11px] tracking-[0.2em] text-ink-soft uppercase font-bold">
                    DADAOCHENG · TAIPEI POSTCARD
                  </p>
                  <p class="font-hand text-lg text-ink leading-relaxed min-h-[30px]">
                    {{ customMessage.trim() || copy.postcard.notePlaceholder }}
                  </p>
                </div>
                <div class="flex flex-wrap gap-2 shrink-0">
                  <span
                    v-for="station in unlockedStamps"
                    :key="station.id"
                    class="px-2.5 py-1 rounded border-2 border-brick text-brick font-hand text-xs font-bold -rotate-3"
                  >
                    {{ station.stampLabel[state.locale] }}
                  </span>
                  <span
                    v-if="unlockedStamps.length === 0"
                    class="px-2.5 py-1 rounded border-2 border-dashed border-ink/40 text-ink-soft font-hand text-xs"
                  >
                    {{ copy.postcard.stampsUnlocked }}: 0/{{ STATIONS.length }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 右側（5 欄）：手札設定面板 -->
          <div class="lg:col-span-5 dog-ear-sheet p-5 sm:p-6 space-y-5">
            <div class="space-y-2.5">
              <label class="block font-hand text-base font-bold text-ink">
                {{ copy.postcard.chooseArt }}
              </label>
              <div class="grid grid-cols-2 gap-2.5">
                <button
                  v-for="art in POSTCARD_ART_CHOICES"
                  :key="art.id"
                  type="button"
                  class="p-2 rounded border-2 text-left transition-all"
                  :class="
                    selectedArtId === art.id
                      ? 'border-ink bg-papertag shadow-[2px_3px_0_rgba(30,28,26,0.2)]'
                      : 'border-ink/40 bg-[#FCFBF7] hover:border-ink'
                  "
                  @click="selectArt(art.id)"
                >
                  <img
                    :src="art.src"
                    :alt="copy.postcard.artLabels[art.id]"
                    loading="lazy"
                    decoding="async"
                    class="w-full h-16 object-cover rounded border border-ink/40 mb-1.5"
                  />
                  <span class="block font-hand text-xs font-bold text-ink truncate">
                    {{ copy.postcard.artLabels[art.id] }}
                  </span>
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <label for="postcard-note" class="block font-hand text-base font-bold text-ink">
                {{ copy.postcard.yourNote }}
              </label>
              <textarea
                id="postcard-note"
                :value="customMessage"
                rows="3"
                maxlength="80"
                :placeholder="copy.postcard.notePlaceholder"
                class="w-full px-3.5 py-2.5 rounded border-2 border-ink bg-[#FCFBF7] font-hand text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick focus-visible:ring-2 focus-visible:ring-brick/40 resize-none"
                @input="handleNoteInput"
              />
            </div>

            <button
              type="button"
              class="paper-tag-card w-full py-3 px-5 font-hand text-base font-bold inline-flex items-center justify-center gap-2"
              @click="exportPostcard"
            >
              <Check v-if="hasDownloaded" class="w-4 h-4 text-tea" />
              <Download v-else class="w-4 h-4 text-brick" />
              <span>{{ hasDownloaded ? copy.postcard.downloadedToast : copy.postcard.downloadBtn }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
