<script setup lang="ts">
import { useI18n } from '@/core/i18n/useI18n';
import { useWalkState } from '@/modules/streetWalk/useWalkState';
import { useNavigationMenu } from '@/layouts/useLayoutShell';

const { state } = useWalkState();
const { copy } = useI18n();
const { plaques, getPlaqueDelayStyle, handleSelectPlaque } = useNavigationMenu();
</script>

<template>
  <Transition name="menu-curtain">
    <div
      v-if="state.isMenuOpen"
      data-lenis-prevent
      class="fixed inset-0 z-[60] river-paper-surface overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.menuDialogAriaLabel"
    >
      <!-- 專屬手繪淡水河青藍水彩紙紋、捲雲、觀音山與古帆船滿版底圖 -->
      <img
        src="/art/menu-river-bg.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        class="pointer-events-none fixed inset-0 w-full h-full object-cover object-bottom select-none"
        draggable="false"
      />
      <!-- 頂部柔和冷藍漸層，確保白色大稻埕 Logo 與導覽清晰可讀 -->
      <div
        class="pointer-events-none fixed inset-x-0 top-0 h-28"
        style="background: linear-gradient(180deg, rgba(36, 68, 96, 0.38) 0%, transparent 100%)"
      />
      <div class="paper-grain-overlay fixed inset-0" />

      <!-- 四張高低錯落的「大稻埕百年商號・巴洛克牌樓朱印吊牌」（外層進場、內層純 transition Hover 零閃爍） -->
      <div
        class="relative z-10 max-w-6xl mx-auto px-6 pb-20 pt-20 sm:pt-0 min-h-screen grid grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-10 items-start justify-items-center"
      >
        <div
          v-for="(plaque, idx) in plaques"
          :key="plaque.id"
          class="tag-drop-enter flex flex-col items-center w-full max-w-[244px]"
          :style="getPlaqueDelayStyle(idx)"
        >
          <!-- 紅金雙絞古早台灣結繩（取代辦公用黑鐵夾與白棉線） -->
          <div
            class="w-[4.5px] rounded-full shadow-[1px_0_3px_rgba(24,36,48,0.34)]"
            :class="plaque.stringHeightClass"
            style="
              background-color: #a94432;
              background-image: repeating-linear-gradient(
                135deg,
                rgba(242, 206, 134, 0.72) 0px,
                rgba(242, 206, 134, 0.72) 2px,
                transparent 2px,
                transparent 5.5px
              );
            "
          />

          <!-- 手工中式朱紅繩結 -->
          <div class="relative z-30 -mb-4 pointer-events-none">
            <svg viewBox="0 0 44 26" class="w-11 h-6 drop-shadow-[0_2px_4px_rgba(22,28,36,0.34)]" aria-hidden="true">
              <ellipse cx="14" cy="11" rx="5.5" ry="3.4" fill="#A94432" stroke="#5E2014" stroke-width="1.3" transform="rotate(-18 14 11)" />
              <ellipse cx="30" cy="11" rx="5.5" ry="3.4" fill="#A94432" stroke="#5E2014" stroke-width="1.3" transform="rotate(18 30 11)" />
              <rect x="17.5" y="6.5" width="9" height="9" rx="3" fill="#B84A35" stroke="#5E2014" stroke-width="1.4" />
              <line x1="18.5" y1="11" x2="25.5" y2="11" stroke="#ECCB82" stroke-width="1.4" stroke-linecap="round" />
              <line x1="22" y1="15.5" x2="22" y2="25" stroke="#A94432" stroke-width="3" stroke-linecap="round" />
            </svg>
          </div>

          <!-- 大稻埕巴洛克牌樓山形宣紙商號卡（100% 響應式山牆帽＋宣紙卡身＋純 GPU transition 零閃爍） -->
          <button
            type="button"
            class="plaque-card-btn relative w-full rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-papertag group cursor-pointer origin-top transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2.5 hover:rotate-0 hover:scale-[1.035]"
            :class="plaque.restTiltClass"
            @click="handleSelectPlaque(plaque.id)"
          >
            <!-- 頂部巴洛克山牆牌樓帽＋黃銅鉚釘穿孔（100% 等比縮放，不裁字不變形） -->
            <svg
              viewBox="0 0 244 40"
              class="relative z-10 w-full block overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M 1.5 39.5 L 1.5 34 L 22 34 L 22 25 C 22 21 56 21 74 16.5 C 92 12 104 2 122 2 C 140 2 152 12 170 16.5 C 188 21 222 21 222 25 L 222 34 L 242.5 34 L 242.5 39.5 Z"
                fill="#FAF2E1"
              />
              <path
                d="M 1.5 40 L 1.5 34 L 22 34 L 22 25 C 22 21 56 21 74 16.5 C 92 12 104 2 122 2 C 140 2 152 12 170 16.5 C 188 21 222 21 222 25 L 222 34 L 242.5 34 L 242.5 40"
                fill="none"
                stroke="#6C3322"
                stroke-width="2.2"
                stroke-linejoin="round"
              />
              <!-- 內層朱紅牌樓山牆雕線 -->
              <path
                d="M 9 40 L 9 39 L 28 39 L 28 30 C 28 27 59 27 76 23 C 93 19 106 10.5 122 10.5 C 138 10.5 151 19 168 23 C 185 27 216 27 216 30 L 216 39 L 235 39 L 235 40"
                fill="none"
                stroke="#A64632"
                stroke-width="1.1"
                stroke-opacity="0.65"
              />
              <!-- 山牆左右卷草泥塑飾紋 -->
              <path
                d="M 52 32 Q 76 28 96 22 M 192 32 Q 168 28 148 22"
                fill="none"
                stroke="#A64632"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-opacity="0.52"
              />
              <!-- 古董黃銅穿孔鉚釘 -->
              <circle cx="122" cy="22" r="6.8" fill="#DFC080" stroke="#6E4E22" stroke-width="1.6" />
              <circle cx="122" cy="22" r="3.3" fill="#466987" stroke="#7A5727" stroke-width="1.1" />
            </svg>

            <!-- 下半部宣紙卡身（與山牆帽無縫相接） -->
            <div
              class="relative -mt-[1px] w-full pt-2 pb-3.5 px-3.5 flex flex-col items-center text-center overflow-hidden rounded-b-[10px] border-x-[2.2px] border-b-[2.2px] border-[#6C3322]"
              style="
                background:
                  radial-gradient(circle at 50% 10%, rgba(255, 250, 238, 0.85), transparent 56%),
                  linear-gradient(176deg, #faf2e1 0%, #f3e4ca 58%, #e8d3b0 100%);
              "
            >
              <!-- 細緻台灣棉紙肌理 -->
              <div
                class="pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply"
                style="
                  background-image:
                    radial-gradient(rgba(122, 84, 44, 0.22) 0.7px, transparent 0.7px),
                    radial-gradient(rgba(166, 70, 50, 0.1) 0.7px, transparent 0.7px);
                  background-size: 10px 10px, 17px 17px;
                  background-position: 0 0, 5px 6px;
                "
              />

              <!-- 內層朱紅雙線細框 -->
              <div
                class="pointer-events-none absolute inset-x-[6.5px] top-0 bottom-[6.5px] rounded-b-[6px] border-x border-b border-[#A64632]/55"
              />

              <!-- 頂部大稻埕紀年＋朱紅商號方印 -->
              <div class="relative z-10 w-full flex items-center justify-between px-1.5 mb-2">
                <span class="font-hand text-[11px] font-bold tracking-[0.2em] text-[#7D5736]">
                  {{ copy.menuBrandPrefix }} · {{ plaque.volumeLabel }}
                </span>
                <span
                  class="inline-flex items-center justify-center w-6 h-6 rounded-[3px] border-[1.5px] font-hand text-xs font-bold leading-none -rotate-3 bg-[#FCF8EE]/85"
                  :style="{ borderColor: plaque.accentHex, color: plaque.accentHex }"
                >
                  {{ plaque.sealChar }}
                </span>
              </div>

              <!-- 中央迪化街紅磚拱門造型插畫展窗 -->
              <div
                class="relative z-10 w-full h-[122px] sm:h-[128px] rounded-t-[62px] rounded-b-[6px] border border-[#9E7852]/55 flex items-center justify-center mb-3 px-3 overflow-hidden transition-colors duration-300 group-hover:border-[#A64632]/80"
                style="
                  background:
                    radial-gradient(circle at 50% 42%, rgba(255, 251, 240, 0.96) 0%, rgba(235, 217, 186, 0.72) 100%);
                  box-shadow: inset 0 2px 8px rgba(96, 62, 30, 0.14);
                "
              >
                <div
                  class="pointer-events-none absolute inset-1.5 rounded-t-[56px] rounded-b-[4px] border border-dashed border-[#A64632]/30"
                />
                <img
                  :src="plaque.sticker"
                  :alt="plaque.title"
                  loading="lazy"
                  decoding="async"
                  class="relative z-10 max-h-[104px] max-w-[144px] object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:-rotate-2"
                  style="filter: drop-shadow(0 5px 8px rgba(64, 38, 18, 0.22))"
                  draggable="false"
                />
              </div>

              <!-- 底部百年茶行復古雙紅線商號名牌 -->
              <div
                class="relative z-10 w-full rounded-[4px] border border-[#A64632]/65 bg-[#FCF8EE]/95 p-1 shadow-[0_2px_0_rgba(122,64,36,0.14)] transition-colors duration-200 group-hover:bg-[#FFFDF6]"
              >
                <div class="relative rounded-[2px] border border-[#C69C6D]/55 px-2.5 py-2">
                  <!-- 四角海棠花窗小折角 -->
                  <span class="pointer-events-none absolute top-1 left-1 w-2 h-2 border-t border-l border-[#A64632]/70" />
                  <span class="pointer-events-none absolute top-1 right-1 w-2 h-2 border-t border-r border-[#A64632]/70" />
                  <span class="pointer-events-none absolute bottom-1 left-1 w-2 h-2 border-b border-l border-[#A64632]/70" />
                  <span class="pointer-events-none absolute bottom-1 right-1 w-2 h-2 border-b border-r border-[#A64632]/70" />

                  <span class="block font-hand text-[21px] sm:text-2xl font-bold tracking-[0.12em] text-[#2C1E14] leading-tight">
                    {{ plaque.title }}
                  </span>
                  <div class="my-1.5 flex items-center justify-center gap-1.5">
                    <span class="w-5 h-[1px] bg-[#A64632]/40" />
                    <span class="w-1.5 h-1.5 rotate-45 bg-[#A64632]/65" />
                    <span class="w-5 h-[1px] bg-[#A64632]/40" />
                  </div>
                  <span class="block font-editorial text-xs text-[#6B543E] tracking-[0.06em]">
                    {{ plaque.sub }}
                  </span>
                </div>
              </div>

              <!-- 底部復古商號落款 -->
              <span class="relative z-10 mt-2 font-sans text-[9px] font-semibold tracking-[0.24em] text-[#8B6A48]/85 uppercase">
                {{ plaque.englishCode }} · 1851
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.plaque-card-btn {
  filter: drop-shadow(0px 14px 20px rgba(18, 36, 52, 0.34))
    drop-shadow(0px 3px 5px rgba(18, 36, 52, 0.22));
}

.plaque-card-btn:hover {
  filter: drop-shadow(0px 20px 28px rgba(24, 34, 46, 0.42))
    drop-shadow(0px 0px 12px rgba(245, 206, 132, 0.32));
}
</style>
