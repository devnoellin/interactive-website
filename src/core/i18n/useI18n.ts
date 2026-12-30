import { computed, ref } from 'vue';
import type { Locale } from '@/core/data/types';
import { MESSAGES } from './messages';

const currentLocale = ref<Locale>('zh-TW');

export function setLocale(nextLocale: Locale): void {
  currentLocale.value = nextLocale;
}

export function resolveLocalizedField(
  locale: Locale,
  zhText: string,
  enText: string,
): string {
  return locale === 'zh-TW' ? zhText : enText;
}

export function useI18n() {
  const copy = computed(() => MESSAGES[currentLocale.value]);
  const locale = computed(() => currentLocale.value);
  const isZhLocale = computed(() => currentLocale.value === 'zh-TW');
  const isEnLocale = computed(() => currentLocale.value === 'en-US');

  function tField(
    zhText: string,
    enText: string,
    targetLocale: Locale = currentLocale.value,
  ): string {
    return resolveLocalizedField(targetLocale, zhText, enText);
  }

  return { copy, locale, isZhLocale, isEnLocale, setLocale, tField };
}
