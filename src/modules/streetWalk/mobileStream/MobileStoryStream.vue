<script setup lang="ts">
import { Sparkles, Check, Compass } from 'lucide-vue-next';
import { STATIONS } from '@/core/data/stationsData';
import { EASTER_EGGS } from '@/core/data/heritageData';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useStreetWalkActions } from '../useStreetWalkActions';

const emit = defineEmits<{
  sceneLoaded: [];
}>();

const { state } = useWalkState();
const { isStationCompleted } = useWalkAction();
const { copy } = useI18n();
const { handleOpenStation, handleOpenHeritageSpot, handleOpenPierFinale } = useStreetWalkActions();
</script>

<template>
  <!-- 行動版（< 768px）：零水平溢出的垂直繪本卡片漫遊流 -->
  <main class="md:hidden min-h-screen dadaocheng-wall-bg pt-20 pb-24 px-4 space-y-6">
    <!-- 迪化街紅磚入口封面圖 -->
    <section class="rounded-lg border-[2.5px] border-ink overflow-hidden bg-[#FCFBF7] shadow-paper-tag">
      <div class="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-ink">
        <img
          src="/art/scene-01.webp"
          :alt="copy.streetWalk.mobileHeroAlt"
          decoding="async"
          class="w-full h-full object-cover"
          @load="emit('sceneLoaded')"
        />
      </div>
      <div class="p-4 space-y-2">
        <h1 class="font-hand text-2xl font-bold text-ink">{{ copy.checklistTitle }}</h1>
        <p class="font-hand text-sm text-ink-muted leading-relaxed">
          {{ copy.streetWalk.mobileScrollLead }} · {{ copy.checklistHint }}
        </p>
      </div>
    </section>

    <!-- 4 大互動站點繪本卡片 -->
    <section
      v-for="station in STATIONS"
      :key="station.id"
      class="rounded-lg border-[2.5px] border-ink overflow-hidden bg-[#FCFBF7] shadow-paper-tag"
    >
      <div class="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-ink">
        <img
          :src="station.sceneImage"
          :alt="station.storyTitle[state.locale]"
          loading="lazy"
          decoding="async"
          class="w-full h-full object-cover"
        />
        <span
          class="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-papertag border border-ink font-sans text-xs font-bold text-ink"
        >
          {{ station.orderNumber }}
        </span>
        <span
          v-if="isStationCompleted(station.id)"
          class="absolute top-3 right-3 px-2.5 py-0.5 rounded bg-brick text-[#FCFBF7] border border-ink font-hand text-xs font-bold flex items-center gap-1"
        >
          <Check class="w-3.5 h-3.5" />
          {{ copy.checklistDoneBadge }}
        </span>
      </div>

      <div class="p-4 space-y-3">
        <div class="flex items-center gap-2.5">
          <img :src="station.iconPath" alt="" loading="lazy" decoding="async" class="w-7 h-7 object-contain shrink-0" />
          <h2 class="font-hand text-xl font-bold text-ink">
            {{ station.checklistTitle[state.locale] }}
          </h2>
        </div>
        <p class="font-editorial text-sm text-ink-muted leading-relaxed">
          {{ station.promptHint[state.locale] }}
        </p>
        <button
          type="button"
          class="paper-tag-card w-full py-2.5 px-4 font-hand text-base font-bold text-center text-ink"
          @click="handleOpenStation(station.id)"
        >
          {{ station.tagLabel[state.locale] }}
        </button>
      </div>
    </section>

    <!-- 街角老物件彩蛋快速看 -->
    <section class="kraft-surface rounded-lg border-[2.5px] border-ink p-4 space-y-3 shadow-paper-tag">
      <div class="flex items-center gap-2 text-[#FCFBF7]">
        <Sparkles class="w-4 h-4" />
        <h2 class="font-hand text-lg font-bold">{{ copy.easterEggBadge }}</h2>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="spot in EASTER_EGGS"
          :key="spot.id"
          type="button"
          class="paper-tag-card px-3 py-1.5 font-hand text-sm font-bold text-ink"
          @click="handleOpenHeritageSpot(spot)"
        >
          {{ spot.title[state.locale] }}
        </button>
      </div>
    </section>

    <!-- 終點：大稻埕碼頭明信片 -->
    <section class="rounded-lg border-[2.5px] border-ink overflow-hidden bg-[#FCFBF7] shadow-paper-tag">
      <div class="aspect-[16/10] w-full overflow-hidden border-b-2 border-ink">
        <img src="/art/scene-05.webp" :alt="copy.streetWalk.mobileWharfAlt" loading="lazy" decoding="async" class="w-full h-full object-cover" />
      </div>
      <div class="p-4 space-y-3">
        <h2 class="font-hand text-xl font-bold text-ink">{{ copy.pierTagTitle }}</h2>
        <p class="font-hand text-sm text-ink-muted">{{ copy.pierTagSub }}</p>
        <button
          type="button"
          class="paper-tag-card w-full py-2.5 px-4 font-hand text-base font-bold text-ink inline-flex items-center justify-center gap-2"
          @click="handleOpenPierFinale"
        >
          <Compass class="w-4 h-4 text-brick" />
          <span>{{ copy.stationUi.openPostcardCta }}</span>
        </button>
      </div>
    </section>
  </main>
</template>
