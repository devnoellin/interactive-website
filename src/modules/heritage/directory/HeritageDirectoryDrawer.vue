<script setup lang="ts">
import { ArrowLeft, MapPin, X } from 'lucide-vue-next';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useHeritageDirectoryAction } from './useHeritageDirectoryAction';
import { SHOP_CATEGORIES, useHeritageDirectoryState } from './useHeritageDirectoryState';

const { state } = useWalkState();
const { copy } = useI18n();
const { activeCategory, inspectedShop, filteredShops } = useHeritageDirectoryState();
const { selectCategory, inspectShop, closeInspectedShop, backToStreetFromDirectory } =
  useHeritageDirectoryAction();
</script>

<template>
  <Transition name="sheet-rise">
    <!-- 全版手繪剪貼簿畫廊（取代生硬 SaaS 彈窗，零文字截斷、8 張全獨立不重複插畫） -->
    <div
      v-if="state.activePanel === 'directory'"
      data-lenis-prevent
      class="fixed inset-0 z-[58] dadaocheng-wall-bg overflow-y-auto overscroll-contain pt-20 sm:pt-24 pb-20 px-4 sm:px-8"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.directory.ariaLabel"
    >
      <div class="paper-grain-overlay fixed inset-0" />

      <div class="relative z-10 max-w-6xl mx-auto space-y-8">
        <!-- 頂部手寫藝廊標題＋返回便條 -->
        <header class="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div class="space-y-1.5">
            <button
              type="button"
              class="paper-tag-card inline-flex items-center gap-1.5 px-3.5 py-1.5 font-hand text-sm font-bold text-ink mb-2"
              @click="backToStreetFromDirectory"
            >
              <ArrowLeft class="w-4 h-4" />
              <span>{{ copy.backToStreet }}</span>
            </button>
            <h1 class="font-hand text-3xl sm:text-4xl font-bold text-ink">
              {{ copy.directory.title }}
            </h1>
            <p class="font-hand text-base text-ink-muted max-w-2xl">
              {{ copy.directory.subtitle }}
            </p>
          </div>

          <!-- 紙藝索引分類標籤（像老式文件夾標籤） -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-for="cat in SHOP_CATEGORIES"
              :key="cat"
              type="button"
              class="px-3.5 py-1.5 rounded border-2 font-hand text-sm font-bold whitespace-nowrap transition-all"
              :class="
                activeCategory === cat
                  ? 'bg-brick text-[#FCFBF7] border-ink shadow-[2px_3px_0_rgba(30,28,26,0.22)] -rotate-1'
                  : 'bg-papertag/75 text-ink border-ink/70 hover:bg-papertag hover:border-ink'
              "
              @click="selectCategory(cat)"
            >
              {{ copy.directory.categories[cat] }}
            </button>
          </div>
        </header>

        <!-- 紙膠帶拍立得剪貼牆（固定 2/3 欄 RWD 高度，絕不裁切任何一行字！） -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
          <article
            v-for="(shop, idx) in filteredShops"
            :key="shop.id"
            class="relative group"
          >
            <!-- 頂端手貼半透明紙膠帶 -->
            <span
              class="masking-tape pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 z-20"
              :class="idx % 2 === 0 ? '-rotate-2' : 'rotate-2'"
            />

            <!-- 拍立得紙卡本體（語意化按鈕包裝，支援鍵盤聚焦與完整自然撐高） -->
            <button
              type="button"
              class="h-full w-full text-left cursor-pointer flex flex-col bg-[#FCFBF7] border-[2.5px] border-ink rounded-[4px] shadow-paper-tag p-3.5 sm:p-4 transition-transform duration-300 group-hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brick"
              :class="idx % 2 === 0 ? 'group-hover:-rotate-[0.6deg]' : 'group-hover:rotate-[0.6deg]'"
              @click="inspectShop(shop)"
            >
              <!-- 專屬手繪插畫相框（4:3 固定比例，每間店完全獨立不重複！） -->
              <div class="relative aspect-[4/3] w-full rounded-[2px] border-2 border-ink overflow-hidden bg-wall-base mb-4 shrink-0">
                <img
                  :src="shop.sceneImage"
                  :alt="shop.name[state.locale]"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded bg-papertag/95 border border-ink font-sans text-xs font-bold text-ink shadow-[1px_2px_0_rgba(30,28,26,0.2)]"
                >
                  {{ shop.foundedYear }}
                </span>
              </div>

              <!-- 文字區（寬敞行距，完整呈現不截斷） -->
              <div class="flex-1 flex flex-col justify-between gap-3 px-0.5 w-full">
                <div class="space-y-2">
                  <h2 class="font-hand text-xl sm:text-2xl font-bold text-ink leading-snug">
                    {{ shop.name[state.locale] }}
                  </h2>
                  <p class="font-hand text-sm font-bold text-brick leading-snug">
                    {{ shop.highlight[state.locale] }}
                  </p>
                  <p class="font-editorial text-sm leading-relaxed text-ink/85">
                    {{ shop.story[state.locale] }}
                  </p>
                </div>

                <div class="pt-3 border-t-2 border-dotted border-ink/25 flex items-center justify-between gap-2 text-xs font-hand text-ink-soft">
                  <span class="flex items-center gap-1.5">
                    <MapPin class="w-3.5 h-3.5 text-brick shrink-0" />
                    <span>{{ shop.address[state.locale] }}</span>
                  </span>
                </div>
              </div>
            </button>
          </article>
        </div>
      </div>

      <!-- 點擊任一老店卡片後的放大細看採集手札（與街角彩蛋同等級疊紙紙相角美學） -->
      <Transition name="card-pop">
        <div
          v-if="inspectedShop"
          class="fixed inset-0 z-[75] bg-[#1E1C1A]/40 backdrop-blur-[3px] flex flex-col items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          :aria-label="inspectedShop.name[state.locale]"
          @click.self="closeInspectedShop"
        >
          <div class="relative w-full max-w-[460px]">
            <div class="pointer-events-none absolute inset-0 kraft-surface rounded-[3px] -rotate-[2deg] translate-y-1 shadow-[0_14px_30px_rgba(30,28,26,0.28)] border border-ink/35" />
            <span class="masking-tape pointer-events-none absolute -top-3 left-8 w-20 h-6 -rotate-[14deg] z-30" />
            <span class="masking-tape pointer-events-none absolute -bottom-3 right-8 w-16 h-5 -rotate-[10deg] z-30" />

            <article class="relative z-20 rounded-[3px] bg-[#FCF9F1] border border-ink/60 shadow-[0_12px_28px_rgba(30,28,26,0.22)] overflow-hidden">
              <button
                type="button"
                class="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-[#FCF9F1]/90 border border-ink/25 text-ink/75 hover:text-ink hover:bg-papertag transition-colors flex items-center justify-center"
                :aria-label="copy.closeLabel"
                @click="closeInspectedShop"
              >
                <X class="w-4 h-4" />
              </button>

              <div class="p-4 sm:p-5 pb-0">
                <div class="relative p-1.5 bg-[#F2EBDC] border border-[#D8CEBC] rounded-[2px]">
                  <span class="pointer-events-none absolute top-0 left-0 w-4 h-4 bg-kraft-dark/80 z-20" style="clip-path: polygon(0 0, 100% 0, 0 100%)" />
                  <span class="pointer-events-none absolute top-0 right-0 w-4 h-4 bg-kraft-dark/80 z-20" style="clip-path: polygon(0 0, 100% 0, 100% 100%)" />
                  <span class="pointer-events-none absolute bottom-0 left-0 w-4 h-4 bg-kraft-dark/80 z-20" style="clip-path: polygon(0 0, 0 100%, 100% 100%)" />
                  <span class="pointer-events-none absolute bottom-0 right-0 w-4 h-4 bg-kraft-dark/80 z-20" style="clip-path: polygon(100% 0, 100% 100%, 0 100%)" />
                  <div class="aspect-[4/3] w-full rounded-[1px] overflow-hidden bg-wall-base">
                    <img
                      :src="inspectedShop.sceneImage"
                      :alt="inspectedShop.name[state.locale]"
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div class="px-5 sm:px-6 pt-4 pb-5 space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center px-2 py-0.5 border border-brick/80 text-brick font-hand text-[11px] font-bold tracking-wider -rotate-1 bg-brick/[0.05]">
                    {{ inspectedShop.foundedYear }}
                  </span>
                  <span class="font-hand text-xs text-ink-soft flex items-center gap-1">
                    <MapPin class="w-3.5 h-3.5 text-brick shrink-0" />
                    <span>{{ inspectedShop.address[state.locale] }}</span>
                  </span>
                </div>

                <div class="space-y-1.5">
                  <h3 class="font-hand text-2xl font-bold text-ink">{{ inspectedShop.name[state.locale] }}</h3>
                  <p class="pl-2.5 border-l-2 border-brick/70 font-hand text-sm text-brick">{{ inspectedShop.highlight[state.locale] }}</p>
                </div>

                <p class="pt-2.5 border-t border-dashed border-ink/20 font-editorial text-sm leading-[1.85] text-ink/85">
                  {{ inspectedShop.story[state.locale] }}
                </p>
              </div>
            </article>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>
