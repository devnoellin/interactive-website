<script setup lang="ts">
import { ref } from 'vue';
import { Sun, MoonStar, Compass } from 'lucide-vue-next';
import StampTagButton from '@/components/button/StampTagButton.vue';
import { STATIONS } from '@/core/data/stationsData';
import { STREET_HOVER_PROPS } from '@/core/data/streetPropsData';
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkAction } from '@/modules/streetWalk/useWalkAction';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useHorizontalScroll } from './useHorizontalScroll';
import {
  PANORAMA_SCENE_FILES,
  PIER_TAG_TILT_DEG,
  getPropDelayStyle,
  useStreetWalkActions,
} from '../useStreetWalkActions';

const emit = defineEmits<{
  sceneLoaded: [];
}>();

const { state, isAllCompleted } = useWalkState();
const { isStationCompleted } = useWalkAction();
const { copy } = useI18n();
const {
  isStreetControlBarVisible,
  handleOpenStation,
  handleClickStreetProp,
  handleOpenStreetCat,
  handleOpenPierFinale,
  handleToggleDusk,
  handleSwitchToCorridor,
} = useStreetWalkActions();

const scrollOuterRef = ref<HTMLElement | null>(null);
const stageTrackRef = ref<HTMLElement | null>(null);
const progressFillRef = ref<HTMLElement | null>(null);

const { isZoomTransitionActive } = useHorizontalScroll({
  scrollOuterRef,
  stageTrackRef,
  progressFillRef,
});
</script>

