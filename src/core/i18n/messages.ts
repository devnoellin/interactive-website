import type { Locale } from '@/core/data/types';
import { EN_US_COPY } from './enUS';
import { ZH_TW_COPY } from './zhTW';
import type { UiCopy } from './types';

export type { UiCopy } from './types';

export const MESSAGES: Record<Locale, UiCopy> = {
  'zh-TW': ZH_TW_COPY,
  'en-US': EN_US_COPY,
};

export const UI_COPY = MESSAGES;
