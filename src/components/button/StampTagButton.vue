<script setup lang="ts">
import { computed } from 'vue';
import { ArrowUpRight, Check } from 'lucide-vue-next';
import { useI18n } from '@/core/i18n/useI18n';

const props = withDefaults(
  defineProps<{
    label: string;
    subLabel?: string;
    orderCode?: string;
    sealChar?: string;
    doneLabel?: string;
    isCompleted?: boolean;
    tiltDeg?: number;
    arrowDirection?: 'down-left' | 'down-right' | 'left' | 'right' | 'none';
  }>(),
  {
    subLabel: '',
    orderCode: '',
    sealChar: '',
    doneLabel: '',
    isCompleted: false,
    tiltDeg: undefined,
    arrowDirection: 'none',
  },
);

defineEmits<{
  click: [];
}>();

const DEFAULT_TAG_TILT_DEG = -1.2;
const { copy } = useI18n();
const resolvedSealChar = computed(() => props.sealChar || copy.value.defaultTagSeal);
const resolvedDoneLabel = computed(() => props.doneLabel || copy.value.defaultDoneLabel);

const tiltStyle = computed(() => ({
  '--tag-tilt': `${props.tiltDeg ?? DEFAULT_TAG_TILT_DEG}deg`,
}));

const tailPositionClass = computed(() => {
  if (props.arrowDirection === 'down-left') {
    return 'left-7';
  }
  if (props.arrowDirection === 'down-right') {
    return 'right-7';
  }
  if (props.arrowDirection === 'left') {
    return 'left-6';
  }
  if (props.arrowDirection === 'right') {
    return 'right-6';
  }

  return 'left-1/2 -translate-x-1/2';
});
</script>

<template>
  <button
    type="button"
    class="dadaocheng-tag-plaque group relative inline-flex flex-col text-left min-w-[240px] max-w-[304px] w-max cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick focus-visible:ring-2 focus-visible:ring-brick/70"
    :style="tiltStyle"
    @click="$emit('click')"
  >
    <!-- 頂部半透明和紙膠帶（將名牌輕貼於老街洗石子牆面） -->
    <span
      class="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 bg-[#E6D5B3]/80 border border-[#B99E72]/45 rotate-[-2deg] shadow-[0_1px_2px_rgba(38,26,16,0.12)] z-20 transition-transform duration-300 group-hover:rotate-0"
    />

    <!-- 主體：大稻埕宣紙雙框商號名牌 -->
    <span
      class="relative z-10 block w-full rounded-[4px] border-[1.5px] border-[#3C2D20]/85 bg-gradient-to-b from-[#FCF8EE] to-[#F4EAD6] px-4 pt-3.5 pb-3 shadow-[0_10px_22px_-8px_rgba(36,24,14,0.28),2px_3px_0_rgba(58,43,31,0.16)] transition-all duration-300 group-hover:border-brick/90 group-hover:shadow-[0_14px_26px_-8px_rgba(36,24,14,0.34),3px_4px_0_rgba(169,66,46,0.2)]"
    >
      <!-- 內層雕花細線框 -->
      <span
        class="pointer-events-none absolute inset-[4px] rounded-[2px] border border-[#9E7B56]/35 group-hover:border-brick/30 transition-colors"
      />

      <!-- 頁眉：朱紅方印＋站點編號＋已集章墨印 -->
      <span class="relative flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#9E7B56]/25">
        <span class="inline-flex items-center gap-1.5 min-w-0">
          <span
            class="inline-flex items-center justify-center w-[19px] h-[19px] rounded-[2px] border border-[#A9422E] text-[11px] font-hand font-bold leading-none shrink-0 transition-colors"
            :class="
              isCompleted
                ? 'bg-[#A9422E] text-[#FCF8EE]'
                : 'bg-[#A9422E]/10 text-[#A9422E] group-hover:bg-[#A9422E] group-hover:text-[#FCF8EE]'
            "
          >
            {{ resolvedSealChar }}
          </span>
          <span class="font-sans text-[10px] font-semibold tracking-[0.18em] text-[#7D6349] uppercase truncate">
            {{ orderCode || 'DADAOCHENG' }}
          </span>
        </span>

        <span
          v-if="isCompleted"
          class="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded-[2px] border border-[#A9422E]/75 bg-[#A9422E]/10 text-[#A9422E] font-hand text-[11px] font-bold leading-none -rotate-2 shrink-0"
          :aria-label="copy.completedAriaLabel"
        >
          <Check class="w-2.5 h-2.5 stroke-[3]" />
          <span>{{ resolvedDoneLabel }}</span>
        </span>
        <ArrowUpRight
          v-else
          class="w-3.5 h-3.5 text-[#8A6D4F] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brick"
        />
      </span>

      <!-- 主題手寫體文案 -->
      <span
        class="relative block font-hand text-[17px] sm:text-[18px] font-bold leading-[1.38] tracking-[0.02em] text-[#2B1F16] group-hover:text-[#7F3223] transition-colors"
      >
        {{ label }}
      </span>

      <!-- 副標提示 -->
      <span
        v-if="subLabel"
        class="relative block font-hand text-xs text-[#6B5642] mt-1 leading-snug"
      >
        {{ subLabel }}
      </span>
    </span>

    <!-- 一體成形宣紙尖尾指標（精準對齊底部邊框，指向下方店面） -->
    <svg
      v-if="arrowDirection !== 'none'"
      width="16"
      height="10"
      viewBox="0 0 16 10"
      aria-hidden="true"
      class="pointer-events-none absolute -bottom-[8.5px] z-20"
      :class="tailPositionClass"
    >
      <path d="M0.8 0 L8 8.5 L15.2 0 Z" fill="#F4EAD6" />
      <path
        d="M1 0.5 L8 8.5 L15 0.5"
        fill="none"
        stroke="rgba(60, 45, 32, 0.85)"
        stroke-width="1.5"
        stroke-linejoin="round"
        class="transition-colors duration-300 group-hover:stroke-brick"
      />
    </svg>
  </button>
</template>

<style scoped>
.dadaocheng-tag-plaque {
  transform: rotate(var(--tag-tilt, -1.2deg));
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.dadaocheng-tag-plaque:hover {
  transform: rotate(0deg) translateY(-4px);
}
</style>