<template>
  <!-- 桌機版橫向漫遊長卷容器（由垂直滾動平滑驅動） -->
  <div ref="scrollOuterRef" class="hidden md:block relative w-full h-[640vh]">
    <div class="sticky top-0 h-screen w-full overflow-hidden dadaocheng-wall-bg">
      <!-- 橫向攝影機舞台：與 5 張街景由同一張 6437×756 紅磚洗石子無縫長卷切出，零接縫零高低差 -->
      <div
        ref="stageTrackRef"
        class="relative h-screen flex flex-nowrap will-change-transform"
        :class="isZoomTransitionActive ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''"
        style="width: 851.454vh"
      >
        <!-- 左側起點延展段：直接以 img 與 scene-01 像素對齊銜接（寬 197/756 = 26.058vh） -->
        <img
          src="/art/wall-unit.webp"
          :alt="copy.streetWalk.wallStartAlt"
          decoding="async"
          class="h-full w-[26.058vh] shrink-0 object-cover select-none pointer-events-none block"
          draggable="false"
        />

        <!-- 5 張像素對齊、紅磚腰牆與磨石子地坪 100% 連續無縫銜接的手繪長卷 -->
        <div class="relative flex flex-nowrap h-full shrink-0" style="width: 825.396vh">
          <img
            v-for="(src, idx) in PANORAMA_SCENE_FILES"
            :key="src"
            :src="src"
            :alt="`Dadaocheng Street Scene ${idx + 1}`"
            :loading="idx === 0 ? 'eager' : 'lazy'"
            decoding="async"
            class="h-full w-[165.079vh] shrink-0 object-cover select-none pointer-events-none block"
            draggable="false"
            @load="idx === 0 ? emit('sceneLoaded') : undefined"
          />
        </div>

        <!-- 黃昏時分霞海求籤案桌的溫潤燈火微暈 -->
        <div
          v-if="state.isSunsetMode"
          class="lantern-glow pointer-events-none absolute w-[34vh] h-[34vh] rounded-full"
          style="
            left: 710vh;
            top: 46vh;
            background: radial-gradient(circle, rgba(242, 169, 64, 0.42) 0%, rgba(214, 96, 56, 0.16) 48%, transparent 74%);
          "
        />

        <!-- 迪化街紅磚騎樓門階上的獨立前景睡覺橘貓阿橘（進場即帶暖金微光，點擊 Zoom-in 互動動畫貓，背景已修補零殘影！） -->
        <button
          type="button"
          class="absolute z-20 hover:z-30 group rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer"
          style="left: 116.961vh; top: 68.651vh; width: 13.228vh; height: 6.878vh"
          :aria-label="copy.streetWalk.catAria"
          @click="handleOpenStreetCat"
        >
          <img
            src="/art/fg-cat-sleep.webp"
            :alt="copy.streetWalk.catAlt"
            decoding="async"
            class="street-prop-sprite street-prop-glow street-prop-hop w-full h-full object-contain block pointer-events-none"
            draggable="false"
          />
          <span
            class="cat-street-zzz pointer-events-none absolute -top-5 right-1 font-hand text-xs font-bold text-[#FCFBF7] drop-shadow-[0_1.5px_0_rgba(30,28,26,0.85)] group-hover:opacity-0 transition-opacity"
          >
            Zzz
          </span>
          <span
            class="pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 -top-10 whitespace-nowrap px-3 py-1 rounded-full bg-[#FCFBF7]/95 border border-ink/45 font-hand text-xs font-bold text-ink shadow-sm"
          >
            {{ copy.streetWalk.catHoverTip }}
          </span>
        </button>

        <!-- 百年茶行茶桌上的獨立前景紫砂陶壺（進場即帶暖金呼吸微光，Hover 細緻薄白邊不遮字卡） -->
        <button
          type="button"
          class="absolute z-20 hover:z-30 group rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer"
          style="left: 599.2vh; top: 53vh; width: 23.4vh; height: 15.6vh"
          :aria-label="copy.streetWalk.teapotAria"
          @click="handleOpenStation('tea')"
        >
          <img
            src="/art/fg-teapot.webp"
            :alt="copy.streetWalk.teapotAlt"
            loading="lazy"
            decoding="async"
            class="street-prop-sprite street-prop-glow street-prop-wiggle w-full h-full object-contain block pointer-events-none"
            style="animation-delay: 0.45s"
            draggable="false"
          />
          <span
            class="pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 -top-9 whitespace-nowrap px-3 py-1 rounded-full bg-[#FCFBF7]/95 border border-ink/45 font-hand text-xs font-bold text-ink shadow-sm"
          >
            {{ copy.streetWalk.teapotHoverTip }}
          </span>
        </button>

        <!-- 台北霞海城隍廟靜態大木桌底圖（純桌體＋紅桌布＋月老紅線，不隨懸停跳起、絕不遮擋桌上聖筊） -->
        <img
          src="/art/fg-s5-table-base.webp"
          :alt="copy.streetWalk.templeTableAlt"
          loading="lazy"
          decoding="async"
          class="pointer-events-none select-none absolute z-10 object-contain block"
          style="left: 690vh; top: 47.5vh; width: 52vh; height: 43.3vh"
          draggable="false"
        />

        <!-- 獨立互動前景：霞海靈籤竹籤筒（僅懸停籤筒本身才浮現細緻白邊與輕搖提示，絕不遮擋左側聖筊） -->
        <button
          type="button"
          class="absolute z-20 hover:z-30 group rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer"
          style="left: 708.267vh; top: 47.5vh; width: 8.529vh; height: 18.402vh"
          :aria-label="copy.streetWalk.fortuneTubeAria"
          @click="handleOpenStation('lantern')"
        >
          <img
            src="/art/fg-s5-fortune-tube.webp"
            :alt="copy.streetWalk.fortuneTubeAlt"
            loading="lazy"
            decoding="async"
            class="street-prop-sprite street-prop-glow street-prop-wiggle w-full h-full object-contain block pointer-events-none"
            style="animation-delay: 0.7s"
            draggable="false"
          />
          <span
            class="pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 -top-10 whitespace-nowrap px-3 py-1 rounded-full bg-[#FCFBF7]/95 border border-ink/45 font-hand text-xs font-bold text-ink shadow-sm z-30"
          >
            {{ copy.streetWalk.fortuneTubeHoverTip }}
          </span>
        </button>

        <!-- 4 大互動主題站點：大稻埕手作宣紙商號名牌 -->
        <div
          v-for="station in STATIONS"
          :key="station.id"
          class="absolute z-20"
          :style="{ left: `${station.tagLeftVh}vh`, top: `${station.tagTopVh}vh` }"
        >
          <StampTagButton
            :label="station.tagLabel[state.locale]"
            :order-code="`NO.${station.orderNumber.replace('.', '')}`"
            :seal-char="copy.stationSeals[station.id]"
            :done-label="copy.defaultDoneLabel"
            :is-completed="isStationCompleted(station.id)"
            :tilt-deg="station.tagTiltDeg"
            :arrow-direction="station.arrowDirection"
            @click="handleOpenStation(station.id)"
          />
        </div>

        <!-- 終點：大稻埕碼頭 PIER 5 互動牌（與求籤案桌保持清爽留白，不遮擋桌角） -->
        <div class="absolute z-20" style="left: 750vh; top: 69vh">
          <StampTagButton
            :label="copy.pierTagTitle"
            :sub-label="copy.pierTagSub"
            :order-code="copy.wharfOrderCode"
            :seal-char="copy.wharfSeal"
            :done-label="copy.unlockedLabel"
            :is-completed="isAllCompleted"
            :tilt-deg="PIER_TAG_TILT_DEG"
            arrow-direction="right"
            @click="handleOpenPierFinale"
          />
        </div>

        <!-- 全街獨立前景小物件（進場即帶暖金微光，Hover 浮現俐落貼紙白邊框且背景零殘影） -->
        <button
          v-for="(prop, pIdx) in STREET_HOVER_PROPS"
          :key="prop.id"
          type="button"
          class="absolute z-20 hover:z-30 group rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick cursor-pointer"
          :style="{
            left: `${prop.leftVh}vh`,
            top: `${prop.topVh}vh`,
            width: `${prop.widthVh}vh`,
            height: `${prop.heightVh}vh`,
          }"
          :aria-label="prop.tooltip[state.locale]"
          @click="handleClickStreetProp(prop)"
        >
          <div
            v-if="prop.hoverStyle === 'architectural'"
            class="w-full h-full rounded-[48%] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style="
              background: radial-gradient(
                ellipse at center,
                rgba(255, 244, 212, 0.34) 0%,
                rgba(247, 224, 174, 0.16) 52%,
                transparent 76%
              );
            "
          />
          <img
            v-else
            :src="prop.image"
            :alt="prop.tooltip[state.locale]"
            loading="lazy"
            decoding="async"
            class="street-prop-sprite street-prop-glow w-full h-full object-contain block pointer-events-none"
            :class="[`street-prop-${prop.hoverAnim}`, prop.hoverStyle === 'halo' ? 'street-prop-halo' : '']"
            :style="getPropDelayStyle(pIdx)"
            draggable="false"
          />
          <span
            v-if="!prop.shouldHideTooltip"
            class="pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-[#FCFBF7]/95 border border-ink/45 font-hand text-xs font-bold text-ink shadow-sm z-30"
            :class="prop.tooltipPlacement === 'bottom' ? '-bottom-9' : '-top-10'"
          >
            {{ prop.tooltip[state.locale] }}
          </span>
        </button>
      </div>

      <!-- 黃昏燈火氛圍柔霧疊層（點亮紅燈籠後開啟） -->
      <div
        class="pointer-events-none fixed inset-0 z-10 transition-opacity duration-1000"
        :class="state.isSunsetMode ? 'opacity-100' : 'opacity-0'"
        style="
          background: linear-gradient(
            180deg,
            rgba(218, 126, 56, 0.14) 0%,
            rgba(184, 93, 67, 0.08) 55%,
            rgba(38, 52, 82, 0.16) 100%
          );
          mix-blend-mode: multiply;
        "
      />

      <!-- 全頁細微紙紋疊層 -->
      <div class="paper-grain-overlay fixed inset-0 z-30" />

      <!-- 底部極簡滾動進度膠囊條＋黃昏氛圍快速切換（抽屜開啟時自動居中於右側街景區） -->
      <div
        v-if="isStreetControlBarVisible"
        class="fixed bottom-5 -translate-x-1/2 z-[45] flex items-center gap-3 transition-[left] duration-500"
        :class="state.isChecklistOpen ? 'left-[72%]' : 'left-1/2'"
      >
        <div
          class="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#FCFBF7]/85 border border-ink/25 backdrop-blur-[2px] shadow-sm"
        >
          <div class="w-36 h-1.5 rounded-full bg-ink/15 overflow-hidden">
            <div
              ref="progressFillRef"
              class="h-full bg-ink/75 rounded-full"
              style="width: 5%"
            />
          </div>
          <div class="flex items-center gap-1" :aria-label="copy.streetWalk.stationProgressAria">
            <span
              v-for="station in STATIONS"
              :key="station.id"
              class="w-2 h-2 rounded-full border border-ink/60 transition-colors"
              :class="isStationCompleted(station.id) ? 'bg-brick border-brick' : 'bg-transparent'"
            />
          </div>
        </div>

        <button
          type="button"
          class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-papertag/95 border border-ink/70 text-xs font-hand text-ink shadow-[2px_2px_0_rgba(30,28,26,0.18)] hover:bg-papertag-hover transition-colors cursor-pointer"
          @click="handleToggleDusk"
        >
          <MoonStar v-if="state.isSunsetMode" class="w-3.5 h-3.5 text-brick" />
          <Sun v-else class="w-3.5 h-3.5 text-ochre" />
          <span>{{ state.isSunsetMode ? copy.sunsetModeOn : copy.sunsetModeOff }}</span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCFBF7]/95 border border-ink/65 text-xs font-hand text-ink shadow-[2px_2px_0_rgba(30,28,26,0.16)] hover:bg-papertag transition-colors cursor-pointer"
          @click="handleSwitchToCorridor"
        >
          <Compass class="w-3.5 h-3.5 text-brick" />
          <span>{{ copy.streetWalk.switchToCorridor }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
