<script setup lang="ts">
import { ArrowRight, RotateCcw, X } from 'lucide-vue-next';
import { STATIONS } from '@/core/data/stationsData';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useStampChecklistAction } from './useStampChecklistAction';
import { useStampChecklistState } from './useStampChecklistState';

const { state, completedCount } = useWalkState();
const { isStationCompleted } = useWalkAction();
const { copy } = useI18n();
const { isFloatingChecklistButtonVisible } = useStampChecklistState();
const {
  selectChecklistTask,
  startStreetWalkFromChecklist,
  toggleChecklistDrawer,
  resetChecklistProgress,
} = useStampChecklistAction();
</script>

<template>
  <!-- 展開時的柔霧暗幕背景（點擊空白處可直接收合手札） -->
  <Transition name="fade">
    <div
      v-if="state.isChecklistOpen"
      class="fixed inset-0 z-[54] bg-[#1D1510]/30 backdrop-blur-[2px]"
      aria-hidden="true"
      @click="toggleChecklistDrawer"
    />
  </Transition>

  <!-- 左側大稻埕典藏集章手札抽屜（深胡桃柔霧玻璃底＋內嵌象牙棉紙雙框手札） -->
  <aside
    class="fixed top-0 left-0 bottom-0 z-[55] w-full sm:w-[46vw] lg:w-[42vw] max-w-[540px] bg-[#2C2018]/65 backdrop-blur-xl border-r border-[#FAF5EB]/25 shadow-[16px_0_48px_rgba(18,11,6,0.36)] flex flex-col items-center justify-center px-5 sm:px-9 pt-20 pb-8 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
    :class="state.isChecklistOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'"
    role="dialog"
    :aria-modal="state.isChecklistOpen ? 'true' : undefined"
    :aria-hidden="!state.isChecklistOpen"
    :aria-label="copy.checklist.ariaLabel"
  >
    <!-- 右上典藏霧面關閉鈕 -->
    <button
      type="button"
      class="absolute top-20 right-5 sm:top-6 sm:right-6 w-9 h-9 rounded-full border border-[#FAF5EB]/25 bg-[#FAF5EB]/10 text-[#FAF5EB] flex items-center justify-center hover:bg-[#FAF5EB]/20 transition-colors cursor-pointer"
      :aria-label="copy.closeLabel"
      @click="toggleChecklistDrawer"
    >
      <X class="w-4 h-4" />
    </button>

    <!-- 象牙棉紙雙框典藏集章頁 -->
    <div
      class="relative w-full max-w-[420px] rounded-[6px] bg-[#FAF5EB] border border-[#CBB89D] shadow-[0_18px_42px_rgba(12,7,4,0.35)] px-6 sm:px-7 pt-6 pb-7"
    >
      <!-- 內層典藏細線框 -->
      <div
        class="pointer-events-none absolute inset-2 rounded-[3px] border border-[#DFD1B8]/85"
        aria-hidden="true"
      />

      <!-- 手札抬頭：朱紅副標＋襯線主標題＋進度圓點 -->
      <div class="relative z-10 flex flex-col items-center text-center pb-4 border-b border-[#DFD1B8]">
        <span
          class="inline-flex items-center gap-1.5 font-serif text-[11px] tracking-[0.22em] text-[#9E3B2E] uppercase"
        >
          <span>{{ copy.checklist.folioBadge }}</span>
        </span>
        <h2 class="mt-1.5 font-serif text-2xl sm:text-[26px] font-bold tracking-[0.12em] text-[#2C2017]">
          {{ copy.checklistTitle }}
        </h2>

        <div class="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE6D4]/85 border border-[#D8C7AB]/75">
          <div class="flex items-center gap-1.5">
            <span
              v-for="station in STATIONS"
              :key="`dot-${station.id}`"
              class="w-2 h-2 rounded-full transition-colors duration-300"
              :class="isStationCompleted(station.id) ? 'bg-[#9E3B2E]' : 'bg-[#CBB89D]'"
            />
          </div>
          <span class="font-serif text-xs font-semibold tabular-nums text-[#6B4F35]">
            {{ completedCount }} / {{ STATIONS.length }} {{ copy.checklist.stampedUnit }}
          </span>
        </div>
      </div>

      <!-- 4 站典藏集章清單項目 -->
      <ul class="relative z-10 mt-3 divide-y divide-[#E7DAC4]">
        <li v-for="station in STATIONS" :key="station.id" class="py-1.5">
          <button
            type="button"
            class="w-full group flex items-center gap-3 px-2.5 py-2.5 rounded-[5px] hover:bg-[#F2E8D6]/85 transition-colors duration-200 text-left cursor-pointer"
            @click="selectChecklistTask(station.id, station.scrollTargetRatio)"
          >
            <!-- 左側獨立插畫徽章 -->
            <div
              class="w-10 h-10 rounded-[5px] bg-[#F3EBD9] border border-[#DECFAF] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
            >
              <img
                :src="station.iconPath"
                :alt="station.checklistTitle[state.locale]"
                loading="lazy"
                decoding="async"
                class="w-7 h-7 object-contain"
              />
            </div>

            <!-- 站點序號＋地點副標＋任務標題 -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 text-[11px] font-serif tracking-[0.12em] text-[#8B7358]">
                <span class="tabular-nums font-semibold">NO.{{ station.orderNumber.replace('.', '') }}</span>
                <span aria-hidden="true">·</span>
                <span class="truncate">
                  {{ copy.checklist.stationPlaces[station.id] }}
                </span>
              </div>
              <div
                class="mt-0.5 font-serif text-[16px] sm:text-[17px] font-semibold tracking-wide transition-colors truncate"
                :class="
                  isStationCompleted(station.id)
                    ? 'line-through decoration-[#9E3B2E]/65 text-[#8A7A68]'
                    : 'text-[#2C2017] group-hover:text-[#9E3B2E]'
                "
              >
                {{ station.checklistTitle[state.locale] }}
              </div>
            </div>

            <!-- 右側朱紅方章（未完成為虛框引導、完成為實心朱印） -->
            <span
              v-if="isStationCompleted(station.id)"
              class="px-2 py-0.5 rounded-[3px] border border-[#9E3B2E] bg-[#9E3B2E]/10 font-serif text-[11px] font-bold tracking-wider text-[#9E3B2E] -rotate-3 shrink-0"
            >
              {{ copy.checklistDoneBadge }}
            </span>
            <span
              v-else
              class="w-7 h-7 rounded-[4px] border border-dashed border-[#C9B496] bg-[#FAF5EB] flex items-center justify-center font-serif text-xs font-semibold text-[#9E8466] group-hover:border-[#9E3B2E]/60 group-hover:text-[#9E3B2E] transition-colors shrink-0"
            >
              {{ copy.stationSeals[station.id] }}
            </span>
          </button>
        </li>
      </ul>
    </div>

    <!-- 底部象牙棉紙引導鍵與重設進度 -->
    <div class="mt-6 flex flex-col items-center gap-2.5">
      <button
        type="button"
        class="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FAF5EB] border border-[#D8C5A8] text-[#2C2017] font-serif text-sm font-semibold tracking-[0.14em] shadow-[0_6px_18px_rgba(12,7,4,0.28)] hover:bg-[#FFFDF8] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        @click="startStreetWalkFromChecklist"
      >
        <span>{{ copy.checklistCta }}</span>
        <ArrowRight class="w-4 h-4 text-[#9E3B2E] transition-transform duration-200 group-hover:translate-x-1" />
      </button>

      <p class="font-serif text-xs tracking-wider text-[#FAF5EB]/90 drop-shadow-[0_1px_2px_rgba(20,12,6,0.45)]">
        {{ copy.checklistHint }}
      </p>

      <button
        v-if="completedCount > 0"
        type="button"
        class="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#FAF5EB]/25 bg-[#FAF5EB]/10 font-serif text-xs text-[#E7D8BE] hover:bg-[#FAF5EB]/20 hover:text-[#FAF5EB] transition-colors cursor-pointer"
        @click="resetChecklistProgress"
      >
        <RotateCcw class="w-3 h-3" />
        <span>{{ copy.checklist.resetProgress }}</span>
      </button>
    </div>
  </aside>

  <!-- 右下角大稻埕典藏「散步集章」手札書籤膠囊（呼應頂部導覽與宣紙牌匾質感） -->
  <Transition name="fade">
    <button
      v-if="isFloatingChecklistButtonVisible"
      type="button"
      class="fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-[48] group flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[#FAF5EB]/95 border border-[#BFA888] shadow-[0_8px_24px_rgba(45,32,20,0.16)] backdrop-blur-md hover:bg-[#FFFDF8] hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(45,32,20,0.2)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer"
      :title="copy.checklistTitle"
      :aria-label="`${copy.checklistTitle} (${completedCount}/${STATIONS.length})`"
      @click="toggleChecklistDrawer"
    >
      <!-- 朱紅典藏方章 -->
      <span
        class="w-7 h-7 rounded-full flex items-center justify-center bg-[#9E3B2E]/10 border border-[#9E3B2E]/70 font-serif text-xs font-bold text-[#9E3B2E] shrink-0 transition-transform duration-200 group-hover:scale-105"
        aria-hidden="true"
      >
        {{ copy.checklist.floatingSeal }}
      </span>

      <div class="flex flex-col items-start gap-1 leading-none">
        <span class="font-serif text-xs font-semibold tracking-[0.14em] text-[#2C2017] whitespace-nowrap">
          {{ copy.checklist.floatingTitle }}
        </span>
        <div class="flex items-center gap-1.5">
          <span
            v-for="station in STATIONS"
            :key="station.id"
            class="w-1.5 h-1.5 rounded-full transition-colors duration-300"
            :class="
              isStationCompleted(station.id)
                ? 'bg-[#9E3B2E]'
                : 'bg-[#C4AE8E]'
            "
          />
          <span class="ml-0.5 font-serif text-[11px] font-semibold tabular-nums text-[#7C5A3B]">
            {{ completedCount }}/{{ STATIONS.length }}
          </span>
        </div>
      </div>
    </button>
  </Transition>
</template>
