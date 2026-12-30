<script setup lang="ts">
import { Menu, Volume2, VolumeX, X } from 'lucide-vue-next';
import DadaochengLogo from './DadaochengLogo.vue';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useTopNavBar } from '@/layouts/useLayoutShell';

const { state } = useWalkState();
const { copy, isZhLocale, isEnLocale } = useI18n();
const {
  isLeftBrandLight,
  isRightNavLight,
  headerBgClass,
  brandPillClass,
  navCapsuleClass,
  dividerClass,
  handleBrandClick,
  handleMenuClick,
  handleSelectLocale,
  getLocaleButtonClass,
  handleSoundClick,
} = useTopNavBar();
</script>

<template>
  <header
    class="fixed top-0 left-0 right-0 z-[65] px-3.5 sm:px-8 py-3 sm:pt-6 sm:pb-0 flex items-center justify-between gap-2 transition-colors duration-300 pointer-events-none"
    :class="headerBgClass"
  >
    <!-- 左上角大稻埕專屬巴洛克牌樓印章＋中英商號 Logo -->
    <button
      type="button"
      class="pointer-events-auto group flex items-center shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer transition-all duration-300"
      :class="brandPillClass"
      :aria-label="copy.brandTitle"
      @click="handleBrandClick"
    >
      <DadaochengLogo :is-light="isLeftBrandLight" />
    </button>

    <!-- 右上角大稻埕典藏書籤導覽膠囊：目錄 / 繁中・EN / 音效 -->
    <nav
      class="pointer-events-auto flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1 rounded-full shrink-0 transition-all duration-300"
      :class="navCapsuleClass"
      :aria-label="copy.navAriaLabel"
    >
      <!-- 目錄 / 關閉 -->
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full font-serif text-xs sm:text-sm font-semibold tracking-[0.14em] whitespace-nowrap transition-colors duration-200 cursor-pointer"
        :class="
          isRightNavLight
            ? 'hover:bg-[#FAF5EB]/15'
            : 'hover:bg-[#EFE5D3]/85 text-[#2C2017]'
        "
        @click="handleMenuClick"
      >
        <X v-if="state.isMenuOpen" class="w-3.5 h-3.5 opacity-85" />
        <Menu v-else class="w-3.5 h-3.5 opacity-75" />
        <span>{{ state.isMenuOpen ? copy.closeLabel : copy.menuLabel }}</span>
      </button>

      <span class="h-3.5 w-px shrink-0" :class="dividerClass" aria-hidden="true" />

      <!-- 精緻分段雙語切換器（繁中 / EN） -->
      <div
        class="inline-flex items-center p-0.5 rounded-full text-[11px] sm:text-xs font-serif tracking-wider transition-colors"
        :class="
          isRightNavLight
            ? 'bg-[#FAF5EB]/10 border border-[#FAF5EB]/15'
            : 'bg-[#EDE3D0]/85 border border-[#D4C3A8]/70'
        "
        role="group"
        :aria-label="copy.localeSwitchAriaLabel"
      >
        <button
          type="button"
          class="px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer"
          :class="getLocaleButtonClass('zh-TW')"
          :aria-pressed="isZhLocale"
          @click="handleSelectLocale('zh-TW')"
        >
          {{ copy.localeZhLabel }}
        </button>
        <button
          type="button"
          class="px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer"
          :class="getLocaleButtonClass('en-US')"
          :aria-pressed="isEnLocale"
          @click="handleSelectLocale('en-US')"
        >
          {{ copy.localeEnLabel }}
        </button>
      </div>

      <span class="h-3.5 w-px shrink-0" :class="dividerClass" aria-hidden="true" />

      <!-- 街角音效開關 -->
      <button
        type="button"
        class="p-1.5 rounded-full transition-colors duration-200 shrink-0 cursor-pointer"
        :class="
          isRightNavLight
            ? 'hover:bg-[#FAF5EB]/15 text-[#FAF5EB]'
            : 'hover:bg-[#EFE5D3]/85 text-[#4A3B2C]'
        "
        :title="state.isSoundEnabled ? copy.soundOn : copy.soundOff"
        :aria-label="state.isSoundEnabled ? copy.soundOn : copy.soundOff"
        @click="handleSoundClick"
      >
        <Volume2 v-if="state.isSoundEnabled" class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        <VolumeX v-else class="w-3.5 h-3.5 sm:w-4 sm:h-4 opacity-65" />
      </button>
    </nav>
  </header>
</template>
